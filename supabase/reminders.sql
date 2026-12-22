-- Sends the daily reminders. Run this after the app is live, in Supabase > SQL Editor.
-- First turn on "pg_cron" and "pg_net" in Database > Extensions.
-- Replace the two values marked CHANGE ME.

select vault.create_secret('CHANGE ME: the same text as CRON_SECRET', 'myplans_cron');

select cron.schedule('myplans-reminders', '0 * * * *', $$
  select net.http_post(
    url := 'https://CHANGE-ME.example/api/reminders',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'myplans_cron'))
  );
$$);
