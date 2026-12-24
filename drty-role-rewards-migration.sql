-- DRTY currency label and role-based daily rewards for Dyserrealm Script.
-- Run once in Supabase SQL Editor after cosmetics-setup.sql.
create table if not exists public.realm_role_daily_rewards (
 role text primary key check (role in ('user','creator','admin')),
 daily_reward integer not null default 0 check (daily_reward between 0 and 1000000),
 updated_at timestamptz not null default now()
);
insert into public.realm_role_daily_rewards(role,daily_reward) values ('user',10),('creator',50),('admin',100) on conflict(role) do nothing;
alter table public.realm_role_daily_rewards enable row level security;

create or replace function public.get_realm_role_daily_rewards()
returns table(role text,daily_reward integer) language plpgsql security definer set search_path = '' as $$
declare v_role text := 'user';
begin
 select lower(coalesce(sr.role,'user')) into v_role from public.site_roles sr where sr.user_id=auth.uid();
 v_role := coalesce(v_role,'user');
 if v_role not in ('creator','admin') then raise exception 'not_authorized'; end if;
 return query select r.role,r.daily_reward from public.realm_role_daily_rewards r
 order by case r.role when 'user' then 1 when 'creator' then 2 else 3 end;
end; $$;

create or replace function public.set_realm_role_daily_reward(p_role text,p_reward integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_role text := 'user';
begin
 select lower(coalesce(sr.role,'user')) into v_role from public.site_roles sr where sr.user_id=auth.uid();
 v_role := coalesce(v_role,'user');
 if v_role not in ('creator','admin') then raise exception 'not_authorized'; end if;
 if p_role not in ('user','creator','admin') or p_reward is null or p_reward < 0 or p_reward > 1000000 then raise exception 'invalid_reward'; end if;
 insert into public.realm_role_daily_rewards(role,daily_reward,updated_at) values(p_role,p_reward,now())
 on conflict(role) do update set daily_reward=excluded.daily_reward,updated_at=now();
 return jsonb_build_object('success',true,'role',p_role,'daily_reward',p_reward);
end; $$;

create or replace function public.claim_daily_realm_coins()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v_user uuid := auth.uid();
 v_wallet public.realm_wallets%rowtype;
 v_role text := 'user';
 v_reward integer := 10;
begin
 if v_user is null then raise exception 'not_authenticated'; end if;
 select lower(coalesce(sr.role,'user')) into v_role from public.site_roles sr where sr.user_id=v_user;
 v_role := coalesce(v_role,'user');
 select r.daily_reward into v_reward from public.realm_role_daily_rewards r where r.role=v_role;
 if v_reward is null then v_reward:=10; end if;
 insert into public.realm_wallets(user_id,balance) values(v_user,0) on conflict(user_id) do nothing;
 select * into v_wallet from public.realm_wallets where user_id=v_user for update;
 if v_wallet.last_daily_claim = (now() at time zone 'utc')::date then
  return jsonb_build_object('success',false,'reason','already_claimed','balance',v_wallet.balance);
 end if;
 update public.realm_wallets set balance=balance+v_reward,last_daily_claim=(now() at time zone 'utc')::date,updated_at=now()
 where user_id=v_user returning * into v_wallet;
 return jsonb_build_object('success',true,'reward',v_reward,'balance',v_wallet.balance,'role',v_role);
end; $$;

revoke all on function public.get_realm_role_daily_rewards() from public;
revoke all on function public.set_realm_role_daily_reward(text,integer) from public;
revoke all on function public.claim_daily_realm_coins() from public;
grant execute on function public.get_realm_role_daily_rewards() to authenticated;
grant execute on function public.set_realm_role_daily_reward(text,integer) to authenticated;
grant execute on function public.claim_daily_realm_coins() to authenticated;
