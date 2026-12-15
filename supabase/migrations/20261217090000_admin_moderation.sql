-- =====================================================================
-- Nástroje admina (rozhodnuto 15. 12. 2026):
--  * smazání eventu (jen admin, i s přihláškami),
--  * ban uživatele (nepřihlásí se – řeší server přes Auth; profil se
--    přepne na soukromý, takže z webu zmizí garáž, auta, sny, portfolio),
--  * smazání účtu (ne pořadatel s eventy, ne admin),
--  * přehled eventů a pořadatelů pro admina.
-- Mazání pořadatele už umí `delete_organizer` (admin, jen bez eventů).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Ban: sloupce (uživatel je nemůže měnit – nemá na ně právo UPDATE)
-- ---------------------------------------------------------------------
alter table public.profiles
  add column banned_at timestamptz,
  add column banned_reason text check (banned_reason is null or char_length(banned_reason) <= 500),
  add column visibility_before_ban public.visibility;

-- Zablokovaný si nesmí profil znovu zveřejnit
create function public.profiles_keep_ban_private()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.banned_at is not null and new.visibility <> 'private' and not public.is_admin() then
    new.visibility := 'private';
  end if;
  return new;
end;
$$;

create trigger profiles_keep_ban_private
  before update of visibility on public.profiles
  for each row execute function public.profiles_keep_ban_private();

create function public.admin_set_banned(p_user_id uuid, p_banned boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles%rowtype;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  if p_user_id = auth.uid() then raise exception 'cannot_ban_self'; end if;
  select * into v_profile from public.profiles where id = p_user_id for update;
  if not found then raise exception 'not_found'; end if;
  if v_profile.role = 'admin' then raise exception 'user_is_admin'; end if;

  if coalesce(p_banned, false) then
    if v_profile.banned_at is not null then return; end if;
    update public.profiles
       set banned_at = now(),
           banned_reason = nullif(left(trim(coalesce(p_reason, '')), 500), ''),
           visibility_before_ban = visibility,
           visibility = 'private'
     where id = p_user_id;
  else
    if v_profile.banned_at is null then return; end if;
    update public.profiles
       set banned_at = null,
           banned_reason = null,
           visibility = coalesce(visibility_before_ban, visibility),
           visibility_before_ban = null
     where id = p_user_id;
  end if;
end;
$$;

revoke execute on function public.admin_set_banned(uuid, boolean, text) from public, anon;
grant execute on function public.admin_set_banned(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------------
-- Seznam uživatelů pro admina: navíc ban
-- ---------------------------------------------------------------------
drop function public.admin_list_users(text, integer);

create function public.admin_list_users(p_search text default null, p_limit integer default 200)
returns table (
  id uuid,
  username text,
  display_name text,
  email text,
  role text,
  verified_at timestamptz,
  visibility public.visibility,
  organizer_status public.organizer_status,
  organizer_name text,
  vehicle_count bigint,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  email_confirmed boolean,
  banned_at timestamptz,
  banned_reason text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  return query
  select
    p.id,
    p.username,
    p.display_name,
    u.email::text,
    p.role,
    p.verified_at,
    p.visibility,
    o.status,
    o.name,
    (select count(*) from public.vehicles v where v.owner_id = p.id),
    u.created_at,
    u.last_sign_in_at,
    u.email_confirmed_at is not null,
    p.banned_at,
    p.banned_reason
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.organizers o on o.profile_id = p.id
  where p_search is null or trim(p_search) = ''
     or p.username ilike '%' || trim(p_search) || '%'
     or p.display_name ilike '%' || trim(p_search) || '%'
     or u.email ilike '%' || trim(p_search) || '%'
  order by u.created_at desc
  limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$$;

revoke execute on function public.admin_list_users(text, integer) from public, anon;
grant execute on function public.admin_list_users(text, integer) to authenticated;

-- ---------------------------------------------------------------------
-- Smazání účtu. Fotky v úložišti maže server (admin klíčem) až po
-- úspěchu této funkce. Pořadatele s eventy (vlastní nebo přes crew,
-- kterou založil) nejde smazat – eventy by zmizely s ním.
-- ---------------------------------------------------------------------
create function public.admin_delete_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  if p_user_id = auth.uid() then raise exception 'cannot_delete_self'; end if;
  select role into v_role from public.profiles where id = p_user_id for update;
  if not found then raise exception 'not_found'; end if;
  if v_role = 'admin' then raise exception 'user_is_admin'; end if;

  if exists (
    select 1 from public.events e
    join public.organizers o on o.id = e.organizer_id
    left join public.crews c on c.id = o.crew_id
    where o.profile_id = p_user_id or c.founder_id = p_user_id
  ) then
    raise exception 'user_has_events';
  end if;

  -- Přihlášky napřed (odkazují na vozidla, která se smažou s účtem)
  delete from public.event_registrations where user_id = p_user_id;
  -- Účet (profil a vše navázané se smaže kaskádou)
  delete from auth.users where id = p_user_id;
end;
$$;

revoke execute on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Smazání eventu (jen admin) – i s přihláškami, galerií a zónami.
-- Obrázky v úložišti maže server.
-- ---------------------------------------------------------------------
create function public.admin_delete_event(p_event_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  delete from public.events where id = p_event_id;
  if not found then raise exception 'not_found'; end if;
end;
$$;

revoke execute on function public.admin_delete_event(uuid) from public, anon;
grant execute on function public.admin_delete_event(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Přehledy pro admina (všechny eventy včetně konceptů a pozvánkových)
-- ---------------------------------------------------------------------
create function public.admin_list_events()
returns table (
  id uuid,
  slug text,
  title text,
  status public.event_status,
  starts_at timestamptz,
  organizer_name text,
  registrations bigint,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  return query
  select e.id, e.slug, e.title, e.status, e.starts_at, o.name,
    (select count(*) from public.event_registrations r where r.event_id = e.id),
    e.created_at
  from public.events e
  join public.organizers o on o.id = e.organizer_id
  order by e.starts_at desc;
end;
$$;

revoke execute on function public.admin_list_events() from public, anon;
grant execute on function public.admin_list_events() to authenticated;

create function public.admin_list_organizers()
returns table (
  id uuid,
  slug text,
  name text,
  status public.organizer_status,
  is_crew boolean,
  owner_username text,
  events bigint,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  return query
  select o.id, o.slug, o.name, o.status, o.crew_id is not null,
    coalesce(p.username, fp.username),
    (select count(*) from public.events e where e.organizer_id = o.id),
    o.created_at
  from public.organizers o
  left join public.profiles p on p.id = o.profile_id
  left join public.crews c on c.id = o.crew_id
  left join public.profiles fp on fp.id = c.founder_id
  order by o.created_at;
end;
$$;

revoke execute on function public.admin_list_organizers() from public, anon;
grant execute on function public.admin_list_organizers() to authenticated;
