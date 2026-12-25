-- Dyserrealm Script: append-only avatar frame catalog entries.
-- Uses the original image files from assets/avatar-frames/ without redrawing them.
-- Existing catalog rows are never updated or deleted by this script.
INSERT INTO public.realm_cosmetics
  (id, name, category, price, symbol, style_key, description, image_url, rarity, active)
VALUES
  ('anime-frame-006-ice-crystal', 'Ice Crystal', 'frame', 900, '❄️', 'frame-anime-ice',
   'Anime frame with snowflakes, ice shards and a cyan glow. Tags: anime, ice, frost, cyan.',
   'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/006-ice-crystal.png', 'epic', true),
  ('anime-frame-007-school-vibe', 'School Vibe', 'frame', 700, '🎀', 'frame-anime-school',
   'Cozy Japanese school-inspired frame with plaid details, bows and badges. Tags: anime, school, uniform, cozy.',
   'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/007-school-vibe.png', 'rare', true),
  ('anime-frame-008-moonlight', 'Moonlight', 'frame', 900, '🌙', 'frame-anime-moon',
   'Silver-purple frame with a crescent moon, stardust and magical details. Tags: anime, moon, magic, silver.',
   'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/008-moonlight.png', 'epic', true),
  ('anime-frame-009-dark-demon', 'Dark Demon', 'frame', 1200, '👹', 'frame-anime-demon',
   'Dark anime frame with purple shadows, lightning and mystical symbols. Tags: anime, dark, demon, purple.',
   'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/009-dark-demon.png', 'legendary', true),
  ('anime-frame-010-summer-festival', 'Summer Festival', 'frame', 900, '🏮', 'frame-anime-matsuri',
   'Bright festival frame with lanterns, kitsune-inspired details and fireworks. Tags: anime, matsuri, summer, lanterns.',
   'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/010-summer-festival.png', 'epic', true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url;
