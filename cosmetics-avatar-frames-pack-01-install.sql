-- Dyserrealm Script: install the first approved frame batch.
-- The two existing original frames (001 and 002) are deliberately untouched.
-- Run this once in Supabase SQL Editor after the SVG files are present in GitHub Pages.

update public.realm_cosmetics as c
set
  name = v.name,
  description = v.description,
  image_url = v.image_url,
  style_key = v.style_key,
  active = true
from (values
  ('anime-frame-003', 'Cyber Phantom', 'Neon cyber phantom avatar frame.', 'frame-cyber-phantom', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/03-cyber-phantom.svg'),
  ('anime-frame-004', 'Kawaii Kitty', 'Cute kawaii cat avatar frame.', 'frame-kawaii-kitty', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/04-kawaii-kitty.svg'),
  ('anime-frame-005', 'Block World', 'Voxel and block-building game avatar frame.', 'frame-block-world', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/05-block-world.svg'),
  ('anime-frame-006', 'Roblox Legend', 'Bold gaming-inspired avatar frame.', 'frame-roblox-legend', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/06-roblox-legend.svg'),
  ('anime-frame-007', 'Angel Wings', 'Luminous angel wings avatar frame.', 'frame-angel-wings', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/07-angel-wings.svg'),
  ('anime-frame-008', 'Ice & Fire', 'Dual ice and flame avatar frame.', 'frame-ice-fire', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/08-ice-fire.svg'),
  ('anime-frame-009', 'Shadow Ninja', 'Shadow ninja avatar frame.', 'frame-shadow-ninja', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/09-shadow-ninja.svg'),
  ('anime-frame-010', 'Neon Gamer', 'Neon game controller avatar frame.', 'frame-neon-gamer', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/10-neon-gamer.svg')
) as v(id, name, description, style_key, image_url)
where c.id = v.id
  and c.category = 'frame';

-- Verify that all eight new designs were matched.
select id, name, image_url
from public.realm_cosmetics
where id between 'anime-frame-003' and 'anime-frame-010'
order by id;
