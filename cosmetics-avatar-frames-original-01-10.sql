-- Dyserrealm Script: add the user's original avatar frame artwork.
-- Images are used exactly as uploaded; no redraw or image replacement.
-- Append-only: existing cosmetic rows are left untouched.
INSERT INTO public.realm_cosmetics
  (id, name, category, price, symbol, style_key, description, image_url, rarity, active)
VALUES
  ('community-frame-01-sakura-dragon', 'Sakura Dragon', 'frame', 850, '🌸', 'frame-sakura-dragon',
   'Original Sakura Dragon avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/01-sakura-dragon.png', 'epic', true),
  ('community-frame-02-crimson-crown', 'Crimson Crown', 'frame', 850, '👑', 'frame-crimson-crown',
   'Original Crimson Crown avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/02-crimson-crown.png', 'epic', true),
  ('community-frame-03-cyber-phantom', 'Cyber Phantom', 'frame', 850, '⚡', 'frame-cyber-phantom',
   'Original Cyber Phantom avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/03-cyber-phantom.png', 'epic', true),
  ('community-frame-04-kawaii-kitty', 'Kawaii Kitty', 'frame', 700, '🐱', 'frame-kawaii-kitty',
   'Original Kawaii Kitty avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/04-kawaii-kitty.svg', 'rare', true),
  ('community-frame-05-block-world', 'Block World', 'frame', 700, '🧱', 'frame-block-world',
   'Original Block World avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/05-block-world.png', 'rare', true),
  ('community-frame-06-roblox-legend', 'Roblox Legend', 'frame', 850, '🎮', 'frame-roblox-legend',
   'Original Roblox Legend avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/06-roblox-legend.png', 'epic', true),
  ('community-frame-07-angel-wings', 'Angel Wings', 'frame', 850, '🪽', 'frame-angel-wings',
   'Original Angel Wings avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/07-angel-wings.png', 'epic', true),
  ('community-frame-08-ice-fire', 'Ice Fire', 'frame', 850, '❄️', 'frame-ice-fire',
   'Original Ice Fire avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/08-ice-fire.svg', 'epic', true),
  ('community-frame-09-shadow-ninja', 'Shadow Ninja', 'frame', 850, '🥷', 'frame-shadow-ninja',
   'Original Shadow Ninja avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/09-shadow-ninja.png', 'epic', true),
  ('community-frame-10-neon-gamer', 'Neon Gamer', 'frame', 700, '🕹️', 'frame-neon-gamer',
   'Original Neon Gamer avatar frame.', 'https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/10-neon-gamer.png', 'rare', true)
ON CONFLICT (id) DO NOTHING;
