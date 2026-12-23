-- Hosted setup only. Create the two named Vault secrets before running.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('orbeez-daily-reminders','*/5 * * * *',$job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='orbeez_project_url') || '/functions/v1/daily-reminders',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'x-reminder-secret',(select decrypted_secret from vault.decrypted_secrets where name='orbeez_reminder_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$job$);
