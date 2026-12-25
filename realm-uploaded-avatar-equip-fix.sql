-- Fix uploaded avatar ownership for Realm Cosmetics.
-- The uploaded avatar is stored in realm_profiles.avatar_url, not purchased with DRTY.
-- This migration registers the special cosmetic and grants it only to the signed-in
-- user who has an uploaded avatar URL on their own realm_profiles row.

insert into public.realm_cosmetics
  (id, name, category, price, symbol, style_key, description, active)
values
  ('avatar-uploaded', 'My Uploaded Avatar', 'avatar', 0, '', 'avatar-uploaded',
   'Your personal uploaded profile photo.', true)
on conflict (id) do update
set name = excluded.name,
    category = excluded.category,
    price = 0,
    symbol = '',
    style_key = excluded.style_key,
    description = excluded.description,
    active = true;

create or replace function public.equip_realm_cosmetic(
  p_category text,
  p_cosmetic_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_item public.realm_cosmetics%rowtype;
  v_avatar_url text;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_category not in ('avatar', 'frame', 'background') then
    raise exception 'invalid_category';
  end if;

  if p_cosmetic_id is not null then
    if p_category = 'avatar' and p_cosmetic_id = 'avatar-uploaded' then
      select rp.avatar_url
        into v_avatar_url
      from public.realm_profiles rp
      where rp.user_id = v_user;

      if coalesce(v_avatar_url, '') = '' then
        raise exception 'uploaded_avatar_not_found';
      end if;

      insert into public.realm_user_cosmetics (user_id, cosmetic_id)
      values (v_user, 'avatar-uploaded')
      on conflict (user_id, cosmetic_id) do nothing;
    end if;

    select c.*
      into v_item
    from public.realm_cosmetics c
    join public.realm_user_cosmetics u
      on u.cosmetic_id = c.id
     and u.user_id = v_user
    where c.id = p_cosmetic_id
      and c.category = p_category
      and c.active = true;

    if not found then
      raise exception 'cosmetic_not_owned';
    end if;
  end if;

  insert into public.realm_cosmetic_loadouts (user_id)
  values (v_user)
  on conflict (user_id) do nothing;

  if p_category = 'avatar' then
    update public.realm_cosmetic_loadouts
       set avatar_cosmetic_id = p_cosmetic_id,
           updated_at = now()
     where user_id = v_user;
  elsif p_category = 'frame' then
    update public.realm_cosmetic_loadouts
       set frame_cosmetic_id = p_cosmetic_id,
           updated_at = now()
     where user_id = v_user;
  else
    update public.realm_cosmetic_loadouts
       set background_cosmetic_id = p_cosmetic_id,
           updated_at = now()
     where user_id = v_user;
  end if;

  return jsonb_build_object(
    'success', true,
    'category', p_category,
    'cosmetic_id', p_cosmetic_id
  );
end;
$$;

revoke all on function public.equip_realm_cosmetic(text, text) from public;
grant execute on function public.equip_realm_cosmetic(text, text) to authenticated;
