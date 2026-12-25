-- Dyserrealm Script: move unique script-copy counting behind the manage-script-copy Edge Function.
-- The Edge Function validates the session, then calls the service-role-only RPC below.

create or replace function public.record_script_copy_server(
  p_script_id bigint,
  p_user_id uuid
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count bigint;
  v_inserted integer;
begin
  if p_user_id is null then
    raise exception 'invalid_user';
  end if;

  if not exists (
    select 1 from public.scripts where id = p_script_id
  ) then
    raise exception 'script_not_found';
  end if;

  insert into public.script_copies (script_id, user_id)
  values (p_script_id, p_user_id)
  on conflict (script_id, user_id) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    update public.scripts
      set copy_count = copy_count + 1
      where id = p_script_id
      returning copy_count into v_count;
  else
    select copy_count into v_count
      from public.scripts
      where id = p_script_id;
  end if;

  return v_count;
end;
$$;

revoke all on function public.record_script_copy_server(bigint, uuid) from public, anon, authenticated;
grant execute on function public.record_script_copy_server(bigint, uuid) to service_role;

-- The browser must use the Edge Function instead of calling the old RPC directly.
revoke all on function public.record_script_copy(bigint) from public, anon, authenticated;

notify pgrst, 'reload schema';
