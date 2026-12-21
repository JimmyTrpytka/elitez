-- Audit 21. 12. 2026: ochrana fronty e-mailů před zahlcením připomínkami
-- a chybějící indexy (rychlejší mazání uživatelů / eventů a seznam aut).

create or replace function public.submit_feedback(
  p_message text,
  p_page_path text,
  p_contact_email text,
  p_user_agent text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_admin record;
begin
  if char_length(trim(coalesce(p_message, ''))) not between 3 and 4000 then
    raise exception 'invalid_message';
  end if;

  -- Limit: přihlášený 20/den, celkově 200/hodinu
  if v_uid is not null and (
    select count(*) from public.feedback
    where user_id = v_uid and created_at > now() - interval '1 day'
  ) >= 20 then
    raise exception 'rate_limited';
  end if;
  if (select count(*) from public.feedback where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'rate_limited';
  end if;
  -- Nepřihlášení dohromady nejvýš 30 za hodinu (ochrana proti zahlcení)
  if v_uid is null and (
    select count(*) from public.feedback
    where user_id is null and created_at > now() - interval '1 hour'
  ) >= 30 then
    raise exception 'rate_limited';
  end if;

  insert into public.feedback (user_id, contact_email, page_path, message, user_agent)
  values (
    v_uid,
    nullif(left(trim(coalesce(p_contact_email, '')), 254), ''),
    left(coalesce(p_page_path, ''), 300),
    trim(p_message),
    left(coalesce(p_user_agent, ''), 400)
  )
  returning id into v_id;

  -- E-mail adminům – nejvýš 10 připomínek za hodinu, ať zahlcení nespotřebuje
  -- denní limit e-mailů (registrace a schválení mají přednost). Zbytek je v /admin.
  if (
    select count(distinct payload->>'message') from public.email_outbox
    where template = 'feedback' and created_at > now() - interval '1 hour'
  ) >= 10 then
    return v_id;
  end if;

  for v_admin in
    select u.email, p.locale
    from public.profiles p join auth.users u on u.id = p.id
    where p.role = 'admin' and u.email is not null
  loop
    insert into public.email_outbox (to_email, locale, template, payload)
    values (
      v_admin.email,
      v_admin.locale,
      'feedback',
      jsonb_build_object(
        'message', left(trim(p_message), 4000),
        'page', left(coalesce(p_page_path, ''), 300),
        'from', coalesce(
          (select coalesce(display_name, username) from public.profiles where id = v_uid),
          nullif(trim(coalesce(p_contact_email, '')), ''),
          '—'
        )
      )
    );
  end loop;

  return v_id;
end;
$$;

-- Indexy
create index if not exists vehicles_public_created_idx on public.vehicles (created_at desc) where visibility = 'public';
create index if not exists event_registrations_decided_by_idx on public.event_registrations (decided_by) where decided_by is not null;
create index if not exists event_registrations_cancelled_by_idx on public.event_registrations (cancelled_by) where cancelled_by is not null;
create index if not exists event_registrations_paid_by_idx on public.event_registrations (paid_by) where paid_by is not null;
create index if not exists event_media_requests_decided_by_idx on public.event_media_requests (decided_by) where decided_by is not null;
create index if not exists user_badges_awarded_by_idx on public.user_badges (awarded_by) where awarded_by is not null;
create index if not exists event_photos_uploaded_by_idx on public.event_photos (uploaded_by);
create index if not exists message_broadcasts_created_by_idx on public.message_broadcasts (created_by);
create index if not exists feedback_user_created_idx on public.feedback (user_id, created_at);
create index if not exists email_outbox_user_idx on public.email_outbox (user_id) where user_id is not null;
create index if not exists notifications_event_idx on public.notifications (event_id) where event_id is not null;
