-- Extra Realm Cosmetics collection.
-- Run once in Supabase SQL Editor after cosmetics-setup.sql.
insert into public.realm_cosmetics (id,name,category,price,symbol,style_key,description,active) values
('avatar-circuit','Circuit Fox','avatar',75,'🦊','avatar-circuit','A neon fox avatar effect for your uploaded profile picture.',true),
('avatar-ember','Ember Wolf','avatar',90,'🐺','avatar-ember','A warm ember glow with a wolf emblem.',true),
('avatar-void','Void Shard','avatar',85,'👾','avatar-void','A mysterious visitor from the dark network.',true),
('avatar-frost','Frost Shark','avatar',95,'🦈','avatar-frost','A cool icy avatar effect.',true),
('avatar-orbit','Orbit Explorer','avatar',110,'🪐','avatar-orbit','A cosmic emblem orbiting your own avatar.',true),
('frame-cyber','Cyber Pulse','frame',70,'','frame-cyber','An electric cyan frame with a bright pulse.',true),
('frame-crystal','Crystal Edge','frame',85,'','frame-crystal','A double crystal border with a soft violet glow.',true),
('frame-flame','Inferno Ring','frame',95,'','frame-flame','A vivid flame-red frame.',true),
('frame-ice','Glacier Frame','frame',90,'','frame-ice','A frozen blue frame.',true),
('frame-rose','Rose Circuit','frame',100,'','frame-rose','A bright rose-pink frame.',true),
('background-aurora','Aurora Rift','background',105,'','background-aurora','A teal and violet aurora behind your profile card.',true),
('background-sunset','Neon Sunset','background',95,'','background-sunset','A warm sunset gradient for your profile card.',true),
('background-ocean','Deep Ocean','background',100,'','background-ocean','A deep blue atmosphere for your profile card.',true),
('background-crimson','Crimson Void','background',115,'','background-crimson','A dark crimson profile atmosphere.',true)
on conflict (id) do update set
 name=excluded.name,category=excluded.category,price=excluded.price,symbol=excluded.symbol,
 style_key=excluded.style_key,description=excluded.description,active=true;
