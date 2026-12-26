-- Welcome email: run once, after setup.sql, after the welcome-email function is in place, and once Brevo shows boardgamr.co as authenticated.
-- Change YOUR-PROJECT first. To turn it off: drop trigger welcome_send on bg.welcomes; select cron.unschedule('welcome-retry');
insert into bg.settings values ('welcome_sender', 'info@boardgamr.co') on conflict (name) do update set value = excluded.value;

create extension if not exists pg_cron;
create extension if not exists pg_net;
create or replace function bg.welcome_kick() returns void language sql security definer set search_path = bg, pg_catalog, pg_temp as $$
  select net.http_post(url := 'https://YOUR-PROJECT.supabase.co/functions/v1/welcome-email', body := '{}'::jsonb,
    headers := jsonb_build_object('content-type', 'application/json', 'x-reminder-key', (select value from bg.settings where name = 'reminder_key')), timeout_milliseconds := 60000)
$$;

-- right away for each new player; a problem here must never stop someone from joining
create or replace function bg.welcome_send() returns trigger language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
begin
  begin perform bg.welcome_kick(); exception when others then raise warning 'welcome email: %', sqlerrm; end;
  return new;
end $$;
drop trigger if exists welcome_send on bg.welcomes;
create trigger welcome_send after insert on bg.welcomes for each row execute function bg.welcome_send();

-- and every ten minutes, only if one is still waiting
select cron.schedule('welcome-retry', '*/10 * * * *', $$
  select bg.welcome_kick() where exists (select 1 from bg.welcomes where sent_at is null and tries < 5 and at > now() - interval '2 days' and (tried_at is null or tried_at < now() - interval '10 minutes'))
$$);
