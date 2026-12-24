-- Dyserrealm Script: Realm Cosmetics economy and inventory.
-- Run once in Supabase SQL Editor. Coins are earned through daily activity only.

create table if not exists public.realm_cosmetics (
  id text primary key,
  name text not null,
  category text not null check (category in ('avatar','frame','background')),
  price integer not null default 0 check (price >= 0),
  symbol text not null default '✦',
  style_key text not null,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.realm_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  last_daily_claim date,
  updated_at timestamptz not null default now()
);

create table if not exists public.realm_user_cosmetics (
  user_id uuid not null references auth.users(id) on delete cascade,
  cosmetic_id text not null references public.realm_cosmetics(id) on delete cascade,
  purchased_at timestamptz not null default now(),
  primary key (user_id, cosmetic_id)
);

create table if not exists public.realm_cosmetic_loadouts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  avatar_cosmetic_id text references public.realm_cosmetics(id) on delete set null,
  frame_cosmetic_id text references public.realm_cosmetics(id) on delete set null,
  background_cosmetic_id text references public.realm_cosmetics(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.realm_cosmetics enable row level security;
alter table public.realm_wallets enable row level security;
alter table public.realm_user_cosmetics enable row level security;
alter table public.realm_cosmetic_loadouts enable row level security;

drop policy if exists "Anyone can view active realm cosmetics" on public.realm_cosmetics;
create policy "Anyone can view active realm cosmetics" on public.realm_cosmetics for select using (active = true);
drop policy if exists "Users can view own realm wallet" on public.realm_wallets;
create policy "Users can view own realm wallet" on public.realm_wallets for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can view own cosmetic inventory" on public.realm_user_cosmetics;
create policy "Users can view own cosmetic inventory" on public.realm_user_cosmetics for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Anyone can view cosmetic loadouts" on public.realm_cosmetic_loadouts;
create policy "Anyone can view cosmetic loadouts" on public.realm_cosmetic_loadouts for select using (true);

grant select on public.realm_cosmetics to anon, authenticated;
grant select on public.realm_wallets, public.realm_user_cosmetics to authenticated;
grant select on public.realm_cosmetic_loadouts to anon, authenticated;

insert into public.realm_cosmetics (id,name,category,price,symbol,style_key,description) values
('avatar-neon','Neon Drifter','avatar',60,'🌌','avatar-neon','A glowing traveller from the digital realm.'),
('avatar-ghost','Phantom','avatar',50,'👻','avatar-ghost','A quiet visitor from the void.'),
('avatar-dragon','Cyber Dragon','avatar',85,'🐉','avatar-dragon','A legendary guardian of the network.'),
('avatar-star','Starborn','avatar',40,'⭐','avatar-star','A bright little star for your profile.'),
('frame-lime','Pulse Frame','frame',35,'','frame-lime','A sharp neon-green profile frame.'),
('frame-violet','Void Frame','frame',45,'','frame-violet','A purple glow from the deep realm.'),
('frame-gold','Solar Frame','frame',65,'','frame-gold','A warm golden profile border.'),
('background-nebula','Nebula','background',70,'','background-nebula','A deep-space profile backdrop.'),
('background-matrix','Digital Rain','background',60,'','background-matrix','A green digital atmosphere.'),
('background-dusk','Purple Dusk','background',45,'','background-dusk','A calm violet gradient.')
on conflict (id) do update set
  name=excluded.name, category=excluded.category, price=excluded.price,
  symbol=excluded.symbol, style_key=excluded.style_key, description=excluded.description, active=true;

create or replace function public.claim_daily_realm_coins()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_wallet public.realm_wallets%rowtype;
  v_reward integer := 25;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  insert into public.realm_wallets(user_id,balance)
  values(v_user,0)
  on conflict(user_id) do nothing;

  select * into v_wallet
  from public.realm_wallets
  where user_id=v_user
  for update;

  if v_wallet.last_daily_claim = (now() at time zone 'utc')::date then
    return jsonb_build_object('success',false,'reason','already_claimed','balance',v_wallet.balance);
  end if;

  update public.realm_wallets
  set balance=balance+v_reward,
      last_daily_claim=(now() at time zone 'utc')::date,
      updated_at=now()
  where user_id=v_user
  returning * into v_wallet;

  return jsonb_build_object('success',true,'reward',v_reward,'balance',v_wallet.balance);
end;
$$;

create or replace function public.buy_realm_cosmetic(p_cosmetic_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_item public.realm_cosmetics%rowtype;
  v_balance bigint;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));

  select * into v_item
  from public.realm_cosmetics
  where id=p_cosmetic_id and active=true;

  if not found then raise exception 'cosmetic_not_found'; end if;

  if exists(select 1 from public.realm_user_cosmetics where user_id=v_user and cosmetic_id=p_cosmetic_id) then
    return jsonb_build_object('success',true,'already_owned',true);
  end if;

  insert into public.realm_wallets(user_id,balance)
  values(v_user,0)
  on conflict(user_id) do nothing;

  update public.realm_wallets
  set balance=balance-v_item.price, updated_at=now()
  where user_id=v_user and balance>=v_item.price
  returning balance into v_balance;

  if not found then raise exception 'not_enough_coins'; end if;

  insert into public.realm_user_cosmetics(user_id,cosmetic_id)
  values(v_user,p_cosmetic_id)
  on conflict do nothing;

  return jsonb_build_object('success',true,'balance',v_balance,'cosmetic_id',p_cosmetic_id);
