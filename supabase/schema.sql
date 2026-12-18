-- FinTech Docs Supabase Schema
-- Categories, Lessons, Quizzes, RLS policies, and lesson-images Storage bucket

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  content_md text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_index integer not null default 0,
  explanation text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_sort_order on public.categories(sort_order);
create index if not exists idx_lessons_category_id on public.lessons(category_id);
create index if not exists idx_lessons_status_sort on public.lessons(status, sort_order);
create index if not exists idx_quizzes_lesson_id_sort on public.quizzes(lesson_id, sort_order);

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

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_lessons_updated_at on public.lessons;
create trigger trg_lessons_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

drop trigger if exists trg_quizzes_updated_at on public.quizzes;
create trigger trg_quizzes_updated_at
  before update on public.quizzes
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read published lessons" on public.lessons;
create policy "Public can read published lessons"
  on public.lessons for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Public can read quizzes for published lessons" on public.quizzes;
create policy "Public can read quizzes for published lessons"
  on public.quizzes for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.lessons
      where lessons.id = quizzes.lesson_id
        and lessons.status = 'published'
    )
  );

grant select on public.categories to anon, authenticated;
grant select on public.lessons to anon, authenticated;
grant select on public.quizzes to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lesson-images',
  'lesson-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do nothing;

drop policy if exists "Public can read lesson images" on storage.objects;
create policy "Public can read lesson images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'lesson-images');
