-- Free avatar collection and pricing. Safe to run more than once.
update public.realm_cosmetics set price=0,active=true
where id in ('avatar-ghost','avatar-star');

insert into public.realm_cosmetics (id,name,category,price,symbol,style_key,description,active) values
('avatar-pixel','Pixel Buddy','avatar',0,'👾','avatar-pixel','A free pixel companion for your profile.',true),
('avatar-comet','Comet','avatar',0,'☄️','avatar-comet','A free comet avatar from the Realm.',true),
('avatar-crown','Realm Crown','avatar',0,'👑','avatar-crown','A free crown avatar for every member.',true),
('avatar-fox','Neon Fox','avatar',0,'🦊','avatar-fox','A free neon fox avatar.',true)
on conflict (id) do update set
 name=excluded.name,category=excluded.category,price=0,symbol=excluded.symbol,
 style_key=excluded.style_key,description=excluded.description,active=true;
