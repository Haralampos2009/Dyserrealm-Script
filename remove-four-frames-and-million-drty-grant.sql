-- Dyserrealm Script: remove the four misaligned avatar frames and allow creator/admin grants up to 1,000,000 DRTY.
-- Run this file once in Supabase SQL Editor.

-- Hide the four frames from the store without deleting purchase history or breaking foreign keys.
update public.realm_cosmetics
set active = false
where id in (
  'frame-angel-wings',
  'frame-shadow-ninja',
  'frame-sakura-dragon',
  'frame-cyber-phantom'
);

-- Unequip these frames from profiles so they disappear immediately.
update public.realm_cosmetic_loadouts
set frame_cosmetic_id = null,
    updated_at = now()
where frame_cosmetic_id in (
  'frame-angel-wings',
  'frame-shadow-ninja',
  'frame-sakura-dragon',
  'frame-cyber-phantom'
);

-- Secure one-time DRTY grant. Only creator/admin can use it.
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
  v_matches integer;
  v_target uuid;
  v_display_name text;
  v_balance bigint;
begin
  if v_actor is null then
    raise exception 'not_authenticated';
  end if;

  select lower(coalesce(sr.role, 'user'))
    into v_role
  from public.site_roles sr
  where sr.user_id = v_actor;
  v_role := coalesce(v_role, 'user');

  if v_role not in ('creator', 'admin') then
    raise exception 'not_authorized';
  end if;

  if p_amount is null or p_amount < 1 or p_amount > 1000000 then
    raise exception 'invalid_amount';
  end if;

  if p_player_lookup is null or length(trim(p_player_lookup)) = 0 then
    raise exception 'player_not_found';
  end if;

  select count(*)
    into v_matches
  from public.realm_profiles rp
  where lower(trim(coalesce(rp.display_name, ''))) = lower(trim(p_player_lookup))
     or lower(trim(coalesce(rp.roblox_username, ''))) = lower(trim(p_player_lookup));

  if v_matches = 0 then
    raise exception 'player_not_found';
  elsif v_matches > 1 then
    raise exception 'ambiguous_player';
  end if;

  select rp.user_id, coalesce(rp.display_name, rp.roblox_username, 'Player')
    into v_target, v_display_name
  from public.realm_profiles rp
  where lower(trim(coalesce(rp.display_name, ''))) = lower(trim(p_player_lookup))
     or lower(trim(coalesce(rp.roblox_username, ''))) = lower(trim(p_player_lookup))
  limit 1;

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
