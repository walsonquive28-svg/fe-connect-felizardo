create table public.video_assets (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.product_lessons(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete restrict,
  request_id uuid not null unique,
  mux_upload_id text unique,
  mux_asset_id text unique,
  mux_playback_id text,
  status text not null default 'creating'
    check (status in ('creating', 'waiting', 'processing', 'ready', 'errored', 'cancelled')),
  expires_at timestamptz not null,
  error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index video_assets_status_idx on public.video_assets (status, updated_at desc);
create unique index video_assets_one_active_upload_per_lesson_idx
  on public.video_assets (lesson_id)
  where status in ('creating', 'waiting', 'processing', 'ready');

create trigger video_assets_set_updated_at
  before update on public.video_assets
  for each row execute function public.set_updated_at();

alter table public.video_assets enable row level security;

revoke all on public.video_assets from anon, authenticated;
grant select on public.video_assets to authenticated;
grant all on public.video_assets to service_role;

create policy "Admins read video assets"
  on public.video_assets for select to authenticated
  using (public.is_admin());
