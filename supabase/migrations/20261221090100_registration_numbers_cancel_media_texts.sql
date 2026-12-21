-- Připomínky 16. 12. (odpoledne):
-- A) obsazenost je interní informace pořadatele (veřejně jen kapacita)
-- B) číslo přihlášky = variabilní symbol (rok eventu + pořadí, např. 2700001)
-- C) pořadatel může přihlášku zrušit (e-mail členovi) nebo smazat (bez zprávy)
-- D) totéž pro žádosti o akreditaci médií
-- E) vlastní texty e-mailů pro schválená / odmítnutá média (CZ + EN)

-- ---------------------------------------------------------------------
-- A) Obsazenost jen pro pořadatele
-- ---------------------------------------------------------------------
drop function if exists public.event_approved_counts(uuid[]);

create or replace function public.event_zone_counts(p_event_id uuid)
returns table (zone_id uuid, approved integer, waitlist integer)
language sql
stable
security definer
set search_path = ''
as $$
  select z.id,
    (select count(*)::integer from public.event_registrations r where r.zone_id = z.id and r.status = 'approved'),
    (select count(*)::integer from public.event_registrations r where r.zone_id = z.id and r.status = 'waitlist')
  from public.event_zones z
  where z.event_id = p_event_id
    and (public.is_event_organizer(p_event_id) or public.is_admin());
$$;
revoke execute on function public.event_zone_counts(uuid) from public, anon;
grant execute on function public.event_zone_counts(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- B) Číslo přihlášky (variabilní symbol)
-- ---------------------------------------------------------------------
create table public.registration_counters (
  year integer primary key,
  last_value integer not null default 0
);
-- Jen pro funkci níže (security definer); aplikace k tabulce nemá přístup
alter table public.registration_counters enable row level security;
revoke all on public.registration_counters from anon, authenticated;

create function public.next_registration_number(p_year integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v integer;
begin
  insert into public.registration_counters (year, last_value) values (p_year, 1)
  on conflict (year) do update set last_value = public.registration_counters.last_value + 1
  returning last_value into v;
  return (p_year % 100) * 100000 + v;
end;
$$;
revoke execute on function public.next_registration_number(integer) from public, anon, authenticated;

alter table public.event_registrations
  add column reg_number integer,
  add column cancelled_by uuid references public.profiles (id) on delete set null;

-- Stávající přihlášky dostanou číslo podle pořadí podání
do $$
declare
  r record;
begin
  for r in
    select reg.id, extract(year from e.starts_at at time zone 'Europe/Prague')::integer as y
    from public.event_registrations reg
    join public.events e on e.id = reg.event_id
    order by reg.created_at, reg.id
  loop
    update public.event_registrations
    set reg_number = public.next_registration_number(r.y)
    where id = r.id;
  end loop;
end;
$$;

alter table public.event_registrations alter column reg_number set not null;
create unique index event_registrations_reg_number_key on public.event_registrations (reg_number);

create function public.event_registrations_set_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.reg_number := public.next_registration_number((
    select extract(year from e.starts_at at time zone 'Europe/Prague')::integer
    from public.events e where e.id = new.event_id
  ));
  return new;
end;
$$;

create trigger event_registrations_set_number
  before insert on public.event_registrations
  for each row execute function public.event_registrations_set_number();

-- Číslo se nikdy nemění
create function public.event_registrations_keep_number()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.reg_number := old.reg_number;
  return new;
end;
$$;

create trigger event_registrations_keep_number
  before update of reg_number on public.event_registrations
  for each row execute function public.event_registrations_keep_number();

-- ---------------------------------------------------------------------
-- C) Pořadatel ruší / maže přihlášku
-- ---------------------------------------------------------------------
create function public.organizer_cancel_registration(p_registration_id uuid, p_message text default null)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_was_approved boolean;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or not (public.is_event_organizer(v_row.event_id) or public.is_admin()) then
    raise exception 'not_allowed';
  end if;
  if v_row.status = 'cancelled' then raise exception 'not_cancellable'; end if;
  if char_length(coalesce(p_message, '')) > 1000 then raise exception 'message_too_long'; end if;

  -- Zámek eventu kvůli kapacitě (doplnění z čekací listiny)
  perform 1 from public.events where id = v_row.event_id for update;

  v_was_approved := v_row.status = 'approved';
  update public.event_registrations
  set status = 'cancelled',
      cancelled_at = now(),
      cancelled_by = auth.uid(),
      decision_message = coalesce(nullif(trim(coalesce(p_message, '')), ''), decision_message),
      offered_zone_id = null, offered_at = null, offer_message = null
  where id = p_registration_id
  returning * into v_row;

  if v_was_approved then perform public.fill_from_waitlist(v_row.event_id); end if;
  return v_row;
