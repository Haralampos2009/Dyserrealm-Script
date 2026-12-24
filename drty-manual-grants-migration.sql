-- One-time DRTY transfers by Creator/Admin. Maximum 500 DRTY per transfer.
-- Run after cosmetics-setup.sql and drty-role-rewards-migration.sql.
create table if not exists public.realm_coin_admin_grants (
 id bigint generated always as identity primary key,
 granted_by uuid not null references auth.users(id),
 granted_to uuid not null references auth.users(id),
 amount integer not null check (amount between 1 and 500),
 created_at timestamptz not null default now()
);
alter table public.realm_coin_admin_grants enable row level security;

create or replace function public.grant_realm_coins_to_player(p_player_lookup text,p_amount integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v_actor uuid := auth.uid();
 v_role text := 'user';
 v_target uuid;
 v_display_name text;
 v_matches integer;
 v_balance bigint;
begin
 if v_actor is null then raise exception 'not_authenticated'; end if;
 select lower(coalesce(sr.role,'user')) into v_role from public.site_roles sr where sr.user_id=v_actor;
 v_role := coalesce(v_role,'user');
 if v_role not in ('creator','admin') then raise exception 'not_authorized'; end if;
 if p_amount is null or p_amount < 1 or p_amount > 500 then raise exception 'invalid_amount'; end if;
 if p_player_lookup is null or length(trim(p_player_lookup)) < 2 or length(trim(p_player_lookup)) > 64 then raise exception 'player_not_found'; end if;
 select count(*) into v_matches from public.realm_profiles rp
 where lower(rp.display_name)=lower(trim(p_player_lookup))
    or lower(coalesce(rp.roblox_username,''))=lower(trim(p_player_lookup));
 if v_matches=0 then raise exception 'player_not_found'; end if;
 if v_matches>1 then raise exception 'ambiguous_player'; end if;
 select rp.user_id,rp.display_name into v_target,v_display_name from public.realm_profiles rp
 where lower(rp.display_name)=lower(trim(p_player_lookup))
    or lower(coalesce(rp.roblox_username,''))=lower(trim(p_player_lookup))
 limit 1;
 insert into public.realm_wallets(user_id,balance) values(v_target,0) on conflict(user_id) do nothing;
 update public.realm_wallets set balance=balance+p_amount,updated_at=now()
 where user_id=v_target returning balance into v_balance;
 insert into public.realm_coin_admin_grants(granted_by,granted_to,amount) values(v_actor,v_target,p_amount);
 return jsonb_build_object('success',true,'display_name',coalesce(v_display_name,'Realm member'),'amount',p_amount,'balance',v_balance);
end; $$;
revoke all on function public.grant_realm_coins_to_player(text,integer) from public;
grant execute on function public.grant_realm_coins_to_player(text,integer) to authenticated;
