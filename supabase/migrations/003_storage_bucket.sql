-- ================================================================
-- Semijoias Manager – Storage: product-images bucket
-- Execute in Supabase Dashboard → SQL Editor
-- ================================================================

-- Create the bucket (public = images accessible without auth via URL)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public             = true,
  file_size_limit    = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Allow authenticated users to upload (INSERT) to the bucket
create policy "admins can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

-- Allow authenticated users to update (overwrite) existing objects
create policy "admins can update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

-- Allow authenticated users to delete objects
create policy "admins can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');

-- Allow public read (needed for catalog to show images)
create policy "public can read product images"
  on storage.objects for select
  to public
  using (bucket_id = 'product-images');