end;
$$;
revoke execute on function public.organizer_cancel_registration(uuid, text) from public, anon;
grant execute on function public.organizer_cancel_registration(uuid, text) to authenticated;

create function public.organizer_delete_registration(p_registration_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or not (public.is_event_organizer(v_row.event_id) or public.is_admin()) then
    raise exception 'not_allowed';
  end if;

  perform 1 from public.events where id = v_row.event_id for update;
  -- Poznámky, hodnocení a upozornění se smažou kaskádou
  delete from public.event_registrations where id = p_registration_id;

  if v_row.status = 'approved' then perform public.fill_from_waitlist(v_row.event_id); end if;
end;
$$;
revoke execute on function public.organizer_delete_registration(uuid) from public, anon;
grant execute on function public.organizer_delete_registration(uuid) to authenticated;

-- Člen ruší sám: zapíše se, kdo zrušil (rozliší upozornění)
create or replace function public.cancel_registration(p_registration_id uuid)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_event public.events;
  v_was_approved boolean;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or v_row.user_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if v_row.status not in ('pending', 'approved', 'waitlist') then raise exception 'not_cancellable'; end if;

  select * into v_event from public.events where id = v_row.event_id for update;
  if now() >= v_event.starts_at then raise exception 'event_started'; end if;

  v_was_approved := v_row.status = 'approved';
  update public.event_registrations
  set status = 'cancelled', cancelled_at = now(), cancelled_by = auth.uid()
  where id = p_registration_id
  returning * into v_row;

  if v_was_approved then perform public.fill_from_waitlist(v_row.event_id); end if;
  return v_row;
end;
$$;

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
  v_zone_texts public.event_zone_texts;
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
    -- Člen sám odmítl nabídnutou zónu → pořadatel dostane upozornění jinde, člen nic
    if new.decided_by = new.user_id then return new; end if;
    v_type := 'registration_rejected';
  elsif new.status = 'waitlist' then
    v_type := 'registration_waitlist';
  elsif new.status = 'cancelled' then
    if new.cancelled_by is not null and new.cancelled_by <> new.user_id then
      -- Zrušil pořadatel: e-mail (zamítnutou přihlášku ruší jen kvůli nové přihlášce – bez zprávy)
      if old.status = 'rejected' then return new; end if;
      v_type := 'registration_cancelled_by_organizer';
    else
      v_type := 'registration_cancelled';
      v_email := false;
    end if;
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
    'message', new.decision_message,
    'zone', (select name from public.event_zones where id = new.zone_id),
    'reg_number', new.reg_number
  );
  if v_type in ('registration_approved', 'registration_promoted') then
    select * into v_zone_texts from public.event_zone_texts where zone_id = new.zone_id;
    v_payload := v_payload || jsonb_build_object(
      'participant_info', v_texts.body,
      'participant_info_en', v_texts.body_en,
      'zone_info', v_zone_texts.approved_body,
      'zone_info_en', v_zone_texts.approved_body_en,
      'payment_required', v_event.payment_required,
      'payment_info', case when v_event.payment_required then v_texts.payment_body end,
      'payment_info_en', case when v_event.payment_required then v_texts.payment_body_en end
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
-- D) Pořadatel ruší / maže žádost o akreditaci médií
-- ---------------------------------------------------------------------
create function public.organizer_cancel_media_request(p_request_id uuid, p_message text default null)
returns public.event_media_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_media_requests;
  v_old_status text;
  v_event public.events;
