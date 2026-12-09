-- CENTRIC: Homepage Banners (Slides Below the Hero Image)
-- The link must be an internal path from the allowed list only.
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  alt_en text not null check (char_length(btrim(alt_en)) between 1 and 120),
  alt_ar text not null check (char_length(btrim(alt_ar)) between 1 and 120),
  link text check (
    link is null
    or link ~ '^/(shop(\?category=(classic|half|ankle|secret))?|contact)?$'
  ),
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);

alter table public.hero_slides enable row level security;

create policy "hero_slides: read active" on public.hero_slides
  for select to anon, authenticated
  using (
    ((starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
    or (select public.is_admin())
  );

create policy "hero_slides: admin write" on public.hero_slides
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.hero_slides to anon, authenticated;
grant insert, update, delete on public.hero_slides to authenticated;

-- Banner images are stored in a dedicated bucket (public read access, admin-only uploads, 500 KB limit, WebP format).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('banners', 'banners', true, 512000, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "banners: admin upload" on storage.objects;
drop policy if exists "banners: admin update" on storage.objects;
drop policy if exists "banners: admin delete" on storage.objects;

create policy "banners: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'banners' and (select public.is_admin()));

create policy "banners: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'banners' and (select public.is_admin()))
  with check (bucket_id = 'banners' and (select public.is_admin()));

create policy "banners: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'banners' and (select public.is_admin()));
