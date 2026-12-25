-- Keep shared theme readable by visitors; only the Edge Function may change it.
revoke insert, update, delete on table public.site_settings from anon, authenticated;