begin
  select * into v_row from public.event_media_requests where id = p_request_id;
  if not found or not (public.is_event_organizer(v_row.event_id) or public.is_admin()) then
    raise exception 'not_allowed';
  end if;
  if v_row.status = 'cancelled' then raise exception 'cancelled'; end if;
  if char_length(coalesce(p_message, '')) > 1000 then raise exception 'message_too_long'; end if;
  v_old_status := v_row.status;

  update public.event_media_requests
  set status = 'cancelled',
      decision_message = coalesce(nullif(trim(coalesce(p_message, '')), ''), decision_message),
      decided_at = now(),
      decided_by = auth.uid()
  where id = p_request_id
  returning * into v_row;

  -- Zprávu dostane jen ten, kdo ještě čekal nebo byl schválený
  if v_old_status in ('pending', 'approved') then
    select * into v_event from public.events where id = v_row.event_id;
    perform public.enqueue_user_message(
      v_row.user_id,
      'media_cancelled'::public.notification_type,
      v_row.event_id,
      null,
      jsonb_build_object(
        'event_title', v_event.title,
        'event_slug', v_event.slug,
        'event_starts_at', v_event.starts_at,
        'event_ends_at', v_event.ends_at,
        'event_timezone', v_event.timezone,
        'message', nullif(trim(coalesce(p_message, '')), '')
      ),
      true
    );
  end if;
  return v_row;
end;
$$;
revoke execute on function public.organizer_cancel_media_request(uuid, text) from public, anon;
grant execute on function public.organizer_cancel_media_request(uuid, text) to authenticated;

create function public.organizer_delete_media_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_id uuid;
begin
  select event_id into v_event_id from public.event_media_requests where id = p_request_id;
  if v_event_id is null or not (public.is_event_organizer(v_event_id) or public.is_admin()) then
    raise exception 'not_allowed';
  end if;
  delete from public.event_media_requests where id = p_request_id;
end;
$$;
revoke execute on function public.organizer_delete_media_request(uuid) from public, anon;
grant execute on function public.organizer_delete_media_request(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- E) Texty e-mailů pro média (čte a píše jen pořadatel; do e-mailu je vloží funkce)
-- ---------------------------------------------------------------------
create table public.event_media_info (
  event_id uuid primary key references public.events (id) on delete cascade,
  approved_body text check (char_length(approved_body) <= 5000),
  approved_body_en text check (char_length(approved_body_en) <= 5000),
  rejected_body text check (char_length(rejected_body) <= 5000),
  rejected_body_en text check (char_length(rejected_body_en) <= 5000),
  updated_at timestamptz not null default now()
);

alter table public.event_media_info enable row level security;

create policy "media info: organizer reads"
  on public.event_media_info for select
  to authenticated
  using (public.is_event_organizer(event_id) or (select public.is_admin()));

create policy "media info: organizer writes"
  on public.event_media_info for insert
  to authenticated
  with check (public.is_event_organizer(event_id));

create policy "media info: organizer updates"
  on public.event_media_info for update
  to authenticated
  using (public.is_event_organizer(event_id))
  with check (public.is_event_organizer(event_id));

create policy "media info: organizer deletes"
  on public.event_media_info for delete
  to authenticated
  using (public.is_event_organizer(event_id));

grant select, insert, update, delete on public.event_media_info to authenticated;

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
  v_info public.event_media_info;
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
    select * into v_info from public.event_media_info where event_id = v_row.event_id;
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
        'message', v_row.decision_message,
        'media_info', case when p_decision = 'approved' then v_info.approved_body else v_info.rejected_body end,
        'media_info_en', case when p_decision = 'approved' then v_info.approved_body_en else v_info.rejected_body_en end
      ),
      true
    );
  end if;
  return v_row;
end;
$$;
