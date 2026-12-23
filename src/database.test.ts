import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
it("isolates owners and preserves study history on course deletion", async () => {
  const pg = new PGlite();
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    course = crypto.randomUUID();
  try {
    await pg.exec(`create schema auth; create table auth.users(id uuid primary key,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid')::uuid $$;
 create role authenticated; grant usage on schema auth to authenticated;`);
    await pg.exec(
      readFileSync("supabase/migrations/20261223000100_foundation.sql", "utf8"),
    );
    await pg.exec(
      readFileSync(
        "supabase/migrations/20261223000200_course_materials.sql",
        "utf8",
      ),
    );
    await pg.exec(`insert into auth.users(id) values ('${a}'),('${b}')`);
    await pg.exec(
      readFileSync("supabase/migrations/20261223000300_onboarding.sql", "utf8"),
    );
    await pg.exec(`
 create role anon; create role service_role;
 alter table auth.users add column email text, add column email_confirmed_at timestamptz;
 update auth.users set email='learner@example.com', email_confirmed_at=now();
 `);
    await pg.exec(
      readFileSync(
        "supabase/migrations/20261223000400_daily_reminders.sql",
        "utf8",
      ),
    );
    await pg.exec(`
 set role authenticated; set app.uid='${a}';
 insert into courses(id,title,course_url,notes) values ('${course}','Test','https://example.com','Private notes');
 insert into course_modules(course_id,title) values ('${course}','Module');
 insert into learning_sessions(course_id,minutes,studied_on) values ('${course}',25,current_date);
 update profiles set onboarded=true,reminder_zone='UTC',reminder_hour=extract(hour from now() at time zone 'UTC');
 insert into learning_objectives(title,due) values ('Pending',current_date-1),('Later',current_date+1);
 `);
    const claim =
      "select courses,objectives from public.claim_daily_reminders()";
    await expect(pg.query(claim)).rejects.toThrow(/permission denied/i);
    await pg.exec("set role service_role");
    expect((await pg.query(claim)).rows).toEqual([]);
    await pg.exec(
      "set role authenticated;update profiles set daily_email=true; set role service_role",
    );
    expect((await pg.query(claim)).rows).toEqual([
      { courses: ["Test"], objectives: ["Pending"] },
    ]);
    expect((await pg.query(claim)).rows).toEqual([]);
    await pg.exec(`set role authenticated;set app.uid='${b}';`);
    expect((await pg.query("select * from courses")).rows).toHaveLength(0);
    expect(
      (
        await pg.query(
          "select onboarded,daily_minutes,session_minutes from profiles",
        )
      ).rows,
    ).toEqual([{ onboarded: false, daily_minutes: 30, session_minutes: 25 }]);
    await expect(
      pg.exec(
        `insert into course_modules(course_id,title) values ('${course}','Other')`,
      ),
    ).rejects.toThrow(/foreign key/i);
    await pg.exec(`set app.uid='${a}';delete from courses;`);
    expect((await pg.query("select * from course_modules")).rows).toHaveLength(
      0,
    );
    expect(
      (await pg.query("select minutes,course_id from learning_sessions")).rows,
    ).toEqual([{ minutes: 25, course_id: null }]);
  } finally {
    await pg.close();
  }
}, 30000);
