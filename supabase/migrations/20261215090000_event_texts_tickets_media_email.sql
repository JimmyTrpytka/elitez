-- =====================================================================
-- Připomínky testerů (15. 12. 2026)
-- 1) Vstupenky: odkaz na předprodej + popisek (prodej mimo ELITEZ)
-- 2) Důležité informace pro vystavovatele (veřejné, ukazují se PŘED registrací)
-- 3) Vlastní text e-mailu při zamítnutí přihlášky
-- 4) Anglické verze textů pro schválené / zamítnuté (ruční, podle jazyka příjemce)
-- 5) Akreditace médií: po schválení / zamítnutí přijde i e-mail
-- =====================================================================

alter table public.events
  add column tickets_url text check (tickets_url is null or (tickets_url ~ '^https://' and char_length(tickets_url) <= 500)),
  add column tickets_note text check (tickets_note is null or char_length(tickets_note) <= 300),
  add column exhibitor_info text check (exhibitor_info is null or char_length(exhibitor_info) <= 3000);

-- Texty pro účastníky: tabulka už není jen „informace pro schválené“,
-- proto body může chybět (vyplněný je jen třeba text zamítnutí).
alter table public.event_participant_info
  drop constraint if exists event_participant_info_body_check,
  alter column body drop not null,
  add constraint event_participant_info_body_check check (body is null or char_length(body) between 1 and 5000),
  add column body_en text check (body_en is null or char_length(body_en) between 1 and 5000),
  add column rejection_body text check (rejection_body is null or char_length(rejection_body) between 1 and 3000),
  add column rejection_body_en text check (rejection_body_en is null or char_length(rejection_body_en) between 1 and 3000);

-- ---------------------------------------------------------------------
-- Zprávy při změně stavu přihlášky: navíc anglické verze a text zamítnutí
-- (e-mail si podle jazyka příjemce vybere sám)
-- ---------------------------------------------------------------------
create or replace function public.registration_status_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_vehicle text;
  v_type public.notification_type;
  v_email boolean := true;
  v_payload jsonb;
  v_texts public.event_participant_info;
begin
  if tg_op = 'UPDATE' and new.status = old.status then
    return new;
  end if;

  if tg_op = 'INSERT' then
    v_type := case new.status
      when 'waitlist' then 'registration_waitlist'
      when 'approved' then 'registration_approved'
      else 'registration_received' end;
  elsif new.status = 'approved' then
    v_type := case when old.status = 'waitlist' and new.decided_by is null
                   then 'registration_promoted' else 'registration_approved' end;
  elsif new.status = 'rejected' then
    v_type := 'registration_rejected';
  elsif new.status = 'waitlist' then
    v_type := 'registration_waitlist';
  elsif new.status = 'cancelled' then
    v_type := 'registration_cancelled';
    v_email := false;
  else
    -- návrat k posouzení: bez zprávy
    return new;
  end if;

  select * into v_event from public.events where id = new.event_id;
  select make || ' ' || model into v_vehicle from public.vehicles where id = new.vehicle_id;
  select * into v_texts from public.event_participant_info where event_id = new.event_id;

  v_payload := jsonb_build_object(
    'event_title', v_event.title,
    'event_slug', v_event.slug,
    'event_starts_at', v_event.starts_at,
    'event_ends_at', v_event.ends_at,
    'event_timezone', v_event.timezone,
    'vehicle', v_vehicle,
    'reason', new.rejection_reason,
    'message', new.decision_message
  );
  if v_type in ('registration_approved', 'registration_promoted') then
    v_payload := v_payload || jsonb_build_object(
      'participant_info', v_texts.body,
      'participant_info_en', v_texts.body_en
    );
  elsif v_type = 'registration_rejected' then
    v_payload := v_payload || jsonb_build_object(
      'rejection_info', v_texts.rejection_body,
      'rejection_info_en', v_texts.rejection_body_en
    );
  end if;

  perform public.enqueue_user_message(
    new.user_id, v_type, new.event_id, new.id, v_payload, v_email
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Akreditace médií: rozhodnutí pořadatele → upozornění I e-mail
-- (dřív jen upozornění v aplikaci)
-- ---------------------------------------------------------------------
create or replace function public.decide_media_request(
  p_request_id uuid,
  p_decision text,
  p_message text default null
)
returns public.event_media_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_media_requests;
  v_event public.events;
  v_old_status text;
begin
  select * into v_row from public.event_media_requests where id = p_request_id;
  v_old_status := v_row.status;
  if not found or not public.is_event_organizer(v_row.event_id) then
    raise exception 'not_allowed';
  end if;
  if p_decision not in ('approved', 'rejected', 'pending') then raise exception 'invalid_decision'; end if;
  if v_row.status = 'cancelled' then raise exception 'cancelled'; end if;
  if char_length(coalesce(p_message, '')) > 1000 then raise exception 'message_too_long'; end if;

  -- Zámek eventu: souběžná schválení nepřekročí limit
  select * into v_event from public.events where id = v_row.event_id for update;
  if p_decision = 'approved' and v_row.status <> 'approved' and v_event.media_capacity is not null and (
    select count(*) from public.event_media_requests
    where event_id = v_row.event_id and status = 'approved'
  ) >= v_event.media_capacity then
    raise exception 'media_full';
  end if;

  update public.event_media_requests
  set status = p_decision,
      decision_message = case when p_decision = 'pending' then null
        else nullif(trim(coalesce(p_message, '')), '') end,
      decided_at = now(),
      decided_by = auth.uid()
  where id = p_request_id
  returning * into v_row;

  -- Zpráva jen při skutečné změně (stejné rozhodnutí podruhé = žádný druhý e-mail)
  if p_decision in ('approved', 'rejected') and p_decision is distinct from v_old_status then
    perform public.enqueue_user_message(
      v_row.user_id,
      case when p_decision = 'approved' then 'media_approved' else 'media_rejected' end::public.notification_type,
      v_row.event_id,
      null,
      jsonb_build_object(
        'event_title', v_event.title,
        'event_slug', v_event.slug,
        'event_starts_at', v_event.starts_at,
        'event_ends_at', v_event.ends_at,
        'event_timezone', v_event.timezone,
        'message', v_row.decision_message
      ),
      true
    );
  end if;
  return v_row;
end;
$$;
