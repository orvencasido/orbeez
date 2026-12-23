alter table public.courses
  add column course_url text check (course_url ~* '^https?://[^[:space:]]+$'),
  add column notes text not null default '';
