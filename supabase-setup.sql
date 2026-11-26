-- À exécuter une seule fois dans Supabase > SQL Editor.
create table if not exists public.voice_messages (
  id uuid primary key default gen_random_uuid(),
  guest_name text null check (char_length(guest_name) <= 60),
  audio_path text not null unique,
  duration_seconds integer not null check (duration_seconds between 1 and 180),
  created_at timestamptz not null default now()
);
alter table public.voice_messages enable row level security;
drop policy if exists "Public can submit voice messages" on public.voice_messages;
create policy "Public can submit voice messages" on public.voice_messages for insert to anon
with check (audio_path is not null and duration_seconds between 1 and 180);
drop policy if exists "Authenticated admins can read voice messages" on public.voice_messages;
create policy "Authenticated admins can read voice messages" on public.voice_messages for select to authenticated using (true);
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('voice-messages','voice-messages',false,12582912,array['audio/webm','audio/mp4','audio/m4a','audio/x-m4a'])
on conflict (id) do update set public=false,file_size_limit=12582912,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Guests can upload audio" on storage.objects;
create policy "Guests can upload audio" on storage.objects for insert to anon with check (bucket_id='voice-messages');
drop policy if exists "Admins can read audio" on storage.objects;
create policy "Admins can read audio" on storage.objects for select to authenticated using (bucket_id='voice-messages');
drop policy if exists "Admins can delete audio" on storage.objects;
create policy "Admins can delete audio" on storage.objects for delete to authenticated using (bucket_id='voice-messages');
