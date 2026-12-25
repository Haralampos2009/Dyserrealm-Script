-- Dyserrealm Script: unique script-copy counter
-- Run once in Supabase Dashboard > SQL Editor.

alter table public.scripts
  add column if not exists copy_count bigint not null default 0;

create table if not exists public.script_copies (
  script_id bigint not null references public.scripts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (script_id, user_id)
);

alter table public.script_copies enable row level security;

-- No direct table access is needed. The SECURITY DEFINER function below
-- records one copy per signed-in website account and returns the total.
revoke all on table public.script_copies from anon, authenticated;

create or replace function public.record_script_copy(p_script_id bigint)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_count bigint;
begin
  if v_user_id is null then
    raise exception 'authentication_required';
  end if;

  insert into public.script_copies (script_id, user_id)
  values (p_script_id, v_user_id)
  on conflict (script_id, user_id) do nothing;

  if found then
    update public.scripts
      set copy_count = copy_count + 1
      where id = p_script_id
      returning copy_count into v_count;

    if not found then
      raise exception 'script_not_found';
    end if;
  else
    select copy_count into v_count
      from public.scripts
      where id = p_script_id;

    if not found then
      raise exception 'script_not_found';
    end if;
  end if;

  return v_count;
end;
$$;

revoke all on function public.record_script_copy(bigint) from public, anon;
grant execute on function public.record_script_copy(bigint) to authenticated;
