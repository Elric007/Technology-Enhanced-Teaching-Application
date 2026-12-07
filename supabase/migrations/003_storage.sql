-- 003_storage.sql
-- Private Supabase Storage bucket for Audio, Video, Written Documents, and Captions/Transcripts

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'learning-media',
  'learning-media',
  false, -- Private bucket: accessed via authenticated signed URLs
  104857600, -- 100 MB limit per file
  array[
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac',
    'video/mp4',
    'video/webm',
    'text/vtt',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS Policies
create policy "Authenticated users can read learning-media"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'learning-media');

create policy "Admins can upload to learning-media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'learning-media'
    and public.is_admin()
  );

create policy "Admins can update learning-media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'learning-media'
    and public.is_admin()
  );

create policy "Admins can delete learning-media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'learning-media'
    and public.is_admin()
  );
