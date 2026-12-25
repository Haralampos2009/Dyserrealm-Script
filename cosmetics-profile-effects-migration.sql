-- Realm Cosmetics: profile effects
-- Run once in Supabase SQL Editor after the existing cosmetics migrations.

alter table public.realm_cosmetics
  drop constraint if exists realm_cosmetics_category_check;
alter table public.realm_cosmetics
  add constraint realm_cosmetics_category_check
  check (category in ('avatar','frame','background','script_card','effect'));

alter table public.realm_cosmetic_loadouts
  add column if not exists effect_cosmetic_id text
  references public.realm_cosmetics(id) on delete set null;

insert into public.realm_cosmetics
  (id,name,category,price,symbol,style_key,description,active)
values
  ('effect-neon-aura','Neon Aura','effect',120,'✦','effect-neon','Green and violet neon glow around your existing profile avatar.',true),
  ('effect-stardust','Stardust','effect',140,'✧','effect-stardust','Tiny star-like glimmers around your existing profile avatar.',true),
  ('effect-electric','Electric Pulse','effect',160,'ϟ','effect-electric','A vivid electric pulse around your existing profile avatar.',true),
  ('effect-flame','Solar Flame','effect',170,'🔥','effect-flame','A warm animated flame-like aura around your existing profile avatar.',true),
  ('effect-frost','Frost Ring','effect',150,'❄','effect-frost','A cool icy halo around your existing profile avatar.',true),
  ('effect-void','Void Rift','effect',180,'◈','effect-void','A deep violet dimensional halo around your existing profile avatar.',true),
  ('effect-hearts','Pixel Hearts','effect',130,'♥','effect-hearts','Small pixel hearts around your existing profile avatar.',true),
  ('effect-matrix','Digital Rain','effect',160,'▦','effect-matrix','A subtle digital green glow around your existing profile avatar.',true),
  ('effect-rainbow','Prism Shift','effect',190,'◇','effect-rainbow','A shifting multicolour aura around your existing profile avatar.',true),
  ('effect-golden','Golden Orbit','effect',200,'✧','effect-golden','A premium golden orbit around your existing profile avatar.',true)
on conflict (id) do update set
  name=excluded.name, category=excluded.category, price=excluded.price,
  symbol=excluded.symbol, style_key=excluded.style_key,
  description=excluded.description, active=true;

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
  if p_category not in ('avatar','frame','background','script_card','effect') then
    raise exception 'invalid_category';
  end if;

  if p_cosmetic_id is not null then
    select c.* into v_item
    from public.realm_cosmetics c
    join public.realm_user_cosmetics u
      on u.cosmetic_id=c.id and u.user_id=v_user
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
  elsif p_category='background' then
    update public.realm_cosmetic_loadouts set background_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  elsif p_category='script_card' then
    update public.realm_cosmetic_loadouts set script_card_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  else
    update public.realm_cosmetic_loadouts set effect_cosmetic_id=p_cosmetic_id,updated_at=now() where user_id=v_user;
  end if;

  return jsonb_build_object('success',true,'category',p_category,'cosmetic_id',p_cosmetic_id);
end;
$$;

revoke all on function public.equip_realm_cosmetic(text,text) from public;
grant execute on function public.equip_realm_cosmetic(text,text) to authenticated;
