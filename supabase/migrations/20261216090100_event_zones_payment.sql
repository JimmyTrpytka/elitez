-- =====================================================================
-- Zóny a platba registrace (rozhodnuto 15. 12. 2026, SPEC 5.1l)
-- Příklad: Tuning Show Trojhalí – Hala / Venkovní plocha / Custom moto show.
-- - Pořadatel u eventu vypíše zóny (název, nepovinný limit míst, texty do e-mailů).
--   Bez zón se registrace chová jako dosud.
-- - Člen při přihlášce vybere zónu; plná zóna → čekací listina té zóny.
-- - „Nabídnout jinou zónu“: člen přijme (přesun + schválení) nebo odmítne (zamítnuto).
-- - Platba předem (volba u eventu): schválený dostane pokyny k platbě,
--   pořadatel po zaplacení klikne „Zaplaceno“ → „Potvrzeno“ + e-mail.
--   Peníze přes ELITEZ nejdou, jde jen o evidenci.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Zóny eventu (veřejné jako otázky: kdo vidí event, vidí zóny)
-- ---------------------------------------------------------------------
create table public.event_zones (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  position smallint not null default 0,
  name text not null check (char_length(name) between 1 and 60),
  capacity integer check (capacity is null or capacity between 1 and 10000),
  created_at timestamptz not null default now()
);
create index event_zones_event_idx on public.event_zones (event_id, position);

alter table public.event_zones enable row level security;

create policy "event zones: read with event"
  on public.event_zones for select
  to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id));

create policy "event zones: organizer inserts"
  on public.event_zones for insert
  to authenticated
  with check (public.is_event_organizer(event_id));

create policy "event zones: organizer updates"
  on public.event_zones for update
  to authenticated
  using (public.is_event_organizer(event_id))
  with check (public.is_event_organizer(event_id));

create policy "event zones: organizer deletes"
  on public.event_zones for delete
  to authenticated
  using (public.is_event_organizer(event_id));

-- ---------------------------------------------------------------------
-- Přihlášky: zóna, nabídka jiné zóny, zaplaceno
-- (zónu s přihláškami nejde smazat – „no action“ dovolí smazat celý event)
-- ---------------------------------------------------------------------
alter table public.event_registrations
  add column zone_id uuid references public.event_zones (id),
  add column offered_zone_id uuid references public.event_zones (id) on delete set null,
  add column offered_at timestamptz,
  add column offer_message text check (offer_message is null or char_length(offer_message) <= 1000),
  add column paid_at timestamptz,
  add column paid_by uuid references public.profiles (id) on delete set null;

create index event_registrations_zone_idx on public.event_registrations (zone_id) where zone_id is not null;
create index event_registrations_offered_zone_idx on public.event_registrations (offered_zone_id)
  where offered_zone_id is not null;

-- ---------------------------------------------------------------------
-- Texty zóny do e-mailů (po schválení, po zaplacení; česky + anglicky).
-- Můžou obsahovat neveřejné pokyny → čte jen pořadatel a schválený v té zóně.
-- ---------------------------------------------------------------------
create table public.event_zone_texts (
  zone_id uuid primary key references public.event_zones (id) on delete cascade,
  approved_body text check (approved_body is null or char_length(approved_body) between 1 and 3000),
  approved_body_en text check (approved_body_en is null or char_length(approved_body_en) between 1 and 3000),
  paid_body text check (paid_body is null or char_length(paid_body) between 1 and 3000),
  paid_body_en text check (paid_body_en is null or char_length(paid_body_en) between 1 and 3000),
  updated_at timestamptz not null default now()
);

alter table public.event_zone_texts enable row level security;

-- Je přihlášený uživatel pořadatelem eventu, kam zóna patří?
create function public.is_zone_organizer(p_zone_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.event_zones z
    where z.id = p_zone_id and public.is_event_organizer(z.event_id)
  );
$$;

create policy "zone texts: organizer or approved in zone reads"
  on public.event_zone_texts for select
  to authenticated
  using (
    public.is_zone_organizer(zone_id)
    or exists (
      select 1 from public.event_registrations r
      where r.zone_id = event_zone_texts.zone_id
        and r.user_id = (select auth.uid())
        and r.status = 'approved'
    )
    or (select public.is_admin())
  );

create policy "zone texts: organizer inserts"
  on public.event_zone_texts for insert
  to authenticated
  with check (public.is_zone_organizer(zone_id));

create policy "zone texts: organizer updates"
  on public.event_zone_texts for update
  to authenticated
  using (public.is_zone_organizer(zone_id))
  with check (public.is_zone_organizer(zone_id));

