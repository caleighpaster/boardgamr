-- Event reminder emails: run once, after setup.sql and after the event-reminders function is in place.
-- Change the two values first: a sender you verified in Brevo, and the address of the site (ending in /).
insert into bg.settings values ('sender', 'YOUR-BREVO-SENDER'), ('site', 'https://YOUR-NAME.github.io/boardgamr/') on conflict (name) do update set value = excluded.value;

create extension if not exists pg_cron;
create extension if not exists pg_net;
-- every day at 13:00 UTC: 8 AM in Montreal in winter, 9 AM in summer
select cron.schedule('event-reminders', '0 13 * * *', $$
  select net.http_post(url := 'https://YOUR-PROJECT.supabase.co/functions/v1/event-reminders', body := '{}'::jsonb,
    headers := jsonb_build_object('content-type', 'application/json', 'x-reminder-key', (select value from bg.settings where name = 'reminder_key')), timeout_milliseconds := 60000)
$$);
