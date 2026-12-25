-- Dyserrealm Script: 12 free illustrated profile avatars.
-- Safe to run repeatedly. Does not remove or alter any paid avatar or frame.
insert into public.realm_cosmetics
  (id,name,category,price,symbol,style_key,description,image_url,rarity,active)
values
  ('free-avatar-001', 'Nova', 'avatar', 0, '', 'free-avatar-001', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmNovaFree001&backgroundColor=171329,47315f,8d5ca6', 'common', true),
  ('free-avatar-002', 'Kitsune', 'avatar', 0, '', 'free-avatar-002', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmKitsuneFree002&backgroundColor=ffd5dc,ffdfbf,e6d7ff', 'common', true),
  ('free-avatar-003', 'Moonlight', 'avatar', 0, '', 'free-avatar-003', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmMoonlightFree003&backgroundColor=b6e3f4,c0aede,d1d4f9', 'common', true),
  ('free-avatar-004', 'Raven', 'avatar', 0, '', 'free-avatar-004', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmRavenFree004&backgroundColor=18182f,5b2a86,256d85', 'common', true),
  ('free-avatar-005', 'Sakura', 'avatar', 0, '', 'free-avatar-005', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmSakuraFree005&backgroundColor=ffc6ff,ffadad,caffbf', 'common', true),
  ('free-avatar-006', 'Frost', 'avatar', 0, '', 'free-avatar-006', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmFrostFree006&backgroundColor=a0c4ff,bdb2ff,ffc6ff', 'common', true),
  ('free-avatar-007', 'Ember', 'avatar', 0, '', 'free-avatar-007', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmEmberFree007&backgroundColor=ffadad,ffd6a5,fdffb6', 'common', true),
  ('free-avatar-008', 'Miko', 'avatar', 0, '', 'free-avatar-008', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmMikoFree008&backgroundColor=c0e7f5,d1d4f9,e6e6fa', 'common', true),
  ('free-avatar-009', 'Starlight', 'avatar', 0, '', 'free-avatar-009', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmStarlightFree009&backgroundColor=caffbf,9bf6ff,bdb2ff', 'common', true),
  ('free-avatar-010', 'Shadow', 'avatar', 0, '', 'free-avatar-010', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmShadowFree010&backgroundColor=03045e,0077b6,90e0ef', 'common', true),
  ('free-avatar-011', 'Aurora', 'avatar', 0, '', 'free-avatar-011', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmAuroraFree011&backgroundColor=8bd3e6,9fa8da,e0c3fc', 'common', true),
  ('free-avatar-012', 'Pixel', 'avatar', 0, '', 'free-avatar-012', 'Free character portrait for every Realm member.', 'https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmPixelFree012&backgroundColor=240046,5a189a,c77dff', 'common', true)
on conflict (id) do update set
  name=excluded.name,
  category='avatar',
  price=0,
  symbol=excluded.symbol,
  style_key=excluded.style_key,
  description=excluded.description,
  image_url=excluded.image_url,
  rarity='common',
  active=true;
