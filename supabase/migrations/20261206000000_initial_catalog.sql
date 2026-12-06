create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false);
$$;

grant execute on function public.is_admin() to anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  account_type text not null default 'comprador'
    check (account_type in ('comprador', 'produtor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.sync_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, account_type)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Utilizador'
    ),
    case
      when new.raw_user_meta_data ->> 'profile' = 'produtor' then 'produtor'
      else 'comprador'
    end
  )
  on conflict (id) do update
  set full_name = excluded.full_name,
      account_type = excluded.account_type,
      updated_at = now();

  return new;
end;
$$;

create trigger on_auth_user_profile_sync
  after insert or update of raw_user_meta_data on auth.users
  for each row execute function public.sync_profile_from_auth();

insert into public.profiles (id, full_name, account_type)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'name', ''),
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Utilizador'
  ),
  case
    when u.raw_user_meta_data ->> 'profile' = 'produtor' then 'produtor'
    else 'comprador'
  end
from auth.users u
on conflict (id) do nothing;

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  producer_id uuid not null references public.profiles(id) on delete restrict,
  category_id uuid references public.product_categories(id) on delete set null,
  kind text not null check (kind in ('curso', 'formacao')),
  title text not null check (length(trim(title)) between 1 and 160),
  description text not null default '',
  price_mzn numeric(12, 2) not null default 0 check (price_mzn >= 0),
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'published', 'rejected', 'archived')),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_public_catalog_idx
  on public.products (kind, category_id, created_at desc)
  where status = 'published';

create index products_producer_status_idx
  on public.products (producer_id, status, updated_at desc);

create table public.product_modules (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 160),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, position)
);

create index product_modules_product_idx on public.product_modules (product_id, position);

create table public.product_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.product_modules(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 160),
  description text not null default '',
  position integer not null check (position >= 0),
  is_preview boolean not null default false,
  video_provider text,
  video_asset_id text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, position),
  check ((video_provider is null) = (video_asset_id is null))
);

create index product_lessons_module_idx on public.product_lessons (module_id, position);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'revoked')),
  enrolled_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index enrollments_product_idx on public.enrollments (product_id, status);

create or replace function public.has_active_enrollment(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    where e.product_id = p_product_id
      and e.user_id = auth.uid()
      and e.status = 'active'
  );
$$;

revoke all on function public.has_active_enrollment(uuid) from public;
grant execute on function public.has_active_enrollment(uuid) to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger product_modules_set_updated_at
  before update on public.product_modules
  for each row execute function public.set_updated_at();

create trigger product_lessons_set_updated_at
  before update on public.product_lessons
  for each row execute function public.set_updated_at();

create or replace function public.set_product_review_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_admin() then
    if tg_op = 'UPDATE' and new.status is distinct from old.status
      and new.status in ('published', 'rejected') then
      new.reviewed_at = now();
      new.reviewed_by = auth.uid();
    end if;
  else
    new.reviewed_at = null;
    new.reviewed_by = null;
    new.rejection_reason = null;

    if new.status = 'pending_review'
      and (tg_op = 'INSERT' or old.status is distinct from new.status) then
      new.submitted_at = now();
    end if;
  end if;

  return new;
end;
$$;

create trigger products_set_review_metadata
  before insert or update on public.products
  for each row execute function public.set_product_review_metadata();

alter table public.profiles enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_modules enable row level security;
alter table public.product_lessons enable row level security;
alter table public.enrollments enable row level security;

grant select, update on public.profiles to authenticated;
grant select on public.product_categories to anon, authenticated;
grant insert, update, delete on public.product_categories to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select on public.products to anon;
grant select, insert, update, delete on public.product_modules to authenticated;
grant select on public.product_modules to anon;
grant select, insert, update, delete on public.product_lessons to authenticated;
grant select on public.product_lessons to anon;
grant select, insert, update on public.enrollments to authenticated;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Categories are publicly readable"
  on public.product_categories for select to anon, authenticated
  using (true);

create policy "Admins manage categories"
  on public.product_categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Published products and owners are readable"
  on public.products for select to anon, authenticated
  using (status = 'published' or producer_id = auth.uid() or public.is_admin());

create policy "Producers create their own products"
  on public.products for insert to authenticated
  with check (
    producer_id = auth.uid()
    and status in ('draft', 'pending_review')
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type = 'produtor'
    )
  );

create policy "Producers update unapproved products"
  on public.products for update to authenticated
  using (
    producer_id = auth.uid()
    and status in ('draft', 'rejected')
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type = 'produtor'
    )
  )
  with check (
    producer_id = auth.uid()
    and status in ('draft', 'pending_review')
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type = 'produtor'
    )
  );

create policy "Producers delete unapproved products"
  on public.products for delete to authenticated
  using (
    producer_id = auth.uid()
    and status in ('draft', 'rejected')
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type = 'produtor'
    )
  );

create policy "Admins review products"
  on public.products for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Modules are readable with product access"
  on public.product_modules for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and (
          p.status = 'published'
          or p.producer_id = auth.uid()
          or public.is_admin()
        )
    )
  );

create policy "Producers manage modules before publication"
  on public.product_modules for all to authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.producer_id = auth.uid()
        and p.status in ('draft', 'rejected')
    )
  )
  with check (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.producer_id = auth.uid()
        and p.status in ('draft', 'rejected')
    )
  );

create policy "Admins manage modules"
  on public.product_modules for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Lessons are readable with enrollment or preview access"
  on public.product_lessons for select to anon, authenticated
  using (
    exists (
      select 1
      from public.product_modules m
      join public.products p on p.id = m.product_id
      where m.id = module_id
        and (
          p.producer_id = auth.uid()
          or public.is_admin()
          or (
            p.status = 'published'
            and (
              is_preview
              or public.has_active_enrollment(p.id)
            )
          )
        )
    )
  );

create policy "Producers manage lessons before publication"
  on public.product_lessons for all to authenticated
  using (
    exists (
      select 1
      from public.product_modules m
      join public.products p on p.id = m.product_id
      where m.id = module_id
        and p.producer_id = auth.uid()
        and p.status in ('draft', 'rejected')
    )
  )
  with check (
    exists (
      select 1
      from public.product_modules m
      join public.products p on p.id = m.product_id
      where m.id = module_id
        and p.producer_id = auth.uid()
        and p.status in ('draft', 'rejected')
    )
  );

create policy "Admins manage lessons"
  on public.product_lessons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users and product owners read enrollments"
  on public.enrollments for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.producer_id = auth.uid()
    )
  );

create policy "Users enroll in published free products"
  on public.enrollments for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'active'
    and exists (
      select 1 from public.products p
      where p.id = product_id
        and p.status = 'published'
        and p.price_mzn = 0
    )
  );

create policy "Admins manage enrollments"
  on public.enrollments for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
