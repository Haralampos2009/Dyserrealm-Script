-- Fix DRTY manual grants: resolve exact Roblox username first, then display name.
-- Keeps the 1,000,000 DRTY per-transfer limit.
-- Run this file in Supabase SQL Editor.

create or replace function public.grant_realm_coins_to_player(
  p_player_lookup text,
  p_amount integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_role text := 'user';
  v_target uuid;
  v_display_name text;
  v_matches integer := 0;
  v_balance bigint;
  v_lookup text := lower(trim(coalesce(p_player_lookup, '')));
begin
  if v_actor is null then
    raise exception 'not_authenticated';
  end if;

  select lower(coalesce(sr.role, 'user'))
    into v_role
  from public.site_roles sr
  where sr.user_id = v_actor
  limit 1;

  v_role := coalesce(v_role, 'user');
  if v_role not in ('creator', 'admin') then
    raise exception 'not_authorized';
  end if;

  if p_amount is null or p_amount < 1 or p_amount > 1000000 then
    raise exception 'invalid_amount';
  end if;

  if v_lookup = '' or length(v_lookup) > 64 then
    raise exception 'player_not_found';
  end if;

  -- First resolve by exact Roblox username. This avoids a false ambiguity
  -- when one player's display name happens to equal another field on a profile.
  select count(distinct rp.user_id)
    into v_matches
  from public.realm_profiles rp
  where lower(trim(coalesce(rp.roblox_username, ''))) = v_lookup;

  if v_matches > 1 then
    raise exception 'ambiguous_player';
  elsif v_matches = 1 then
    select rp.user_id, coalesce(nullif(trim(rp.display_name), ''), rp.roblox_username, 'Player')
      into v_target, v_display_name
    from public.realm_profiles rp
    where lower(trim(coalesce(rp.roblox_username, ''))) = v_lookup
    limit 1;
  else
    -- If no exact Roblox username matched, try exact display name.
    select count(distinct rp.user_id)
      into v_matches
    from public.realm_profiles rp
    where lower(trim(coalesce(rp.display_name, ''))) = v_lookup;

    if v_matches = 0 then
      raise exception 'player_not_found';
    elsif v_matches > 1 then
      raise exception 'ambiguous_player';
    end if;

    select rp.user_id, coalesce(nullif(trim(rp.display_name), ''), rp.roblox_username, 'Player')
      into v_target, v_display_name
    from public.realm_profiles rp
    where lower(trim(coalesce(rp.display_name, ''))) = v_lookup
    limit 1;
  end if;

  if v_target is null then
    raise exception 'player_not_found';
  end if;

  insert into public.realm_wallets(user_id, balance)
  values (v_target, 0)
  on conflict (user_id) do nothing;

  update public.realm_wallets
  set balance = balance + p_amount,
      updated_at = now()
  where user_id = v_target
  returning balance into v_balance;

  return jsonb_build_object(
    'success', true,
    'display_name', v_display_name,
    'user_id', v_target,
    'amount', p_amount,
    'balance', v_balance
  );
end;
$$;

revoke all on function public.grant_realm_coins_to_player(text, integer) from public;
grant execute on function public.grant_realm_coins_to_player(text, integer) to authenticated;
