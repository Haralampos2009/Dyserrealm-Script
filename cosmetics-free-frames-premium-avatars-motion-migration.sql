-- Dyserrealm Script: free basic frames + premium illustrated avatar collection.
-- Safe to run repeatedly. Existing paid frames and user inventory are preserved.

-- A small set of clean, simple frames is free for everyone.
UPDATE public.realm_cosmetics
SET price=0, active=true, rarity='common',
    description='A clean, minimal profile frame available to every member.'
WHERE id IN ('frame-lime','frame-violet','frame-gold');

DO $$
DECLARE
  i integer;
  colors text[] := ARRAY['#b5ff3b','#9b7bff','#55dff2','#ff83b7','#ffd36b','#e6e9f2'];
  names text[] := ARRAY['Lime Line','Violet Line','Aqua Line','Rose Line','Gold Line','Silver Line'];
  artwork text;
  encoded text;
BEGIN
  FOR i IN 1..6 LOOP
    artwork := '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 160 160">'
      || '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'||colors[i]||'"/><stop offset="1" stop-color="#ffffff"/></linearGradient><filter id="b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>'
      || '<circle cx="80" cy="80" r="73" fill="none" stroke="'||colors[i]||'" stroke-width="8" opacity=".22" filter="url(#b)"/>'
      || '<circle cx="80" cy="80" r="71" fill="none" stroke="url(#g)" stroke-width="4"/>'
      || '<circle cx="80" cy="80" r="65" fill="none" stroke="'||colors[i]||'" stroke-width="1.5" opacity=".9"/>'
      || '<circle cx="80" cy="80" r="75" fill="none" stroke="'||colors[i]||'" stroke-width="1" stroke-dasharray="2 7"/>'
      || '<path d="M80 5 L85 13 L80 21 L75 13Z M155 80 L147 85 L139 80 L147 75Z M80 155 L75 147 L80 139 L85 147Z M5 80 L13 75 L21 80 L13 85Z" fill="'||colors[i]||'"/>'
      || '</svg>';
    encoded := 'data:image/svg+xml;base64,'||replace(encode(convert_to(artwork,'UTF8'),'base64'),E'\n','');
    INSERT INTO public.realm_cosmetics
      (id,name,category,price,symbol,style_key,description,image_url,rarity,active)
    VALUES
      ('free-frame-'||lpad(i::text,3,'0'), 'Basic · '||names[i], 'frame', 0, '',
       'free-frame-'||lpad(i::text,3,'0'),
       'A simple, neat outline frame. Free for every Realm member.', encoded, 'common', true)
    ON CONFLICT (id) DO UPDATE SET
      name=excluded.name, category='frame', price=0, style_key=excluded.style_key,
      description=excluded.description, image_url=excluded.image_url,
      rarity='common', active=true;
  END LOOP;
END $$;

-- Premium avatar portraits: distinct themes, higher prices and rarity tiers.
INSERT INTO public.realm_cosmetics
  (id,name,category,price,symbol,style_key,description,image_url,rarity,active)
VALUES
 ('premium-avatar-001','Celestia · Star Empress','avatar',1200,'','premium-avatar-001','Legendary celestial heroine with a luminous starfall palette.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmCelestiaStarEmpress001&backgroundColor=171329,47315f,8d5ca6','legendary',true),
 ('premium-avatar-002','Kitsune · Moonfire','avatar',1000,'','premium-avatar-002','Mystic fox spirit portrait with moonlit violet and rose tones.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmKitsuneMoonfire002&backgroundColor=260b32,6d286b,d85b9b','legendary',true),
 ('premium-avatar-003','Astra · Crystal Knight','avatar',900,'','premium-avatar-003','A polished fantasy guardian framed by icy crystal colors.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmAstraCrystalKnight003&backgroundColor=071b3a,2876ff,7cf7ff','epic',true),
 ('premium-avatar-004','Noctis · Void Prince','avatar',1100,'','premium-avatar-004','A mysterious royal portrait in deep midnight and amethyst.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmNoctisVoidPrince004&backgroundColor=10002b,3c096c,7b2cbf','legendary',true),
 ('premium-avatar-005','Hana · Sakura Oracle','avatar',850,'','premium-avatar-005','Elegant sakura-inspired portrait with soft pink highlights.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmHanaSakuraOracle005&backgroundColor=ffd5dc,ffdfbf,e6d7ff','epic',true),
 ('premium-avatar-006','Ignis · Flame Warden','avatar',950,'','premium-avatar-006','A bold fire guardian portrait in crimson and molten gold.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmIgnisFlameWarden006&backgroundColor=590d22,800f2f,ff4d6d','epic',true),
 ('premium-avatar-007','Seraphina · Dawn Angel','avatar',1200,'','premium-avatar-007','Radiant legendary portrait with pearl, gold and sunrise hues.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmSeraphinaDawnAngel007&backgroundColor=fff1c1,ffcf8b,ff9eae','legendary',true),
 ('premium-avatar-008','Raven · Cyber Phantom','avatar',900,'','premium-avatar-008','Neon phantom portrait with electric blue and dark cyber tones.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmRavenCyberPhantom008&backgroundColor=03045e,0077b6,90e0ef','epic',true),
 ('premium-avatar-009','Yuki · Frost Monarch','avatar',1000,'','premium-avatar-009','Ice monarch portrait with cool blue and silver atmosphere.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmYukiFrostMonarch009&backgroundColor=a0c4ff,bdb2ff,ffc6ff','legendary',true),
 ('premium-avatar-010','Amara · Emerald Guardian','avatar',850,'','premium-avatar-010','Fantasy guardian portrait with emerald and aurora accents.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmAmaraEmeraldGuardian010&backgroundColor=003d32,007f5f,80ed99','epic',true),
 ('premium-avatar-011','Luna · Dream Weaver','avatar',950,'','premium-avatar-011','Dreamlike character portrait with lavender and starlight colors.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmLunaDreamWeaver011&backgroundColor=240046,5a189a,c77dff','epic',true),
 ('premium-avatar-012','Kaida · Dragon Bloom','avatar',1200,'','premium-avatar-012','Legendary dragon-themed heroine portrait in ruby and gold.','https://api.dicebear.com/9.x/lorelei/svg?seed=DyserrealmKaidaDragonBloom012&backgroundColor=370617,9d0208,ffba08','legendary',true)
ON CONFLICT (id) DO UPDATE SET
 name=excluded.name,category='avatar',price=excluded.price,symbol=excluded.symbol,
 style_key=excluded.style_key,description=excluded.description,
 image_url=excluded.image_url,rarity=excluded.rarity,active=true;
