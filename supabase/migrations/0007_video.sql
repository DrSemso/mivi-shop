-- Video uz proizvod (jedan po proizvodu). Fajl ide direktno iz pregledača u bucket "videos"
-- preko potpisanog linka koji daje server (admin), pa Vercel limit za veličinu zahteva ne smeta.
alter table public.products add column if not exists video text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 104857600, array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
