-- Automatically delete expired temporary DYSER keys.
-- Run once in Supabase Dashboard -> SQL Editor.
-- Permanent RealmDyser keys are stored in a separate table and are not affected.

create extension if not exists pg_cron with schema pg_catalog;

-- Remove an older copy of this job if this migration is run again.
select cron.unschedule(jobid)
from cron.job
where jobname = 'delete-expired-dyser-keys';

-- Delete expired DYSER keys every 5 minutes.
select cron.schedule(
  'delete-expired-dyser-keys',
  '*/5 * * * *',
  $job$
    delete from public.keys
    where expires_at <= now();
  $job$
);
