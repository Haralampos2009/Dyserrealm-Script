-- Dyserrealm Script: seller discounts for Script Library
-- Run once in Supabase Dashboard > SQL Editor.
alter table public.scripts
  add column if not exists discount_percent integer not null default 0
  check (discount_percent between 0 and 90);

comment on column public.scripts.discount_percent is
  'Seller-set percentage discount from 0 (none) to 90. The original price remains in scripts.price.';

notify pgrst, 'reload schema';
