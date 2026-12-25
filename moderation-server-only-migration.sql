-- Server-only moderation operations.
-- The Edge Function verifies the user's session and passes that verified user ID.
-- These SECURITY DEFINER functions re-check the caller's role before every action.

create or replace function public.server_list_site_bans(p_caller_id uuid)
returns table (user_id uuid, email text, ban_until timestamptz, reason text)
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.site_roles sr where sr.user_id = p_caller_id and sr.role in ('creator','admin')) then
    raise exception 'Creator or admin role required';
  end if;
  return query
    select b.user_id, au.email::text, b.ban_until, b.reason
    from public.site_bans b join auth.users au on au.id = b.user_id
    where b.ban_until is null or b.ban_until > now()
    order by b.created_at desc;
end;
$$;

create or replace function public.server_list_site_warnings(p_caller_id uuid)
returns table (user_id uuid, email text, warning_count integer, ban_level integer, next_ban_label text, latest_reason text)
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.site_roles sr where sr.user_id = p_caller_id and sr.role in ('creator','admin')) then
    raise exception 'Creator or admin role required';
  end if;
  return query
    select st.user_id, au.email::text, st.warning_count, st.ban_level,
      case when st.ban_level = 0 then '1 DAY'
           when st.ban_level = 1 then '7 DAYS'
           when st.ban_level = 2 then '30 DAYS'
           else 'PERMANENT' end,
      (select w.reason from public.site_warnings w where w.user_id = st.user_id order by w.created_at desc limit 1)
    from public.site_moderation_state st
    join auth.users au on au.id = st.user_id
    order by st.updated_at desc;
end;
$$;

create or replace function public.server_set_site_ban(
  p_caller_id uuid, p_target_email text, p_duration_minutes integer, p_ban_reason text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  caller_role text;
  target_id uuid;
  target_role text;
  until_time timestamptz;
begin
  select sr.role into caller_role from public.site_roles sr where sr.user_id = p_caller_id;
  if caller_role not in ('creator','admin') then raise exception 'Creator or admin role required'; end if;
  select au.id into target_id from auth.users au where lower(au.email) = lower(trim(p_target_email)) limit 1;
  if target_id is null then raise exception 'No registered account found with that email'; end if;
  if target_id = p_caller_id then raise exception 'You cannot ban your own account'; end if;
  select sr.role into target_role from public.site_roles sr where sr.user_id = target_id;
  if caller_role = 'admin' and target_role in ('creator','admin') then raise exception 'Admins cannot ban creators or admins'; end if;
  if p_duration_minutes = 0 then
    delete from public.site_bans where user_id = target_id;
    return;
  end if;
  if p_duration_minutes is not null and p_duration_minutes not in (60,1440,10080,43200) then raise exception 'Invalid ban duration'; end if;
  if p_duration_minutes is null then until_time := null; else until_time := now() + make_interval(mins => p_duration_minutes); end if;
  insert into public.site_bans(user_id,ban_until,reason,created_by)
  values(target_id,until_time,left(coalesce(p_ban_reason,''),300),p_caller_id)
  on conflict(user_id) do update set ban_until=excluded.ban_until,reason=excluded.reason,created_by=excluded.created_by,created_at=now();
end;
$$;

create or replace function public.server_issue_site_warning(p_caller_id uuid, p_target_email text, p_warning_reason text)
returns table (warning_count integer, ban_level integer, auto_banned boolean, ban_until timestamptz)
language plpgsql security definer set search_path = ''
as $$
declare
  caller_role text;
  target_id uuid;
  target_role text;
  current_count integer;
  current_level integer;
  new_until timestamptz;
  new_reason text;
begin
  select sr.role into caller_role from public.site_roles sr where sr.user_id = p_caller_id;
  if caller_role not in ('creator','admin') then raise exception 'Creator or admin role required'; end if;
  select au.id into target_id from auth.users au where lower(au.email) = lower(trim(p_target_email)) limit 1;
  if target_id is null then raise exception 'No registered account found with that email'; end if;
  if target_id = p_caller_id then raise exception 'You cannot warn your own account'; end if;
  select sr.role into target_role from public.site_roles sr where sr.user_id = target_id;
  if caller_role = 'admin' and target_role in ('creator','admin') then raise exception 'Admins cannot warn creators or admins'; end if;
  new_reason := left(trim(coalesce(p_warning_reason,'')),300);
  if new_reason = '' then raise exception 'A warning reason is required'; end if;

  insert into public.site_moderation_state(user_id) values(target_id) on conflict(user_id) do nothing;
  select st.warning_count, st.ban_level into current_count, current_level
    from public.site_moderation_state st where st.user_id = target_id for update;
  insert into public.site_warnings(user_id,reason,issued_by) values(target_id,new_reason,p_caller_id);

  current_count := current_count + 1;
  if current_count < 3 then
    update public.site_moderation_state set warning_count=current_count, updated_at=now() where user_id=target_id;
    return query select current_count, current_level, false, null::timestamptz;
    return;
  end if;

  if current_level = 0 then new_until := now() + interval '1 day';
  elsif current_level = 1 then new_until := now() + interval '7 days';
  elsif current_level = 2 then new_until := now() + interval '30 days';
  else new_until := null;
  end if;

  insert into public.site_bans(user_id,ban_until,reason,created_by)
  values(target_id,new_until,'Automatic ban after 3 warnings: ' || new_reason,p_caller_id)
  on conflict(user_id) do update set ban_until=excluded.ban_until,reason=excluded.reason,created_by=excluded.created_by,created_at=now();

  update public.site_moderation_state
    set warning_count=0, ban_level=current_level+1, updated_at=now()
    where user_id=target_id;
  return query select 0, current_level+1, true, new_until;
end;
$$;

-- Only the service-role Edge Function may execute the new moderation procedures.
revoke all on function public.server_list_site_bans(uuid) from public, anon, authenticated;
revoke all on function public.server_list_site_warnings(uuid) from public, anon, authenticated;
revoke all on function public.server_set_site_ban(uuid,text,integer,text) from public, anon, authenticated;
revoke all on function public.server_issue_site_warning(uuid,text,text) from public, anon, authenticated;
grant execute on function public.server_list_site_bans(uuid) to service_role;
grant execute on function public.server_list_site_warnings(uuid) to service_role;
grant execute on function public.server_set_site_ban(uuid,text,integer,text) to service_role;
grant execute on function public.server_issue_site_warning(uuid,text,text) to service_role;

-- Remove browser access to the old authenticated moderation RPCs.
revoke all on function public.creator_list_site_bans() from public, anon, authenticated;
revoke all on function public.creator_set_site_ban(text,integer,text) from public, anon, authenticated;
revoke all on function public.creator_list_site_warnings() from public, anon, authenticated;
revoke all on function public.creator_issue_site_warning(text,text) from public, anon, authenticated;
notify pgrst, 'reload schema';
