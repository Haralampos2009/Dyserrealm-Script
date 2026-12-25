-- Add five new anime avatar frames (006–010).
-- Append-only: this script never updates or deletes existing cosmetics.
-- The unique IDs avoid collisions with the original anime-frame-001 … anime-frame-200 set.
insert into public.realm_cosmetics
 (id,name,category,price,symbol,style_key,description,image_url,rarity,active)
values
  ('anime-frame-006-ice-crystal','006 | Аниме — Ледяной кристалл','frame',900,'','frame-anime-ice','Холодная рамка со снежинками, ледяными осколками и голубым свечением. Теги: anime, ice, frost, cyan.','https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/006-ice-crystal.svg','epic',true),
  ('anime-frame-007-school-vibe','007 | Аниме — Школьный вайб','frame',700,'','frame-anime-school','Уютный японский школьный стиль, клетчатые детали, банты и значки. Теги: anime, school, uniform, cozy.','https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/007-school-vibe.svg','rare',true),
  ('anime-frame-008-moonlight','008 | Аниме — Лунный свет','frame',900,'','frame-anime-moon','Серебристо-фиолетовая рамка с луной, звёздной пылью и магическими знаками. Теги: anime, moon, magic, silver.','https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/008-moonlight.svg','epic',true),
  ('anime-frame-009-dark-demon','009 | Аниме — Тёмный демон','frame',1200,'','frame-anime-demon','Тёмная рамка с фиолетовыми тенями, молниями и мистическими символами. Теги: anime, dark, demon, purple.','https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/009-dark-demon.svg','legendary',true),
  ('anime-frame-010-summer-festival','010 | Аниме — Летний фестиваль','frame',900,'','frame-anime-matsuri','Яркая рамка с фонариками, мотивами кицунэ и праздничными огнями. Теги: anime, matsuri, summer, lanterns.','https://haralampos2009.github.io/Dyserrealm-Script/assets/avatar-frames/010-summer-festival.svg','epic',true)
on conflict (id) do nothing;
