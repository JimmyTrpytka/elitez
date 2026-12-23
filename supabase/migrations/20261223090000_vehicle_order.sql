-- Vlastní pořadí aut v garáži (připomínka 22. 12. 2026).
-- null = auto ještě nemá pořadí → řadí se za seřazená, od nejnovějšího.
alter table public.vehicles
  add column sort_order integer check (sort_order >= 0);

-- Uloží celé pořadí najednou. Běží s právy volajícího (security invoker),
-- takže platí RLS; navíc výslovně jen vlastní auta.
create function public.reorder_vehicles(p_vehicle_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.vehicles v
  set sort_order = o.pos - 1
  from unnest(p_vehicle_ids) with ordinality as o(id, pos)
  where v.id = o.id
    and v.owner_id = (select auth.uid());
$$;

revoke all on function public.reorder_vehicles(uuid[]) from public, anon;
grant execute on function public.reorder_vehicles(uuid[]) to authenticated;
