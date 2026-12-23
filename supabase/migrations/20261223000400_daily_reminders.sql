alter table public.profiles
  add column daily_email boolean not null default false,
  add column reminder_hour smallint not null default 9 check (reminder_hour between 0 and 23),
  add column reminder_zone text not null default '';

create table public.reminder_deliveries (
  user_id uuid references auth.users(id) on delete cascade,
  local_day date not null,
  sent_at timestamptz,
  attempted_at timestamptz not null default now(),
  primary key (user_id, local_day)
);
alter table public.reminder_deliveries enable row level security;
revoke all on public.reminder_deliveries from public, anon, authenticated;
grant select, insert, update on public.reminder_deliveries to service_role;

-- Only the scheduled worker can reserve a digest or read its recipient.
create function public.claim_daily_reminders()
returns table (recipient_id uuid, local_day date, email text, full_name text,
  courses text[], objectives text[])
language sql security definer set search_path = '' as $$
  with candidates as materialized (
    select p.user_id, clock.local_time::date as today, u.email::text as address, p.full_name,
      array(select left(c.title,120) from public.courses c
        where c.user_id=p.user_id and c.status='active'
        order by c.updated_at desc,c.id limit 5) as active,
      array(select left(o.title,120) from public.learning_objectives o
        left join public.courses c on c.id=o.course_id
        where o.user_id=p.user_id and not o.done and o.due<=clock.local_time::date
          and (o.course_id is null or c.status='active')
        order by o.due,o.id limit 5) as pending
    from public.profiles p join auth.users u on u.id=p.user_id
    join pg_catalog.pg_timezone_names z on z.name=p.reminder_zone
    cross join lateral (select timezone(z.name,now()) as local_time) clock
    left join public.reminder_deliveries d on d.user_id=p.user_id and d.local_day=clock.local_time::date
    where p.daily_email and p.onboarded and u.email_confirmed_at is not null and u.email is not null
      and extract(hour from clock.local_time)=p.reminder_hour
      and d.sent_at is null and (d.attempted_at is null or d.attempted_at < now()-interval '9 minutes')
  ), reserved as (
    insert into public.reminder_deliveries as d(user_id,local_day)
      select user_id,today from candidates where cardinality(active)+cardinality(pending)>0
      order by user_id limit 20
    on conflict on constraint reminder_deliveries_pkey do update set attempted_at=now()
      where d.sent_at is null and d.attempted_at < now()-interval '9 minutes'
    returning d.user_id,d.local_day
  )
  select c.user_id,c.today,c.address,c.full_name,c.active,c.pending
    from candidates c join reserved r on c.user_id=r.user_id and c.today=r.local_day;
$$;
revoke all on function public.claim_daily_reminders() from public,anon,authenticated;
grant execute on function public.claim_daily_reminders() to service_role;
