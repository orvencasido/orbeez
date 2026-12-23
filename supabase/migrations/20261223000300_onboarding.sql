alter table public.profiles
  add column learning_focus text not null default '' check (char_length(learning_focus) <= 100),
  add column daily_minutes integer not null default 30 check (daily_minutes between 1 and 1440),
  add column session_minutes integer not null default 25 check (session_minutes between 1 and 1440),
  add column onboarded boolean not null default false;
