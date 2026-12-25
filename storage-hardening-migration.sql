-- Storage hardening for Dyserrealm Script.
-- Keeps existing public reads and user-owned upload/delete behavior.
-- Enforces one-level user folders, allowed extensions, matching MIME metadata,
-- and the existing per-bucket size limits.

-- Keep the intended limits and accepted formats.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif']
where id = 'profile-avatars';

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm']
where id = 'script-images';

-- Profile avatars: public read, authenticated writes only to the owner's
-- single-level folder, with an allowed file extension and MIME metadata.
drop policy if exists "Anyone can view profile avatars" on storage.objects;
create policy "Anyone can view profile avatars"
on storage.objects for select
using (bucket_id = 'profile-avatars');

drop policy if exists "Users upload own profile avatar" on storage.objects;
create policy "Users upload own profile avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and lower(name) ~ '\.(jpg|jpeg|png|webp|gif)$'
  and lower(coalesce(metadata->>'mimetype','')) in ('image/jpeg','image/png','image/webp','image/gif')
  and (
    (lower(name) ~ '\.(jpg|jpeg)$' and lower(metadata->>'mimetype') = 'image/jpeg')
    or (lower(name) ~ '\.png$' and lower(metadata->>'mimetype') = 'image/png')
    or (lower(name) ~ '\.webp$' and lower(metadata->>'mimetype') = 'image/webp')
    or (lower(name) ~ '\.gif$' and lower(metadata->>'mimetype') = 'image/gif')
  )
);

drop policy if exists "Users update own profile avatar" on storage.objects;
create policy "Users update own profile avatar"
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and lower(name) ~ '\.(jpg|jpeg|png|webp|gif)$'
  and lower(coalesce(metadata->>'mimetype','')) in ('image/jpeg','image/png','image/webp','image/gif')
);

drop policy if exists "Users delete own profile avatar" on storage.objects;
create policy "Users delete own profile avatar"
on storage.objects for delete to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
);

-- Script media: public read; owners can upload/update/delete only in their
-- own single-level folder. MIME metadata and filename extensions must agree.
drop policy if exists "Anyone can view script images" on storage.objects;
create policy "Anyone can view script images"
on storage.objects for select
using (bucket_id = 'script-images');

drop policy if exists "Signed-in users upload own script images" on storage.objects;
create policy "Signed-in users upload own script images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'script-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and (
    (lower(name) ~ '\.(jpg|jpeg)$' and lower(coalesce(metadata->>'mimetype','')) = 'image/jpeg')
    or (lower(name) ~ '\.png$' and lower(coalesce(metadata->>'mimetype','')) = 'image/png')
    or (lower(name) ~ '\.webp$' and lower(coalesce(metadata->>'mimetype','')) = 'image/webp')
    or (lower(name) ~ '\.gif$' and lower(coalesce(metadata->>'mimetype','')) = 'image/gif')
    or (lower(name) ~ '\.mp4$' and lower(coalesce(metadata->>'mimetype','')) = 'video/mp4')
    or (lower(name) ~ '\.webm$' and lower(coalesce(metadata->>'mimetype','')) = 'video/webm')
  )
);

drop policy if exists "Users update own script images" on storage.objects;
create policy "Users update own script images"
on storage.objects for update to authenticated
using (
  bucket_id = 'script-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
)
with check (
  bucket_id = 'script-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
  and (
    (lower(name) ~ '\.(jpg|jpeg)$' and lower(coalesce(metadata->>'mimetype','')) = 'image/jpeg')
    or (lower(name) ~ '\.png$' and lower(coalesce(metadata->>'mimetype','')) = 'image/png')
    or (lower(name) ~ '\.webp$' and lower(coalesce(metadata->>'mimetype','')) = 'image/webp')
    or (lower(name) ~ '\.gif$' and lower(coalesce(metadata->>'mimetype','')) = 'image/gif')
    or (lower(name) ~ '\.mp4$' and lower(coalesce(metadata->>'mimetype','')) = 'video/mp4')
    or (lower(name) ~ '\.webm$' and lower(coalesce(metadata->>'mimetype','')) = 'video/webm')
  )
);

drop policy if exists "Users delete own script images" on storage.objects;
create policy "Users delete own script images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'script-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and coalesce(array_length(storage.foldername(name), 1), 0) = 1
);
