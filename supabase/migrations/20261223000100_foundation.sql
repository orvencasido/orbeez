create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null default '', timezone text not null default 'UTC', unique(user_id),
  unique(id,user_id)
);
alter table public.profiles enable row level security;
grant select, insert, update, delete on public.profiles to authenticated;
create policy own_rows on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index profiles_owner on public.profiles(user_id,updated_at);
create trigger touch before update on public.profiles for each row execute function public.touch_updated_at();

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(trim(title)<>''), provider text default '', description text default '', status text not null default 'active' check(status in ('active','paused','completed','archived')),
  unique(id,user_id)
);
alter table public.courses enable row level security;
grant select, insert, update, delete on public.courses to authenticated;
create policy own_rows on public.courses for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index courses_owner on public.courses(user_id,updated_at);
create trigger touch before update on public.courses for each row execute function public.touch_updated_at();

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  course_id uuid not null, title text not null, position integer default 0, foreign key(course_id,user_id) references public.courses(id,user_id) on delete cascade,
  unique(id,user_id)
);
alter table public.course_modules enable row level security;
grant select, insert, update, delete on public.course_modules to authenticated;
create policy own_rows on public.course_modules for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index course_modules_owner on public.course_modules(user_id,course_id);
create trigger touch before update on public.course_modules for each row execute function public.touch_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  module_id uuid not null, title text not null, done boolean not null default false, position integer default 0, foreign key(module_id,user_id) references public.course_modules(id,user_id) on delete cascade,
  unique(id,user_id)
);
alter table public.lessons enable row level security;
grant select, insert, update, delete on public.lessons to authenticated;
create policy own_rows on public.lessons for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index lessons_owner on public.lessons(user_id,module_id);
create trigger touch before update on public.lessons for each row execute function public.touch_updated_at();

create table public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null, done boolean not null default false, due date not null,
  course_id uuid, foreign key(course_id,user_id) references public.courses(id,user_id) on delete set null (course_id),
  unique(id,user_id)
);
alter table public.learning_objectives enable row level security;
grant select, insert, update, delete on public.learning_objectives to authenticated;
create policy own_rows on public.learning_objectives for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index learning_objectives_owner on public.learning_objectives(user_id,due);
create trigger touch before update on public.learning_objectives for each row execute function public.touch_updated_at();

create table public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  minutes integer not null check(minutes between 1 and 1440), studied_on date not null,
  course_id uuid, foreign key(course_id,user_id) references public.courses(id,user_id) on delete set null (course_id),
  unique(id,user_id)
);
alter table public.learning_sessions enable row level security;
grant select, insert, update, delete on public.learning_sessions to authenticated;
create policy own_rows on public.learning_sessions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index learning_sessions_owner on public.learning_sessions(user_id,studied_on);
create trigger touch before update on public.learning_sessions for each row execute function public.touch_updated_at();

create function public.create_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(user_id, full_name) values(new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.create_profile();
