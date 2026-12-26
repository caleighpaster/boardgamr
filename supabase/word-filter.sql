-- Bad-language filter. Run after setup.sql, in the Supabase SQL Editor. Safe to run again.
-- Blocked words in posts, comments, messages, reviews, guides, events and profiles are saved as ****. Nothing is refused, so nobody loses what they wrote.
-- Names have their own stricter check, in setup.sql, and use the same list.
--   Add a word:        insert into bg.blocked_words values ('word');
--   Names only:        insert into bg.blocked_words (word, in_text) values ('word', false);
--   Clean older posts: select bg.clean_old();          (cannot be undone)
--   Turn it off:       select bg.word_filter(false);   (true turns it on again)

alter table bg.blocked_words add column if not exists in_text boolean not null default true;
insert into bg.blocked_words values ('retarded'), ('connard'), ('connasse'), ('salope'), ('encule'), ('pute') on conflict do nothing;
-- fine in a sentence: Secret Hitler and many war games use these, and "en retard" is French for late
update bg.blocked_words set in_text = false where word in ('hitler', 'nazi', 'rapist', 'retard');

-- One pattern for the whole list. It also finds common endings (-s, -ed, -ing), stretched letters (shiiit), look-alikes (sh1t, $hit, enculé) and dots or dashes inside a word (s.h.i.t)
create or replace function bg.blocked_pattern() returns text language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  select '(?<![[:alnum:]])(?:' || string_agg((
    select string_agg(case c when 'a' then '[aàáâäã@4]' when 'e' then '[eéèêë3]' when 'i' then '[iìíîï1!]' when 'o' then '[oòóôö0]' when 'u' then '[uùúûü]' when 's' then '[s$5]' when 't' then '[t7]' else c end || '+', '[-._*\u200b-\u200f\u2060]*' order by i)
    from regexp_split_to_table(w.word, '') with ordinality as x(c, i)
  ), '|' order by char_length(w.word) desc, w.word) || ')(?:s|es|ed|er|ers|ing|in|y|ty)?(?![[:alnum:]])'
  from bg.blocked_words w where w.in_text and w.word ~ '^[a-z]{4,}$'
$$;
create or replace function bg.clean(t text) returns text language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  select case when t is null or t = '' then t else coalesce(regexp_replace(t, bg.blocked_pattern(), '****', 'gi'), t) end
$$;

-- Cleans the named columns of a row as it is saved: create trigger ... execute function bg.clean_row('title', 'body')
create or replace function bg.clean_row() returns trigger language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
declare r jsonb := to_jsonb(new); col text; done jsonb := '{}';
begin
  foreach col in array tg_argv loop
    if r ->> col <> '' then done := done || jsonb_build_object(col, bg.clean(r ->> col)); end if;
  end loop;
  return jsonb_populate_record(new, done);
end $$;
-- Guides also have a line about each pick: [["Catan", "why"], ...]. The game's name stays, since it links to the game
create or replace function bg.clean_picks() returns trigger language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
begin
  new.picks := (select coalesce(jsonb_agg(case when jsonb_typeof(x -> 1) = 'string' then jsonb_set(x, '{1}', to_jsonb(bg.clean(x ->> 1))) else x end order by i), '[]') from jsonb_array_elements(new.picks) with ordinality as e(x, i));
  return new;
end $$;
-- What others see of a profile: the names and descriptions of lists, and the text of games a player added
create or replace function bg.clean_card() returns trigger language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
begin
  if jsonb_typeof(new.card -> 'lists') = 'array' then
    new.card := jsonb_set(new.card, '{lists}', (select coalesce(jsonb_agg(case when jsonb_typeof(x -> 2) = 'string' then jsonb_set(x, '{2}', to_jsonb(bg.clean(x ->> 2))) else x end order by i), '[]')
      from (select case when jsonb_typeof(x -> 0) = 'string' then jsonb_set(x, '{0}', to_jsonb(bg.clean(x ->> 0))) else x end as x, i from jsonb_array_elements(new.card -> 'lists') with ordinality as e(x, i)) y));
  end if;
  if jsonb_typeof(new.card -> 'customs') = 'array' then
    new.card := jsonb_set(new.card, '{customs}', (select coalesce(jsonb_agg(case when jsonb_typeof(x) = 'object' then x || jsonb_strip_nulls(jsonb_build_object('blurb', bg.clean(x ->> 'blurb'), 'maker', bg.clean(x ->> 'maker'))) else x end order by i), '[]') from jsonb_array_elements(new.card -> 'customs') with ordinality as e(x, i)));
  end if;
  return new;
end $$;

create or replace function bg.word_filter(p_on boolean) returns text language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
declare t record;
begin
  for t in select * from (values ('threads', '''title'', ''body'''), ('comments', '''body'''), ('messages', '''body'''), ('plays', '''review'''), ('events', '''title'', ''place'''), ('guides', '''title'', ''intro'''), ('updates', '''body'''), ('players', '''bio'', ''city''')) as v(tab, cols) loop
    execute format('drop trigger if exists clean_words on bg.%I', t.tab);
    if p_on then execute format('create trigger clean_words before insert or update of %s on bg.%I for each row execute function bg.clean_row(%s)', replace(t.cols, '''', ''), t.tab, t.cols); end if;
  end loop;
  drop trigger if exists clean_words_picks on bg.guides;
  drop trigger if exists clean_words_card on bg.players;
  if p_on then
    create trigger clean_words_picks before insert or update of picks on bg.guides for each row execute function bg.clean_picks();
    create trigger clean_words_card before insert or update of card on bg.players for each row execute function bg.clean_card();
  end if;
  return case when p_on then 'The word filter is on' else 'The word filter is off' end;
end $$;

create or replace function bg.clean_old() returns text language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
begin
  update bg.threads set body = body where bg.clean(title) <> title or bg.clean(body) <> body;
  update bg.comments set body = body where bg.clean(body) <> body;
  update bg.messages set body = body where bg.clean(body) <> body;
  update bg.plays set review = review where bg.clean(review) <> review;
  update bg.events set title = title where bg.clean(title) <> title or bg.clean(place) <> place;
  update bg.guides set intro = intro, picks = picks where bg.clean(title) <> title or bg.clean(intro) <> intro or bg.clean(picks::text) <> picks::text;
  update bg.updates set body = body where bg.clean(body) <> body;
  update bg.players set bio = bio, card = card where bg.clean(bio) <> bio or bg.clean(city) <> city or bg.clean(card ->> 'lists') <> card ->> 'lists' or bg.clean(card ->> 'customs') <> card ->> 'customs';
  return 'Older posts and profiles are clean';
end $$;

select bg.word_filter(true);
