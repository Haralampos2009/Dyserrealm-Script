-- Dyserrealm illustrated profile-card backgrounds
-- Run once in Supabase SQL Editor. Artwork is served from this repository's public assets.

alter table public.realm_cosmetics
  add column if not exists image_url text;

insert into public.realm_cosmetics
  (id,name,category,price,symbol,style_key,description,image_url,active)
values
  ('background-moonlit-sakura','Moonlit Sakura Shrine','background',140,'','background-moonlit-sakura','A moonlit Japanese shrine surrounded by glowing sakura petals.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/moonlit-sakura-shrine.webp',true),
  ('background-crimson-eclipse','Crimson Eclipse Pagoda','background',150,'','background-crimson-eclipse','A dramatic red moon above a traditional pagoda.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/crimson-eclipse-pagoda.webp',true),
  ('background-neon-tokyo','Neon Tokyo Crown','background',160,'','background-neon-tokyo','A vivid futuristic Tokyo skyline in neon light.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/neon-tokyo-crown.webp',true),
  ('background-cosmic-vortex','Cosmic Vortex','background',170,'','background-cosmic-vortex','A swirling galaxy with luminous cosmic clouds.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/cosmic-vortex.webp',true),
  ('background-shadow-chain','Shadow Chain Eye','background',180,'','background-shadow-chain','A mysterious violet eye surrounded by dark chains.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/shadow-chain-eye.webp',true),
  ('background-voxel-sunset','Voxel Sunset','background',120,'','background-voxel-sunset','A block-built world beneath a warm pixel sunset.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/voxel-sunset.webp',true),
  ('background-ice-dragon','Ice Dragon','background',180,'','background-ice-dragon','A legendary ice dragon in a frozen fantasy realm.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/ice-dragon.webp',true),
  ('background-kawaii-cat','Kawaii Neon Cat','background',130,'','background-kawaii-cat','A playful neon cat in a dreamy pink world.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/kawaii-neon-cat.webp',true),
  ('background-void-portal','Void Portal','background',160,'','background-void-portal','A mysterious portal glowing in the digital void.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/void-portal.webp',true),
  ('background-moonfall-waterfall','Moonfall Waterfall','background',150,'','background-moonfall-waterfall','A moonlit temple and cascading fantasy waterfall.','https://raw.githubusercontent.com/Haralampos2009/Dyserrealm-Script/main/assets/avatar-frames/moonfall-waterfall.webp',true)
on conflict (id) do update set
  name=excluded.name,
  category=excluded.category,
  price=excluded.price,
  symbol=excluded.symbol,
  style_key=excluded.style_key,
  description=excluded.description,
  image_url=excluded.image_url,
  active=true;

grant select on public.realm_cosmetics to anon, authenticated;