create policy "zone texts: organizer deletes"
  on public.event_zone_texts for delete
  to authenticated
  using (public.is_zone_organizer(zone_id));

-- Platba předem + pokyny k platbě (čte schválený a pořadatel – jako informace pro účastníky)
alter table public.events
  add column payment_required boolean not null default false;

alter table public.event_participant_info
  add column payment_body text check (payment_body is null or char_length(payment_body) between 1 and 3000),
  add column payment_body_en text check (payment_body_en is null or char_length(payment_body_en) between 1 and 3000);

-- ---------------------------------------------------------------------
-- Je zóna plná? (interní; bez limitu nikdy)
-- ---------------------------------------------------------------------
create function public.zone_is_full(p_zone_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select z.capacity is not null and (
      select count(*) from public.event_registrations r
      where r.zone_id = z.id and r.status = 'approved'
    ) >= z.capacity
    from public.event_zones z where z.id = p_zone_id
  ), false);
$$;
revoke execute on function public.zone_is_full(uuid) from public, anon, authenticated;

-- Počty schválených po zónách (veřejné, jen u eventu, který čtenář smí vidět)
create function public.event_zone_counts(p_event_id uuid)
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
  where z.event_id = p_event_id and public.event_is_visible(p_event_id);
$$;
revoke execute on function public.event_zone_counts(uuid) from public;
grant execute on function public.event_zone_counts(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Čekací listina: posun i podle zón (volné místo v eventu I v zóně)
-- ---------------------------------------------------------------------
create or replace function public.fill_from_waitlist(p_event_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_capacity integer;
  v_priority boolean;
  v_next uuid;
begin
  select capacity, verified_priority into v_capacity, v_priority
  from public.events where id = p_event_id;

  loop
    exit when v_capacity is not null and (
      select count(*) from public.event_registrations
      where event_id = p_event_id and status = 'approved'
    ) >= v_capacity;

    -- Bez jakéhokoli limitu se nic „neuvolňuje“; čekací listinu pak řídí pořadatel ručně
    select r.id into v_next
    from public.event_registrations r
    join public.profiles p on p.id = r.user_id
    left join public.event_zones z on z.id = r.zone_id
    where r.event_id = p_event_id and r.status = 'waitlist'
      and (v_capacity is not null or z.capacity is not null)
      and not public.zone_is_full(r.zone_id)
    order by
      case when v_priority and p.verified_at is not null then 0 else 1 end,
      r.created_at
    limit 1;

    exit when v_next is null;

    update public.event_registrations
    set status = 'approved', decided_at = now(), decided_by = null,
        rejection_reason = null, decision_message = null,
        offered_zone_id = null, offered_at = null, offer_message = null
    where id = v_next;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Provedení rozhodnutí: kontrola i kapacity zóny; mimo „schváleno“
-- se ruší značka zaplaceno; každé rozhodnutí ruší nabídku jiné zóny.
-- ---------------------------------------------------------------------
create or replace function public.apply_registration_decision(
  p_registration_id uuid,
  p_decision public.registration_status,
  p_reason public.rejection_reason,
  p_message text
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_capacity integer;
  v_target public.registration_status := p_decision;
  v_was_approved boolean;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if v_row.status = 'cancelled' then return v_row; end if;
  select capacity into v_capacity from public.events where id = v_row.event_id;
  v_was_approved := v_row.status = 'approved';

  if v_target = 'approved' and not v_was_approved and (
    (v_capacity is not null and (
      select count(*) from public.event_registrations
      where event_id = v_row.event_id and status = 'approved'
    ) >= v_capacity)
    or public.zone_is_full(v_row.zone_id)
  ) then
    v_target := 'waitlist';
  end if;

  update public.event_registrations
  set status = v_target,
      rejection_reason = case when v_target = 'rejected' then coalesce(p_reason, 'other') else null end,
      decision_message = case when v_target = 'rejected'
        then nullif(trim(coalesce(p_message, '')), '') else null end,
      decided_at = now(),
      decided_by = auth.uid(),
      paid_at = case when v_target = 'approved' then paid_at end,
      paid_by = case when v_target = 'approved' then paid_by end,
      offered_zone_id = null,
      offered_at = null,
      offer_message = null
  where id = p_registration_id
  returning * into v_row;

  if v_was_approved and v_target <> 'approved' then
    perform public.fill_from_waitlist(v_row.event_id);
    select * into v_row from public.event_registrations where id = p_registration_id;
  end if;
  return v_row;
end;
$$;

-- ---------------------------------------------------------------------
-- Přihlášení: nový parametr p_zone_id (povinný, když event zóny má)
-- Nové chyby: zone_required, zone_invalid
-- ---------------------------------------------------------------------
drop function public.register_for_event(uuid, uuid, text, text, text, boolean, boolean, jsonb);

create function public.register_for_event(
  p_event_id uuid,
  p_vehicle_id uuid,
  p_phone text,
  p_email text,
  p_message text,
  p_consent boolean,
  p_private_ack boolean,
  p_answers jsonb default '{}'::jsonb,
  p_zone_id uuid default null
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_event public.events;
  v_profile public.profiles;
  v_vehicle public.vehicles;
  v_verified boolean;
  v_opens timestamptz;
  v_full boolean;
  v_answers jsonb;
  v_status public.registration_status := 'pending';
  v_row public.event_registrations;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;

  -- Zámek eventu: souběžné přihlášky se zpracují postupně (kapacita)
  select * into v_event from public.events where id = p_event_id for update;
  if not found or v_event.status <> 'published' then
    raise exception 'event_unavailable';
  end if;
  if v_event.access = 'invite_only' then raise exception 'invite_only'; end if;

  select * into v_profile from public.profiles where id = v_uid;
  if v_profile.username is null then raise exception 'username_required'; end if;
  v_verified := v_profile.verified_at is not null;

  if v_event.access = 'verified_only' and not v_verified then
    raise exception 'verified_only';
  end if;

  if v_event.registration_opens_at is null then raise exception 'registration_not_set'; end if;
  v_opens := case
    when v_verified then coalesce(v_event.registration_verified_opens_at, v_event.registration_opens_at)
    else v_event.registration_opens_at
  end;
  if now() < v_opens then raise exception 'not_open_yet'; end if;
  if (v_event.registration_closes_at is not null and now() > v_event.registration_closes_at)
     or now() >= v_event.starts_at then
    raise exception 'registration_closed';
  end if;

  select * into v_vehicle from public.vehicles where id = p_vehicle_id;
  if not found or v_vehicle.owner_id <> v_uid or v_vehicle.status <> 'current' then
    raise exception 'vehicle_invalid';
  end if;
  if (select count(*) from public.vehicle_photos where vehicle_id = p_vehicle_id) < v_event.min_photos then
    raise exception 'not_enough_photos';
  end if;
  if (v_vehicle.visibility = 'private' or v_profile.visibility = 'private')
     and not coalesce(p_private_ack, false) then
    raise exception 'private_ack_required';
  end if;
  if not coalesce(p_consent, false) then raise exception 'consent_required'; end if;

  if coalesce(char_length(trim(p_phone)), 0) not between 5 and 30
     or coalesce(trim(p_email), '') not like '%_@_%'
     or char_length(trim(p_email)) > 254
     or char_length(coalesce(p_message, '')) > 1000 then
    raise exception 'contact_invalid';
  end if;

  -- Zóna: povinná, když event zóny má; musí patřit k eventu
  if exists (select 1 from public.event_zones where event_id = p_event_id) then
    if p_zone_id is null then raise exception 'zone_required'; end if;
    if not exists (select 1 from public.event_zones where id = p_zone_id and event_id = p_event_id) then
      raise exception 'zone_invalid';
    end if;
  elsif p_zone_id is not null then
    raise exception 'zone_invalid';
  end if;

  v_answers := public.clean_registration_answers(p_event_id, coalesce(p_answers, '{}'::jsonb));

  if exists (
    select 1 from public.event_registrations
    where event_id = p_event_id and vehicle_id = p_vehicle_id and status <> 'cancelled'
  ) then
    raise exception 'already_registered';
  end if;

  v_full := (v_event.capacity is not null and (
    select count(*) from public.event_registrations
    where event_id = p_event_id and status = 'approved'
  ) >= v_event.capacity) or public.zone_is_full(p_zone_id);

  -- Plná kapacita (eventu nebo zóny) → čekací listina; automatické schvalování → rovnou schváleno
  if v_full then
    v_status := 'waitlist';
  elsif v_event.auto_approve then
    v_status := 'approved';
  end if;

  insert into public.event_registrations (
    event_id, vehicle_id, user_id, status, contact_phone, contact_email, message,
    private_vehicle_ack, decided_at, answers, zone_id
  ) values (
    p_event_id, p_vehicle_id, v_uid, v_status, trim(p_phone), lower(trim(p_email)),
    nullif(trim(coalesce(p_message, '')), ''), coalesce(p_private_ack, false),
    case when v_status = 'approved' then now() end, v_answers, p_zone_id
  )
  returning * into v_row;

  return v_row;
end;
$$;
revoke execute on function public.register_for_event(uuid, uuid, text, text, text, boolean, boolean, jsonb, uuid) from public, anon;
grant execute on function public.register_for_event(uuid, uuid, text, text, text, boolean, boolean, jsonb, uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Pořadatel přesune přihlášku do jiné zóny (např. člen se spletl)
-- Chyby: not_allowed, zone_invalid, zone_full, cancelled
-- ---------------------------------------------------------------------
create function public.set_registration_zone(p_registration_id uuid, p_zone_id uuid)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_old_zone uuid;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or not public.is_event_organizer(v_row.event_id) then raise exception 'not_allowed'; end if;
  if v_row.status = 'cancelled' then raise exception 'cancelled'; end if;
  if not exists (select 1 from public.event_zones where id = p_zone_id and event_id = v_row.event_id) then
    raise exception 'zone_invalid';
  end if;
  if p_zone_id = v_row.zone_id then return v_row; end if;

  perform 1 from public.events where id = v_row.event_id for update;
  if v_row.status = 'approved' and public.zone_is_full(p_zone_id) then raise exception 'zone_full'; end if;

  v_old_zone := v_row.zone_id;
  update public.event_registrations
  set zone_id = p_zone_id,
      offered_zone_id = case when offered_zone_id = p_zone_id then null else offered_zone_id end,
      offered_at = case when offered_zone_id = p_zone_id then null else offered_at end,
      offer_message = case when offered_zone_id = p_zone_id then null else offer_message end
  where id = p_registration_id
  returning * into v_row;

  -- Ve staré zóně se uvolnilo místo
  if v_row.status = 'approved' and v_old_zone is not null then
    perform public.fill_from_waitlist(v_row.event_id);
  end if;
  return v_row;
end;
$$;

-- ---------------------------------------------------------------------
-- Pořadatel nabídne jinou zónu („v hale není místo, chceš ven?“)
-- p_zone_id null = zrušit nabídku. Člen dostane upozornění a e-mail.
-- Chyby: not_allowed, zone_invalid, not_offerable, message_too_long
-- ---------------------------------------------------------------------
create function public.offer_registration_zone(
  p_registration_id uuid,
  p_zone_id uuid,
  p_message text default null
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_event public.events;
  v_from text;
  v_to text;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or not public.is_event_organizer(v_row.event_id) then raise exception 'not_allowed'; end if;
  if v_row.status not in ('pending', 'waitlist') then raise exception 'not_offerable'; end if;
  if char_length(coalesce(p_message, '')) > 1000 then raise exception 'message_too_long'; end if;

  select * into v_event from public.events where id = v_row.event_id for update;

  if p_zone_id is null then
    update public.event_registrations
    set offered_zone_id = null, offered_at = null, offer_message = null
    where id = p_registration_id
    returning * into v_row;
    return v_row;
  end if;

  if not exists (select 1 from public.event_zones where id = p_zone_id and event_id = v_row.event_id)
     or p_zone_id is not distinct from v_row.zone_id then
    raise exception 'zone_invalid';
  end if;

  update public.event_registrations
  set offered_zone_id = p_zone_id,
      offered_at = now(),
      offer_message = nullif(trim(coalesce(p_message, '')), '')
  where id = p_registration_id
  returning * into v_row;

  -- Případný koncept rozhodnutí (odeslat najednou) by s nabídkou kolidoval
  update public.event_registration_reviews
  set draft_status = null, draft_reason = null, draft_message = null,
      updated_at = now(), updated_by = auth.uid()
  where registration_id = p_registration_id and draft_status is not null;

  select name into v_from from public.event_zones where id = v_row.zone_id;
  select name into v_to from public.event_zones where id = p_zone_id;

  perform public.enqueue_user_message(
    v_row.user_id, 'registration_zone_offered', v_row.event_id, v_row.id,
    jsonb_build_object(
      'event_title', v_event.title,
      'event_slug', v_event.slug,
      'event_starts_at', v_event.starts_at,
      'event_ends_at', v_event.ends_at,
      'event_timezone', v_event.timezone,
      'vehicle', (select make || ' ' || model from public.vehicles where id = v_row.vehicle_id),
      'zone', v_from,
      'offered_zone', v_to,
      'message', v_row.offer_message
    ),
    true
  );
  return v_row;
end;
$$;

-- ---------------------------------------------------------------------
-- Člen odpoví na nabídku jiné zóny.
-- Přijmout → přesun do nabízené zóny a schválení (plná zóna → čekací listina).
-- Odmítnout → přihláška zamítnuta (bez e-mailu členovi – rozhodl sám).
-- Pořadatel dostane upozornění. Chyby: not_allowed, no_offer, event_started
-- ---------------------------------------------------------------------
create function public.respond_zone_offer(p_registration_id uuid, p_accept boolean)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_event public.events;
  v_zone text;
  v_name text;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or v_row.user_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if v_row.offered_zone_id is null or v_row.status not in ('pending', 'waitlist') then
    raise exception 'no_offer';
  end if;

  select * into v_event from public.events where id = v_row.event_id for update;
  if now() >= v_event.starts_at then raise exception 'event_started'; end if;

  select name into v_zone from public.event_zones where id = v_row.offered_zone_id;

  update public.event_registration_reviews
  set draft_status = null, draft_reason = null, draft_message = null, updated_at = now()
  where registration_id = p_registration_id and draft_status is not null;

  if coalesce(p_accept, false) then
    update public.event_registrations
    set zone_id = offered_zone_id
    where id = p_registration_id;
    v_row := public.apply_registration_decision(p_registration_id, 'approved', null, null);
  else
    v_row := public.apply_registration_decision(p_registration_id, 'rejected', 'other', null);
  end if;

  select coalesce(display_name, '@' || username) into v_name from public.profiles where id = v_row.user_id;
  perform public.notify_organizer_managers(
    v_event.organizer_id, 'registration_offer_answered', v_event,
    jsonb_build_object(
      'event_title', v_event.title,
      'event_slug', v_event.slug,
      'event_id', v_event.id,
      'registration_id', v_row.id,
      'name', v_name,
      'zone', v_zone,
      'accepted', coalesce(p_accept, false),
      'status', v_row.status
    )
  );
  return v_row;
end;
$$;

-- ---------------------------------------------------------------------
-- Pořadatel označí schválenou přihlášku jako zaplacenou (= Potvrzeno).
-- Člen dostane upozornění a e-mail (text zóny po zaplacení). Zrušení značky bez zprávy.
-- Chyby: not_allowed, not_approved
-- ---------------------------------------------------------------------
create function public.confirm_registration_payment(p_registration_id uuid, p_paid boolean)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.event_registrations;
  v_event public.events;
  v_texts public.event_zone_texts;
begin
  select * into v_row from public.event_registrations where id = p_registration_id;
  if not found or not public.is_event_organizer(v_row.event_id) then raise exception 'not_allowed'; end if;

  if not coalesce(p_paid, false) then
    update public.event_registrations set paid_at = null, paid_by = null
    where id = p_registration_id
    returning * into v_row;
    return v_row;
  end if;

  if v_row.status <> 'approved' then raise exception 'not_approved'; end if;
  if v_row.paid_at is not null then return v_row; end if;

  update public.event_registrations set paid_at = now(), paid_by = auth.uid()
  where id = p_registration_id
  returning * into v_row;

  select * into v_event from public.events where id = v_row.event_id;
  select * into v_texts from public.event_zone_texts where zone_id = v_row.zone_id;

  perform public.enqueue_user_message(
    v_row.user_id, 'registration_paid', v_row.event_id, v_row.id,
    jsonb_build_object(
      'event_title', v_event.title,
      'event_slug', v_event.slug,
      'event_starts_at', v_event.starts_at,
      'event_ends_at', v_event.ends_at,
      'event_timezone', v_event.timezone,
      'vehicle', (select make || ' ' || model from public.vehicles where id = v_row.vehicle_id),
      'zone', (select name from public.event_zones where id = v_row.zone_id),
      'zone_info', v_texts.paid_body,
      'zone_info_en', v_texts.paid_body_en
    ),
    true
  );
  return v_row;
end;
$$;

revoke execute on function public.set_registration_zone(uuid, uuid) from public, anon;
revoke execute on function public.offer_registration_zone(uuid, uuid, text) from public, anon;
revoke execute on function public.respond_zone_offer(uuid, boolean) from public, anon;
revoke execute on function public.confirm_registration_payment(uuid, boolean) from public, anon;
grant execute on function public.set_registration_zone(uuid, uuid) to authenticated;
grant execute on function public.offer_registration_zone(uuid, uuid, text) to authenticated;
grant execute on function public.respond_zone_offer(uuid, boolean) to authenticated;
grant execute on function public.confirm_registration_payment(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------
-- Zprávy při změně stavu: zóna, text zóny po schválení, pokyny k platbě.
-- Zamítnutí, které provedl sám člen (odmítl jinou zónu), se neoznamuje.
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
    'message', new.decision_message,
    'zone', (select name from public.event_zones where id = new.zone_id)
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