end;
$$;

create or replace function public.equip_realm_cosmetic(p_category text,p_cosmetic_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_item public.realm_cosmetics%rowtype;
begin
  if v_user is null then raise exception 'not_authenticated'; end if;
  if p_category not in ('avatar','frame','background') then raise exception 'invalid_category'; end if;

  if p_cosmetic_id is not null then
    select c.* into v_item
    from public.realm_cosmetics c
    join public.realm_user_cosmetics u on u.cosmetic_id=c.id and u.user_id=v_user
    where c.id=p_cosmetic_id and c.category=p_category and c.active=true;
    if not found then raise exception 'cosmetic_not_owned'; end if;
  end if;

  insert into public.realm_cosmetic_loadouts(user_id)
  values(v_user)
  on conflict(user_id) do nothing;

  if p_category='avatar' then
    update public.realm_cosmetic_loadouts set avatar_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  elsif p_category='frame' then
    update public.realm_cosmetic_loadouts set frame_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  else
    update public.realm_cosmetic_loadouts set background_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  end if;

  return jsonb_build_object('success',true,'category',p_category,'cosmetic_id',p_cosmetic_id);
end;
$$;

revoke all on function public.claim_daily_realm_coins() from public;
revoke all on function public.buy_realm_cosmetic(text) from public;
revoke all on function public.equip_realm_cosmetic(text,text) from public;
grant execute on function public.claim_daily_realm_coins() to authenticated;
grant execute on function public.buy_realm_cosmetic(text) to authenticated;
grant execute on function public.equip_realm_cosmetic(text,text) to authenticated;

-- Award 10 Realm Coins when a member publishes a new community post.
create table if not exists public.realm_coin_events (
  id bigint generated by default as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  reference_id bigint not null,
  coins integer not null check (coins > 0),
  created_at timestamptz not null default now(),
  unique(user_id,event_type,reference_id)
);
alter table public.realm_coin_events enable row level security;
drop policy if exists "Users can view own realm coin events" on public.realm_coin_events;
create policy "Users can view own realm coin events" on public.realm_coin_events for select to authenticated using (auth.uid() = user_id);
grant select on public.realm_coin_events to authenticated;

create or replace function public.reward_realm_post_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.realm_wallets(user_id,balance)
  values(new.author_id,0)
  on conflict(user_id) do nothing;

  insert into public.realm_coin_events(user_id,event_type,reference_id,coins)
  values(new.author_id,'post_created',new.id,10)
  on conflict(user_id,event_type,reference_id) do nothing;

  if found then
    update public.realm_wallets
    set balance=balance+10,updated_at=now()
    where user_id=new.author_id;
  end if;
  return new;
end;
$$;

drop trigger if exists reward_realm_coins_after_post on public.posts;
create trigger reward_realm_coins_after_post
after insert on public.posts
for each row execute function public.reward_realm_post_created();

revoke all on function public.reward_realm_post_created() from public;
