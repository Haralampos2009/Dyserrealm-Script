-- Anime-style avatar collection for Realm Cosmetics.
-- Run once in Supabase SQL Editor. Safe to run again.

alter table public.realm_cosmetics
  add column if not exists image_url text,
  add column if not exists rarity text not null default 'common';

alter table public.realm_cosmetics
  drop constraint if exists realm_cosmetics_rarity_check;

alter table public.realm_cosmetics
  add constraint realm_cosmetics_rarity_check
  check (rarity in ('common','rare','epic','legendary'));

insert into public.realm_cosmetics
  (id,name,category,price,symbol,style_key,description,image_url,rarity,active)
values
  ('anime-avatar-akari','Akari · Star Light','avatar',120,'','avatar-akari','An original anime-inspired portrait with a bright, energetic look.','https://api.dicebear.com/9.x/lorelei/svg?seed=AkariStarLight&backgroundColor=b6e3f4,c0aede,d1d4f9','rare',true),
  ('anime-avatar-ren','Ren · Night Runner','avatar',160,'','avatar-ren','A quiet night-city wanderer in an original anime-inspired style.','https://api.dicebear.com/9.x/lorelei/svg?seed=RenNightRunner&backgroundColor=1b1b3a,3b2f63,5b4b8a','rare',true),
  ('anime-avatar-yuki','Yuki · Snow Fox','avatar',220,'','avatar-yuki','A cool winter-themed original character portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=YukiSnowFox&backgroundColor=c0e7f5,d1d4f9,e6e6fa','epic',true),
  ('anime-avatar-hana','Hana · Sakura Dream','avatar',220,'','avatar-hana','A soft sakura-themed original character portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=HanaSakuraDream&backgroundColor=ffd5dc,ffdfbf,e6d7ff','epic',true),
  ('anime-avatar-kaito','Kaito · Neon Blade','avatar',280,'','avatar-kaito','A bold neon-inspired original anime portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=KaitoNeonBlade&backgroundColor=18182f,5b2a86,256d85','epic',true),
  ('anime-avatar-mika','Mika · Moon Festival','avatar',300,'','avatar-mika','A moonlit festival-themed original character portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=MikaMoonFestival&backgroundColor=26234a,76528b,e6b8c8','legendary',true),
  ('anime-avatar-sora','Sora · Sky Guardian','avatar',350,'','avatar-sora','A legendary sky-themed original character portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=SoraSkyGuardian&backgroundColor=8bd3e6,9fa8da,e0c3fc','legendary',true),
  ('anime-avatar-itsuki','Itsuki · Void Prince','avatar',400,'','avatar-itsuki','A rare-looking void-themed original character portrait.','https://api.dicebear.com/9.x/lorelei/svg?seed=ItsukiVoidPrince&backgroundColor=171329,47315f,8d5ca6','legendary',true)
on conflict (id) do update set
  name=excluded.name,
  category=excluded.category,
  price=excluded.price,
  symbol=excluded.symbol,
  style_key=excluded.style_key,
  description=excluded.description,
  image_url=excluded.image_url,
  rarity=excluded.rarity,
  active=true;
