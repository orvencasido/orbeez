# Daily study emails

The optional sender runs independently of the Vercel app. It uses Resend's HTTP API, separate from Supabase Auth email delivery. No browser session is needed.

## Production setup

1. In Supabase SQL Editor run pending migrations in order through [daily reminders](../supabase/migrations/20261223000400_daily_reminders.sql). Apply [onboarding](../supabase/migrations/20261223000300_onboarding.sql) first if missing.
2. In [Resend](https://resend.com/domains) verify a sender domain and create a sending API key.
3. In Supabase Edge Function Secrets set the following values. Generate a random 32-byte secret with a password manager for the scheduler. Never put these values in Vercel client variables or Git.

| Secret | Value |
| --- | --- |
| RESEND_API_KEY | Resend sending key |
| REMINDER_FROM | Orbeez <study@your-verified-domain.com> |
| ORBEEZ_SITE_URL | Production HTTPS origin, e.g. https://your-app.vercel.app |
| REMINDER_SECRET | Random scheduler secret |

4. In [Supabase Dashboard](https://supabase.com/docs/guides/functions/quickstart-dashboard) open Edge Functions → Deploy a new function → Via Editor. Name it **daily-reminders**. Replace the entire index.ts template with [the combined function](daily-reminders.dashboard.ts) and deploy. Disable Verify JWT for this function only and save. The scheduler uses the x-reminder-secret header instead of a user session. Keep the header check in place. The combined file is a snapshot of worker.ts followed by index.ts without the local import. Refresh it if the source changes.

5. In Supabase Vault create **orbeez_project_url** with the Supabase project URL without a trailing slash and **orbeez_reminder_secret** with the exact REMINDER_SECRET value. Run [schedule-reminders.sql](../supabase/schedule-reminders.sql) in SQL Editor. Confirm the job in Cron and check Edge Function invocations for HTTP 200. See [Supabase scheduling](https://supabase.com/docs/guides/functions/schedule-functions).
6. In Vercel set **VITE_DAILY_EMAIL_ENABLED** to **true** for Production and redeploy. This public flag enables the controls only. It does not start or stop delivery.
7. With a confirmed test account and an active course, open Settings → Notifications. Enable daily study email, select the current hour and local time zone, then save. Check Resend's delivery log after the next five-minute tick within that hour. Turn it off and save to stop future reminders. An already reserved email can still arrive.

## Behavior and limits

The job checks every five minutes and reserves up to 20 eligible accounts per run. Each digest lists up to five active courses and five unfinished objectives due today or earlier, excluding objectives tied to inactive courses. The recipient address, name and item titles go to Resend. Notes and external URLs are excluded.

Reservations expire after nine minutes if unacknowledged. Retries use a [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) per user and local date. An accepted request marks the date sent. Inbox delivery is not guaranteed. Missed hours, including daylight saving gaps, are not backfilled. Monitor failures and increase capacity before scheduling more than 240 recipients in one hour.

To pause all delivery, disable the job in Supabase Cron. To remove it, run `select cron.unschedule('orbeez-daily-reminders');`. Changing the Vercel flag alone does not cancel existing subscriptions.
