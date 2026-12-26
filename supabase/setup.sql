-- Boardgamr database.
-- In Supabase: SQL Editor > New query > paste all of this > Run. It is safe to run again after an update.
--
-- How it is protected: every table lives in the private "bg" schema, which the website cannot read or write.
-- The site can only call the public.bg_... functions below, and each one checks who is asking.

create schema if not exists bg;
revoke all on schema bg from public;

-- ───────── Tables ─────────
create table if not exists bg.players (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  name_key text not null unique,
  color text not null default '#E35D45',
  bio text not null default '' check (char_length(bio) <= 160),
  city text not null default '' check (char_length(city) <= 80),
  is_public boolean not null default true,
  is_expert boolean not null default false,
  card jsonb not null default '{}',            -- what others can see: ranks, shelf, wins, points
  state jsonb not null default '{}',           -- only the player sees this
  rev integer not null default 0,
  referred_by uuid references bg.players (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists bg.friends (
  asker uuid not null references bg.players (id) on delete cascade,
  asked uuid not null references bg.players (id) on delete cascade,
  accepted boolean not null default false,
  at timestamptz not null default now(),
  primary key (asker, asked), check (asker <> asked)
);
create table if not exists bg.follows (
  player uuid not null references bg.players (id) on delete cascade,
  expert text not null check (char_length(expert) <= 40),
  primary key (player, expert)
);
create table if not exists bg.blocks (
  player uuid not null references bg.players (id) on delete cascade,
  blocked uuid not null references bg.players (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (player, blocked), check (player <> blocked)
);
create table if not exists bg.events (
  id text primary key check (id ~ '^e[0-9a-z]{6,40}$'),
  host uuid not null references bg.players (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  scope text not null default 'local' check (scope in ('local', 'global')),
  vis text not null default 'public' check (vis in ('public', 'friends', 'invite')),
  day date,
  time text not null default '' check (char_length(time) <= 40),
  place text not null default '' check (char_length(place) <= 160),
  price text not null default 'Free' check (char_length(price) <= 20),
  invited uuid[] not null default '{}',
  at timestamptz not null default now()
);
create table if not exists bg.answers (
  event text not null references bg.events (id) on delete cascade,
  player uuid not null references bg.players (id) on delete cascade,
  answer text not null check (answer in ('going', 'interested')),
  reminded boolean not null default false,
  primary key (event, player)
);
create table if not exists bg.threads (
  id text primary key check (id ~ '^t[0-9a-z]{6,40}$'),
  author uuid not null references bg.players (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  body text not null check (char_length(body) between 1 and 4000),
  at timestamptz not null default now()
);
create table if not exists bg.comments (
  id text primary key check (id ~ '^c[0-9a-z]{6,40}$'),
  key text not null check (key ~ '^(thread|guide|play)-[0-9a-z-]{1,60}$'),
  author uuid not null references bg.players (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  at timestamptz not null default now()
);
create index if not exists comments_key on bg.comments (key, at);
create table if not exists bg.likes (
  key text not null check (key ~ '^(guide|play)-[0-9a-z-]{1,60}$'),
  player uuid not null references bg.players (id) on delete cascade,
  primary key (key, player)
);
create table if not exists bg.plays (
  id text primary key check (id ~ '^p[0-9a-z]{6,40}$'),
  player uuid not null references bg.players (id) on delete cascade,
  game text not null check (char_length(game) between 1 and 200),
  played text not null default '' check (char_length(played) <= 20),
  players text[] not null default '{}',
  winner text not null default '' check (char_length(winner) <= 40),
  stars integer not null default 0 check (stars between 0 and 5),
  score text not null default '' check (char_length(score) <= 6),
  result text not null default '' check (char_length(result) <= 400),
  review text not null default '' check (char_length(review) <= 2000),
  vis text not null default 'public' check (vis in ('public', 'friends')),
  at timestamptz not null default now()
);
create index if not exists plays_at on bg.plays (at desc);
alter table bg.plays add column if not exists tags uuid[] not null default '{}';   -- players at the table with an account: the play shows in their journal too
create index if not exists plays_tags on bg.plays using gin (tags);
create table if not exists bg.messages (
  id text primary key check (id ~ '^m[0-9a-z]{6,40}$'),
  author uuid not null references bg.players (id) on delete cascade,
  to_player uuid references bg.players (id) on delete cascade,
  event text references bg.events (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  at timestamptz not null default now(),
  check ((to_player is null) <> (event is null))
);
create index if not exists messages_pm on bg.messages (to_player, at);
create index if not exists messages_event on bg.messages (event, at);
create table if not exists bg.guides (
  id text primary key check (id ~ '^u[0-9a-z]{6,40}$'),
  author uuid not null references bg.players (id) on delete cascade,
  pole text not null check (char_length(pole) <= 20),
  title text not null check (char_length(title) between 1 and 160),
  intro text not null check (char_length(intro) between 1 and 4000),
  photo text not null default '' check (char_length(photo) <= 600000 and (photo = '' or photo like 'data:image/jpeg;base64,%')),
  picks jsonb not null check (jsonb_typeof(picks) = 'array' and pg_column_size(picks) < 40000),
  at timestamptz not null default now()
);
create table if not exists bg.updates (
  id text primary key check (id ~ '^n[0-9a-z]{6,40}$'),
  author uuid not null references bg.players (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  at timestamptz not null default now()
);
-- The Boardgamr team can post as Boardgamr: see bg.make_team at the end
alter table bg.players add column if not exists full_name text not null default '' check (char_length(full_name) <= 60);
alter table bg.players add column if not exists full_open boolean not null default false;   -- false: only friends see the full name
alter table bg.players add column if not exists is_team boolean not null default false;
alter table bg.guides add column if not exists house boolean not null default false;
alter table bg.updates add column if not exists house boolean not null default false;
-- Read these three in Supabase: Table Editor > schema "bg"
create table if not exists bg.reports (
  id bigint generated always as identity primary key,
  reporter uuid references bg.players (id) on delete set null,
  about uuid references bg.players (id) on delete set null,
  kind text not null check (char_length(kind) <= 20),
  target text not null default '' check (char_length(target) <= 100),
  reason text not null check (char_length(reason) <= 60),
  note text not null default '' check (char_length(note) <= 1000),
  copy text not null default '',               -- what the reported item said at the time
  status text not null default 'new',
  at timestamptz not null default now()
);
create table if not exists bg.bugs (
  id bigint generated always as identity primary key,
  player uuid references bg.players (id) on delete set null,
  note text not null check (char_length(note) between 1 and 2000),
  page text not null default '' check (char_length(page) <= 200),
  device text not null default '' check (char_length(device) <= 400),
  errors text not null default '' check (char_length(errors) <= 4000),
  status text not null default 'new',
  at timestamptz not null default now()
);
create table if not exists bg.contact (
  id bigint generated always as identity primary key,
  player uuid references bg.players (id) on delete set null,
  name text not null default '' check (char_length(name) <= 80),
  email text not null check (char_length(email) between 3 and 200),
  body text not null check (char_length(body) between 1 and 4000),
  at timestamptz not null default now()
);
-- the reminder job's own key, the address emails come from, and where the site lives
create table if not exists bg.settings (name text primary key, value text not null);
insert into bg.settings values ('reminder_key', gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
create table if not exists bg.pace (who text not null, kind text not null, at timestamptz not null default now());
create index if not exists pace_who on bg.pace (who, kind, at);

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'bg' loop execute format('alter table bg.%I enable row level security', t); end loop;
end $$;

-- ───────── Helpers (private) ─────────
-- ───────── Display names ─────────
-- Two names are the same if only capitals, accents, spaces, punctuation or hidden characters differ,
-- or if one uses letters from another alphabet that look like ours
create or replace function bg.name_key(n text) returns text language sql immutable set search_path = bg, pg_catalog, pg_temp as $$
  select regexp_replace(translate(lower(regexp_replace(normalize(coalesce(n, ''), NFKD), '[\u0300-\u036f]', '', 'g')), 'аеорсухіјѕһԁο', 'aeopcyxijshdo'),
    '[\s\u0001-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u00bf\u034f\u061c\u115f\u1160\u180b-\u180e\u2000-\u206f\u3000-\u303f\u3164\ufe00-\ufe0f\ufeff\uffa0]', '', 'g')
$$;
-- Words nobody can use in a display name. Add your own: insert into bg.blocked_words values ('word');
create table if not exists bg.blocked_words (word text primary key);
alter table bg.blocked_words enable row level security;
insert into bg.blocked_words values ('fuck'), ('fucker'), ('fucking'), ('motherfucker'), ('shit'), ('shithead'), ('bullshit'), ('cunt'), ('bitch'), ('whore'), ('slut'), ('rapist'), ('nazi'), ('hitler'), ('nigger'), ('nigga'), ('faggot'), ('retard'), ('kike'), ('tranny') on conflict do nothing;
create or replace function bg.name_ok(n text) returns boolean language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  with x as (select bg.name_key(n) as k, translate(bg.name_key(n), '01345', 'oieas') as plain)
  select char_length(trim(coalesce(n, ''))) between 3 and 40
    and char_length(x.k) >= 2                                               -- not just punctuation
    and n !~ '[\u0001-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]'       -- nothing that breaks or reverses the line
    and x.plain not like '%boardgamr%'                                      -- ours
    and x.plain <> all (array['you', 'team', 'game', 'nobody', 'guest', 'player', 'anonymous', 'admin', 'administrator', 'mod', 'moderator', 'support', 'staff', 'official', 'system'])
    and not exists (select 1 from bg.blocked_words w where w.word = x.plain or w.word = any (regexp_split_to_array(translate(lower(normalize(n, NFKD)), '01345', 'oieas'), '[^a-z]+')))
  from x
$$;
-- the signed-in player; stops anyone who has no profile
create or replace function bg.me() returns uuid language plpgsql stable as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists (select 1 from bg.players where id = u) then raise exception 'signed_out'; end if;
  return u;
end $$;
create or replace function bg.is_team(u uuid) returns boolean language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  select exists (select 1 from bg.players where id = u and is_team)
$$;
create or replace function bg.is_friend(a uuid, b uuid) returns boolean language sql stable as $$
  select exists (select 1 from bg.friends where accepted and ((asker = a and asked = b) or (asker = b and asked = a)))
$$;
create or replace function bg.is_blocked(a uuid, b uuid) returns boolean language sql stable as $$
  select exists (select 1 from bg.blocks where (player = a and blocked = b) or (player = b and blocked = a))
$$;
create or replace function bg.sees_event(e bg.events, u uuid) returns boolean language sql stable as $$
  select coalesce(e.host = u, false) or (not coalesce(bg.is_blocked(e.host, u), false) and (e.vis = 'public'
    or (u is not null and ((e.vis = 'friends' and bg.is_friend(e.host, u)) or (e.vis = 'invite' and u = any (e.invited))))))
$$;
create or replace function bg.sees_play(p bg.plays, u uuid) returns boolean language sql stable as $$
  select coalesce(p.player = u, false) or (not coalesce(bg.is_blocked(p.player, u), false) and (
    (u is not null and bg.is_friend(p.player, u))
    or (p.vis = 'public' and (u is not null or p.review <> '') and exists (select 1 from bg.players x where x.id = p.player and x.is_public))))
$$;
create or replace function bg.in_chat(e text, u uuid) returns boolean language sql stable as $$
  select exists (select 1 from bg.events x where x.id = e and (x.host = u or (bg.sees_event(x, u) and exists (select 1 from bg.answers a where a.event = e and a.player = u and a.answer = 'going'))))
$$;
-- at most "most" of something in "span", so nobody can flood the site
create or replace function bg.slow(w text, k text, most integer, span interval) returns void language plpgsql as $$
begin
  delete from bg.pace where at < now() - interval '2 days';
  if (select count(*) from bg.pace where who = w and kind = k and at > now() - span) >= most then raise exception 'too_fast'; end if;
  insert into bg.pace (who, kind) values (w, k);
end $$;

-- ───────── Everything one visitor may see ─────────
create or replace function public.bg_world(p_rev integer default -1) returns jsonb
language plpgsql stable security definer set search_path = bg, pg_catalog, pg_temp as $$
declare
  u uuid := auth.uid();
  mine bg.players;
  out jsonb;
begin
  select * into mine from bg.players where id = u;
  if mine.id is null then u := null; end if;
  out := jsonb_build_object(
    'at', extract(epoch from now()) * 1000,
    'signedIn', auth.uid() is not null,
    'me', case when u is null then null else jsonb_build_object('id', u, 'name', mine.name, 'expert', mine.is_expert, 'team', mine.is_team, 'followers', (select count(*) from bg.follows f where f.expert = u::text), 'rev', mine.rev) end,
    'state', case when u is not null and mine.rev <> p_rev then mine.state end,
    'total', (select count(*) from bg.players)
  );
  out := out || jsonb_build_object(
    'players', coalesce((select jsonb_agg(x.j) from (
      select jsonb_build_object('id', p.id, 'name', p.name, 'full', case when u is not null and (p.full_open or bg.is_friend(p.id, u)) then p.full_name else '' end, 'color', p.color, 'bio', p.bio, 'city', case when u is null then '' else p.city end, 'expert', p.is_expert, 'public', p.is_public,
        'followers', (select count(*) from bg.follows f where f.expert = p.id::text and f.player is distinct from u),
        'follows', (select coalesce(jsonb_agg(f.expert), '[]') from bg.follows f where f.player = p.id),
        'pals', case when u is null then '[]'::jsonb else (select coalesce(jsonb_agg(q.id), '[]') from bg.players q where bg.is_friend(p.id, q.id) and (q.is_public or bg.is_friend(q.id, u) or q.id = u) and not bg.is_blocked(q.id, u)) end
      ) || p.card as j
      from bg.players p
      where p.id is distinct from u and not coalesce(bg.is_blocked(p.id, u), false)
        and (p.is_public or (u is not null and (bg.is_friend(p.id, u) or exists (select 1 from bg.friends f where f.asker = p.id and f.asked = u))))
      order by p.updated_at desc limit 500) x), '[]'),
    'hidden', coalesce((select jsonb_agg(jsonb_build_object('scores', p.card -> 'scores', 'points', p.card -> 'points')) from bg.players p
      where not p.is_public and p.id is distinct from u and not coalesce(bg.is_friend(p.id, u), false)), '[]'),
    'houseFollowers', (select count(*) from bg.follows f where f.expert = 'scoreboard' and f.player is distinct from u),
    'ratings', coalesce((select jsonb_object_agg(r.game, jsonb_build_object('r', r.r, 'n', r.n)) from (
      select x ->> 0 as game, round(avg((x ->> 2)::numeric), 2) as r, count(*) as n
      from bg.players p, jsonb_array_elements(case when jsonb_typeof(p.card -> 'ranked') = 'array' then p.card -> 'ranked' else '[]' end) x group by 1) r), '{}'),
    'facets', coalesce((select jsonb_object_agg(g.game, g.f) from (
      select f.game, jsonb_object_agg(f.k, jsonb_build_array(f.a, f.n)) as f from (
        select a.key as game, b.key as k, round(avg((b.value #>> '{}')::numeric), 2) as a, count(*) as n
        from bg.players p, jsonb_each(case when jsonb_typeof(p.card -> 'adv') = 'object' then p.card -> 'adv' else '{}' end) a, jsonb_each(a.value) b group by 1, 2) f group by 1) g), '{}'),
    'week', coalesce((select jsonb_object_agg(w.game, w.n) from (select game, count(*) as n from bg.plays where at > now() - interval '7 days' group by 1) w), '{}'),
    'events', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'host', e.host, 'hostName', h.name, 'title', e.title, 'scope', e.scope, 'vis', e.vis, 'date', e.day, 'time', e.time, 'place', e.place, 'price', e.price,
        'invited', case when e.host = u then to_jsonb(e.invited) else '[]' end,
        'mine', (select a.answer from bg.answers a where a.event = e.id and a.player = u),
        'going', (select count(*) from bg.answers a where a.event = e.id and a.answer = 'going' and a.player is distinct from u),
        'interested', (select count(*) from bg.answers a where a.event = e.id and a.answer = 'interested' and a.player is distinct from u),
        'who', case when u is null then '[]'::jsonb else coalesce((select jsonb_agg(a.player) from bg.answers a join bg.players q on q.id = a.player where a.event = e.id and a.answer = 'going' and a.player <> u and (q.is_public or bg.is_friend(q.id, u)) and not bg.is_blocked(q.id, u)), '[]') end
      ) order by e.day nulls last, e.at) from bg.events e join bg.players h on h.id = e.host where bg.sees_event(e, u) and (e.day is null or e.day >= current_date - 30)), '[]'),
    'threads', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', t.id, 'by', t.author, 'name', p.name, 'color', p.color, 'title', t.title, 'text', t.body, 'at', extract(epoch from t.at) * 1000) as j
      from bg.threads t join bg.players p on p.id = t.author where not coalesce(bg.is_blocked(t.author, u), false) order by t.at desc limit 100) x), '[]'),
    'comments', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', c.id, 'key', c.key, 'by', c.author, 'name', p.name, 'color', p.color, 'text', c.body, 'at', extract(epoch from c.at) * 1000) as j
      from bg.comments c join bg.players p on p.id = c.author
      where not coalesce(bg.is_blocked(c.author, u), false) and (c.key not like 'play-%' or exists (select 1 from bg.plays y where y.id = substr(c.key, 6) and bg.sees_play(y, u)))
      order by c.at desc limit 600) x), '[]'),
    'likes', coalesce((select jsonb_object_agg(l.key, l.n) from (select key, count(*) filter (where player is distinct from u) as n from bg.likes group by 1) l), '{}'),
    'liked', coalesce((select jsonb_agg(key) from bg.likes where player = u), '[]'),
    'plays', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', y.id, 'by', y.player, 'name', p.name, 'color', p.color, 'game', y.game, 'when', y.played,
        'players', case when u is null then '[]'::jsonb else to_jsonb(y.players) end, 'winner', case when u is null then '' else y.winner end,
        'stars', y.stars, 'score', y.score, 'result', case when u is null then '' else y.result end, 'review', y.review, 'vis', y.vis, 'at', extract(epoch from y.at) * 1000) as j
      from bg.plays y join bg.players p on p.id = y.player where y.player is distinct from u and bg.sees_play(y, u) order by y.at desc limit 400) x), '[]'),
    'tagged', case when u is null then '[]'::jsonb else coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', y.id, 'by', y.player, 'name', p.name, 'color', p.color, 'game', y.game, 'when', y.played, 'players', to_jsonb(y.players), 'winner', y.winner,
        'result', y.result, 'open', bg.sees_play(y, u), 'review', case when bg.sees_play(y, u) then y.review else '' end, 'at', extract(epoch from y.at) * 1000) as j
      from bg.plays y join bg.players p on p.id = y.player where y.tags @> array[u] and y.player <> u and not bg.is_blocked(y.player, u) order by y.at desc limit 300) x), '[]') end,
    'guides', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', g.id, 'by', case when g.house then 'scoreboard' else g.author::text end, 'name', case when g.house then 'Boardgamr' else p.name end, 'color', p.color, 'pole', g.pole, 'title', g.title, 'intro', g.intro, 'photo', g.photo, 'picks', g.picks, 'at', extract(epoch from g.at) * 1000) as j
      from bg.guides g join bg.players p on p.id = g.author where g.house or not coalesce(bg.is_blocked(g.author, u), false) order by g.at desc limit 40) x), '[]'),
    'updates', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', n.id, 'by', case when n.house then 'scoreboard' else n.author::text end, 'text', n.body, 'at', extract(epoch from n.at) * 1000) as j
      from bg.updates n where n.house or not coalesce(bg.is_blocked(n.author, u), false) order by n.at desc limit 100) x), '[]')
  );
  if u is not null then
    out := out || jsonb_build_object(
      'friends', coalesce((select jsonb_agg(case when asker = u then asked else asker end) from bg.friends where accepted and u in (asker, asked)), '[]'),
      'asksIn', coalesce((select jsonb_agg(asker) from bg.friends where not accepted and asked = u and not bg.is_blocked(asker, u)), '[]'),
      'asksOut', coalesce((select jsonb_agg(asked) from bg.friends where not accepted and asker = u), '[]'),
      'follows', coalesce((select jsonb_agg(expert) from bg.follows where player = u), '[]'),
      'blocked', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name)) from bg.blocks b join bg.players p on p.id = b.blocked where b.player = u), '[]'),
      'referrals', coalesce((select jsonb_agg(jsonb_build_object('name', p.name, 'state', case when jsonb_array_length(coalesce(p.card -> 'ranked', '[]')) >= 3 then 'joined' else 'waiting' end)) from bg.players p where p.referred_by = u), '[]'),
      'messages', coalesce((select jsonb_agg(x.j order by x.at) from (select m.at, jsonb_build_object('id', m.id, 'chat', case when m.event is not null then 'ev-' || m.event when m.author = u then 'pm-' || m.to_player else 'pm-' || m.author end,
          'by', m.author, 'name', p.name, 'text', m.body, 'at', extract(epoch from m.at) * 1000) as j
        from bg.messages m join bg.players p on p.id = m.author
        where not bg.is_blocked(m.author, u) and (m.author = u or m.to_player = u or m.event is not null) and (m.event is null or bg.in_chat(m.event, u))
          and (m.event is not null or not bg.is_blocked(m.to_player, u))
        order by m.at desc limit 500) x), '[]')
    );
  end if;
  return out;
end $$;

-- ───────── Your own profile and data ─────────
-- A full name as it is kept: one line, up to 60 characters, and empty if it uses our name or a blocked word
create or replace function bg.full_name(n text) returns text language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  with x as (select left(trim(regexp_replace(regexp_replace(coalesce(n, ''), '[\u0001-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]', '', 'g'), '\s+', ' ', 'g')), 60) as v)
  select case when translate(bg.name_key(x.v), '01345', 'oieas') like '%boardgamr%'
    or exists (select 1 from bg.blocked_words w where w.word = any (regexp_split_to_array(translate(lower(normalize(x.v, NFKD)), '01345', 'oieas'), '[^a-z]+'))) then '' else x.v end
  from x
$$;

create or replace function public.bg_name_free(p_name text) returns boolean
language sql stable security definer set search_path = bg, pg_catalog, pg_temp as $$
  select bg.name_ok(p_name) and not exists (select 1 from bg.players where name_key = bg.name_key(p_name) and id is distinct from auth.uid())
$$;

create or replace function public.bg_save(p_state jsonb, p_card jsonb, p_rev integer, p_from text default '') returns jsonb
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare
  u uuid := auth.uid();
  old bg.players;
  n text := regexp_replace(trim(coalesce(p_card ->> 'name', '')), '\s+', ' ', 'g');
  c jsonb;
begin
  if u is null then raise exception 'signed_out'; end if;
  if char_length(n) not between 1 and 40 then raise exception 'bad_name'; end if;
  if octet_length(p_state::text) > 3000000 or octet_length(p_card::text) > 400000 then raise exception 'too_big'; end if;
  select * into old from bg.players where id = u for update;
  if not public.bg_name_free(n) then raise exception 'name_taken'; end if;
  if old.id is not null and old.rev <> p_rev then return jsonb_build_object('conflict', true, 'rev', old.rev, 'state', old.state); end if;
  c := jsonb_strip_nulls(jsonb_build_object('scores', p_card -> 'scores', 'ranked', p_card -> 'ranked', 'adv', p_card -> 'adv', 'owned', p_card -> 'owned', 'top3', p_card -> 'top3', 'wins', p_card -> 'wins', 'best', p_card -> 'best',
    'lists', p_card -> 'lists', 'customs', p_card -> 'customs', 'points', p_card -> 'points', 'plays', p_card -> 'plays', 'count', p_card -> 'count'));
  -- star scores have to be real star scores, since everyone's average uses them
  if exists (select 1 from jsonb_array_elements(coalesce(c -> 'ranked', '[]')) x where jsonb_typeof(x) <> 'array' or (x ->> 0) is null or (x ->> 2)::numeric not between 0 and 5) then raise exception 'bad_card'; end if;
  if exists (select 1 from jsonb_each(coalesce(c -> 'adv', '{}')) a, jsonb_each(a.value) b where (b.value #>> '{}')::numeric not between 1 and 5) then raise exception 'bad_card'; end if;
  if jsonb_typeof(coalesce(c -> 'scores', '[0,0,0,0,0]')) <> 'array' or jsonb_typeof(coalesce(c -> 'points', '0')) <> 'number' then raise exception 'bad_card'; end if;
  if old.id is null then
    insert into bg.players (id, name, name_key, color, bio, city, is_public, card, state, rev, referred_by)
    values (u, n, bg.name_key(n), coalesce(substring(p_card ->> 'color' from '^#[0-9A-Fa-f]{6}$'), '#E35D45'), left(coalesce(p_card ->> 'bio', ''), 160), left(coalesce(p_card ->> 'city', ''), 80),
      coalesce((p_card ->> 'public')::boolean, true), c, p_state, 1, (select id from bg.players where name_key = bg.name_key(replace(coalesce(p_from, ''), '-', ' ')) and id <> u));
    insert into bg.follows (player, expert) values (u, 'scoreboard') on conflict do nothing;
    update bg.players set full_name = bg.full_name(p_card ->> 'full'), full_open = coalesce((p_card ->> 'fullOpen')::boolean, false) where id = u;
    return jsonb_build_object('rev', 1);
  end if;
  update bg.players set full_name = bg.full_name(p_card ->> 'full'), full_open = coalesce((p_card ->> 'fullOpen')::boolean, false), name = n, name_key = bg.name_key(n), color = coalesce(substring(p_card ->> 'color' from '^#[0-9A-Fa-f]{6}$'), color), bio = left(coalesce(p_card ->> 'bio', ''), 160), city = left(coalesce(p_card ->> 'city', ''), 80),
    is_public = coalesce((p_card ->> 'public')::boolean, true), card = c, state = p_state, rev = old.rev + 1, updated_at = now() where id = u;
  return jsonb_build_object('rev', old.rev + 1);
end $$;

create or replace function public.bg_delete_me() returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := auth.uid(); other uuid := (select id from bg.players where is_team and id <> auth.uid() limit 1);
begin
  if u is null then raise exception 'signed_out'; end if;
  -- what Boardgamr posted stays, under another team member
  if other is not null then update bg.guides set author = other where author = u and house; update bg.updates set author = other where author = u and house; end if;
  delete from auth.users where id = u;      -- everything they wrote goes with it
end $$;

-- ───────── Friends, follows, blocks ─────────
create or replace function public.bg_friend(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if not p_on then delete from bg.friends where (asker = u and asked = p_id) or (asker = p_id and asked = u); return; end if;
  if p_id = u or bg.is_blocked(u, p_id) or not exists (select 1 from bg.players where id = p_id) then raise exception 'not_found'; end if;
  if exists (select 1 from bg.friends where asker = p_id and asked = u) then update bg.friends set accepted = true where asker = p_id and asked = u; return; end if;
  if exists (select 1 from bg.friends where asker = u and asked = p_id) then return; end if;
  perform bg.slow(u::text, 'friend', 40, interval '1 day');
  insert into bg.friends (asker, asked) values (u, p_id);
end $$;
create or replace function public.bg_friend_accept(p_id uuid) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  update bg.friends set accepted = true where asker = p_id and asked = u and not bg.is_blocked(u, p_id);
  if not found then raise exception 'not_found'; end if;
end $$;
create or replace function public.bg_follow(p_expert text, p_on boolean) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if not p_on then delete from bg.follows where player = u and expert = p_expert; return; end if;
  if p_expert <> 'scoreboard' and not exists (select 1 from bg.players where id::text = p_expert and is_expert and not bg.is_blocked(id, u)) then raise exception 'not_found'; end if;
  insert into bg.follows values (u, p_expert) on conflict do nothing;
end $$;
create or replace function public.bg_block(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if not p_on then delete from bg.blocks where player = u and blocked = p_id; return; end if;
  insert into bg.blocks (player, blocked) values (u, p_id) on conflict do nothing;
  delete from bg.friends where (asker = u and asked = p_id) or (asker = p_id and asked = u);
  delete from bg.follows where (player = u and expert = p_id::text) or (player = p_id and expert = u::text);
  -- they leave each other's events
  delete from bg.answers a using bg.events e where a.event = e.id and ((e.host = u and a.player = p_id) or (e.host = p_id and a.player = u));
  update bg.events set invited = array_remove(invited, p_id) where host = u;
  update bg.events set invited = array_remove(invited, u) where host = p_id;
end $$;

-- ───────── Events ─────────
create or replace function public.bg_event_save(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); who uuid[];
begin
  if exists (select 1 from bg.events where id = p ->> 'id' and host <> u) then raise exception 'not_yours'; end if;
  if not exists (select 1 from bg.events where id = p ->> 'id') then perform bg.slow(u::text, 'event', 10, interval '1 day'); end if;
  select coalesce(array_agg(x::uuid), '{}') into who from jsonb_array_elements_text(coalesce(p -> 'invited', '[]')) x where bg.is_friend(x::uuid, u);
  insert into bg.events (id, host, title, scope, vis, day, time, place, price, invited)
  values (p ->> 'id', u, p ->> 'title', p ->> 'scope', p ->> 'vis', nullif(p ->> 'date', '')::date, coalesce(p ->> 'time', ''), coalesce(p ->> 'place', ''), coalesce(p ->> 'price', 'Free'), who)
  on conflict (id) do update set title = excluded.title, scope = excluded.scope, vis = excluded.vis, day = excluded.day, time = excluded.time, place = excluded.place, price = excluded.price, invited = excluded.invited;
  insert into bg.answers (event, player, answer) values (p ->> 'id', u, 'going') on conflict (event, player) do nothing;
end $$;
create or replace function public.bg_event_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
begin delete from bg.events where id = p_id and host = bg.me(); end $$;
create or replace function public.bg_event_answer(p_id text, p_answer text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if not exists (select 1 from bg.events e where e.id = p_id and bg.sees_event(e, u)) then raise exception 'not_found'; end if;
  if coalesce(p_answer, '') = '' then delete from bg.answers where event = p_id and player = u; return; end if;
  insert into bg.answers (event, player, answer) values (p_id, u, p_answer) on conflict (event, player) do update set answer = excluded.answer;
end $$;

-- ───────── Messages ─────────
create or replace function public.bg_message(p_id text, p_chat text, p_body text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); other uuid; ev text;
begin
  if exists (select 1 from bg.messages where id = p_id) then return; end if;
  if p_chat like 'pm-%' then
    other := substr(p_chat, 4)::uuid;
    if not bg.is_friend(u, other) or bg.is_blocked(u, other) then raise exception 'not_friends'; end if;
  elsif p_chat like 'ev-%' then
    ev := substr(p_chat, 4);
    if not bg.in_chat(ev, u) then raise exception 'not_going'; end if;
  else raise exception 'not_found'; end if;
  perform bg.slow(u::text, 'message', 30, interval '1 minute');
  insert into bg.messages (id, author, to_player, event, body) values (p_id, u, other, ev, trim(p_body));
end $$;

-- ───────── Forum, comments, likes, plays, guides ─────────
create or replace function public.bg_thread_save(p_id text, p_title text, p_body text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if exists (select 1 from bg.threads where id = p_id) then return; end if;
  perform bg.slow(u::text, 'thread', 10, interval '1 hour');
  insert into bg.threads (id, author, title, body) values (p_id, u, trim(p_title), trim(p_body));
end $$;
create or replace function public.bg_thread_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
begin
  delete from bg.threads where id = p_id and author = bg.me();
  if found then delete from bg.comments where key = 'thread-' || p_id; end if;
end $$;
create or replace function public.bg_comment_save(p_id text, p_key text, p_body text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); owner uuid;
begin
  if exists (select 1 from bg.comments where id = p_id) then return; end if;
  if p_key like 'play-%' then
    if not exists (select 1 from bg.plays y where y.id = substr(p_key, 6) and bg.sees_play(y, u)) then raise exception 'not_found'; end if;
  elsif p_key like 'thread-%' then
    select author into owner from bg.threads where id = substr(p_key, 8);
    if owner is null or bg.is_blocked(owner, u) then raise exception 'not_found'; end if;
  elsif p_key like 'guide-u%' then
    select case when house then u else author end into owner from bg.guides where id = substr(p_key, 7);
    if owner is null or bg.is_blocked(owner, u) then raise exception 'not_found'; end if;
  end if;
  perform bg.slow(u::text, 'comment', 20, interval '1 minute');
  insert into bg.comments (id, key, author, body) values (p_id, p_key, u, trim(p_body));
end $$;
create or replace function public.bg_comment_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
begin delete from bg.comments where id = p_id and author = bg.me(); end $$;
create or replace function public.bg_like(p_key text, p_on boolean) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if not p_on then delete from bg.likes where key = p_key and player = u; return; end if;
  if p_key like 'play-%' and not exists (select 1 from bg.plays y where y.id = substr(p_key, 6) and bg.sees_play(y, u)) then raise exception 'not_found'; end if;
  insert into bg.likes values (p_key, u) on conflict do nothing;
end $$;
-- The accounts behind the names at a table: people the logger can see, and who have not blocked them
create or replace function bg.at_table(u uuid, names text[]) returns uuid[] language sql stable set search_path = bg, pg_catalog, pg_temp as $$
  select coalesce(array_agg(x.id), '{}') from bg.players x
  where x.id <> u and x.name = any (names) and (x.is_public or bg.is_friend(x.id, u)) and not bg.is_blocked(x.id, u)
$$;
create or replace function public.bg_play_save(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); isnew boolean := not exists (select 1 from bg.plays where id = p ->> 'id');
begin
  if exists (select 1 from bg.plays where id = p ->> 'id' and player <> u) then raise exception 'not_yours'; end if;
  if isnew then perform bg.slow(u::text, 'play', 200, interval '1 day'); end if;
  insert into bg.plays (id, player, game, played, players, winner, stars, score, result, review, vis)
  values (p ->> 'id', u, p ->> 'game', coalesce(p ->> 'when', ''), (select coalesce(array_agg(left(x, 40)), '{}') from (select x from jsonb_array_elements_text(coalesce(p -> 'players', '[]')) x limit 30) y), coalesce(p ->> 'winner', ''),
    coalesce((p ->> 'stars')::integer, 0), coalesce(p ->> 'score', ''), left(coalesce(p ->> 'result', ''), 400), left(coalesce(p ->> 'review', ''), 2000), coalesce(p ->> 'vis', 'public'))
  on conflict (id) do update set game = excluded.game, played = excluded.played, players = excluded.players, winner = excluded.winner, stars = excluded.stars, score = excluded.score, result = excluded.result, review = excluded.review, vis = excluded.vis;
  -- only when it is first logged, so that someone who took it out of their journal stays out
  if isnew then update bg.plays set tags = bg.at_table(u, players) where id = p ->> 'id'; end if;
end $$;
create or replace function public.bg_play_untag(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin update bg.plays set tags = array_remove(tags, u) where id = p_id; end $$;
create or replace function public.bg_play_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
begin
  delete from bg.plays where id = p_id and player = bg.me();
  if found then delete from bg.comments where key = 'play-' || p_id; delete from bg.likes where key = 'play-' || p_id; end if;
end $$;
create or replace function public.bg_guide_save(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); h boolean := coalesce((p ->> 'house')::boolean, false);
begin
  if exists (select 1 from bg.guides where id = p ->> 'id') then return; end if;
  if h and not bg.is_team(u) then raise exception 'not_team'; end if;
  perform bg.slow(u::text, 'guide', case when h then 20 else 5 end, interval '1 day');
  insert into bg.guides (id, author, pole, title, intro, photo, picks, house) values (p ->> 'id', u, p ->> 'pole', p ->> 'title', p ->> 'intro', coalesce(p ->> 'photo', ''), p -> 'picks', h);
end $$;
create or replace function public.bg_guide_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  delete from bg.guides where id = p_id and case when house then bg.is_team(u) else author = u end;
  if found then delete from bg.comments where key = 'guide-' || p_id; delete from bg.likes where key = 'guide-' || p_id; end if;
end $$;

-- ───────── Experts ─────────
create or replace function public.bg_update_post(p_id text, p_body text, p_house boolean) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin
  if exists (select 1 from bg.updates where id = p_id) then return; end if;
  if p_house then
    if not bg.is_team(u) then raise exception 'not_team'; end if;
    if (select count(*) from bg.updates where house and at > now() - interval '1 day') >= 3 then raise exception 'three_a_day'; end if;
  else
    if not exists (select 1 from bg.players where id = u and is_expert) then raise exception 'not_expert'; end if;
    if exists (select 1 from bg.updates where author = u and not house and at > now() - interval '1 day') then raise exception 'one_a_day'; end if;
  end if;
  insert into bg.updates (id, author, body, house) values (p_id, u, trim(p_body), p_house);
end $$;
create or replace function public.bg_update_post(p_id text, p_body text) returns void
language sql security definer set search_path = bg, pg_catalog, pg_temp as $$ select public.bg_update_post(p_id, p_body, false) $$;
create or replace function public.bg_update_delete(p_id text) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me();
begin delete from bg.updates where id = p_id and case when house then bg.is_team(u) else author = u end; end $$;

-- ───────── Reports, bugs, contact ─────────
create or replace function public.bg_report(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := bg.me(); k text := p ->> 'kind'; t text := coalesce(p ->> 'target', ''); who uuid; said text := '';
begin
  perform bg.slow(u::text, 'report', 20, interval '1 day');
  if k = 'player' then select id, name || E'\n' || bio into who, said from bg.players where id::text = t;
  elsif k = 'thread' then select author, title || E'\n' || body into who, said from bg.threads where id = t;
  elsif k = 'comment' then select author, body into who, said from bg.comments where id = t;
  elsif k = 'play' then select player, game || E'\n' || review into who, said from bg.plays where id = t;
  elsif k = 'guide' then select author, title || E'\n' || intro into who, said from bg.guides where id = t;
  elsif k = 'event' then select host, title || E'\n' || place into who, said from bg.events where id = t;
  -- a private message can only be reported by someone who received it
  elsif k = 'message' then select author, body into who, said from bg.messages m where m.id = t and (m.to_player = u or (m.event is not null and bg.in_chat(m.event, u)));
  end if;
  if who is null then raise exception 'not_found'; end if;
  insert into bg.reports (reporter, about, kind, target, reason, note, copy) values (u, who, k, t, p ->> 'reason', coalesce(p ->> 'note', ''), coalesce(said, ''));
end $$;
create or replace function public.bg_bug(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := (select id from bg.players where id = auth.uid());
begin
  if u is null then perform bg.slow('visitors', 'bug', 60, interval '1 hour'); else perform bg.slow(u::text, 'bug', 30, interval '1 day'); end if;
  insert into bg.bugs (player, note, page, device, errors) values (u, left(p ->> 'note', 2000), left(coalesce(p ->> 'page', ''), 200), left(coalesce(p ->> 'device', ''), 400), left(coalesce(p ->> 'errors', ''), 4000));
end $$;
create or replace function public.bg_contact(p jsonb) returns void
language plpgsql security definer set search_path = bg, pg_catalog, pg_temp as $$
declare u uuid := (select id from bg.players where id = auth.uid());
begin
  if u is null then perform bg.slow('visitors', 'contact', 30, interval '1 hour'); else perform bg.slow(u::text, 'contact', 10, interval '1 day'); end if;
  insert into bg.contact (player, name, email, body) values (u, left(coalesce(p ->> 'name', ''), 80), left(p ->> 'email', 200), left(p ->> 'body', 4000));
end $$;

-- ───────── Event reminder emails (used only by the event-reminders function) ─────────
drop function if exists public.bg_reminders_due();   -- its columns changed
create function public.bg_reminders_due() returns table (event text, player uuid, email text, name text, title text, time_text text, place text, host text, answer text, lang text)
language sql stable security definer set search_path = bg, pg_catalog, pg_temp as $$
  select e.id, p.id, a.email::text, p.name, e.title, e.time, e.place, h.name, w.answer, case when p.state #>> '{profile,lang}' = 'fr' then 'fr' else 'en' end
  from bg.events e join bg.answers w on w.event = e.id join bg.players p on p.id = w.player join bg.players h on h.id = e.host join auth.users a on a.id = p.id
  where e.day = (now() at time zone 'America/Toronto')::date and not w.reminded and a.email is not null
    and coalesce((p.state #>> '{profile,eventReminders}')::boolean, true) and bg.sees_event(e, p.id)
  limit 250
$$;
create or replace function public.bg_reminder_sent(p_event text, p_player uuid) returns void
language sql security definer set search_path = bg, pg_catalog, pg_temp as $$ update bg.answers set reminded = true where event = p_event and player = p_player $$;

create or replace function public.bg_reminder_settings() returns jsonb
language sql stable security definer set search_path = bg, pg_catalog, pg_temp as $$
  select jsonb_build_object('key', (select value from bg.settings where name = 'reminder_key'), 'sender', (select value from bg.settings where name = 'sender'), 'site', (select value from bg.settings where name = 'site'),
    'welcome_sender', (select value from bg.settings where name = 'welcome_sender'))
$$;

-- ───────── Welcome email (used only by the welcome-email function; supabase/welcome.sql turns it on) ─────────
-- One row per new player, added when they pick a display name. Players from before this existed have none, so they are never emailed.
create table if not exists bg.welcomes (
  player uuid primary key references bg.players (id) on delete cascade,
  at timestamptz not null default now(),
  tries integer not null default 0,
  tried_at timestamptz,
  sent_at timestamptz
);
create or replace function bg.welcome_queue() returns trigger language plpgsql as $$
begin
  insert into bg.welcomes (player) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists welcome_queue on bg.players;
create trigger welcome_queue after insert on bg.players for each row execute function bg.welcome_queue();

-- hands each waiting email to one run at a time; one that failed comes back after ten minutes, five times at most
drop function if exists public.bg_welcome_claim();   -- its columns changed
create function public.bg_welcome_claim() returns table (player uuid, email text, name text, lang text)
language sql volatile security definer set search_path = bg, pg_catalog, pg_temp as $$
  with mine as (
    update bg.welcomes set tries = tries + 1, tried_at = now() where player in (
      select w.player from bg.welcomes w where w.sent_at is null and w.tries < 5 and w.at > now() - interval '2 days' and (w.tried_at is null or w.tried_at < now() - interval '10 minutes')
      order by w.at limit 50 for update skip locked)
    returning welcomes.player)
  select p.id, a.email::text, p.name, case when p.state #>> '{profile,lang}' = 'fr' then 'fr' else 'en' end from mine m join bg.players p on p.id = m.player join auth.users a on a.id = p.id where a.email is not null
$$;
create or replace function public.bg_welcome_sent(p_player uuid) returns void
language sql security definer set search_path = bg, pg_catalog, pg_temp as $$ update bg.welcomes set sent_at = now() where player = p_player $$;

-- ───────── For you, in the SQL editor ─────────
-- Make someone an expert:   select bg.make_expert('Their display name');
-- Undo it:                  select bg.make_expert('Their display name', false);
create or replace function bg.make_expert(p_name text, p_on boolean default true) returns text language plpgsql as $$
begin
  update bg.players set is_expert = p_on, updated_at = now() where name_key = bg.name_key(p_name);
  return case when found then p_name || case when p_on then ' is now an expert' else ' is no longer an expert' end else 'No player has that name' end;
end $$;

-- Let someone post as Boardgamr:   select bg.make_team('Their display name');       (add ", false" to undo it)
create or replace function bg.make_team(p_name text, p_on boolean default true) returns text language plpgsql set search_path = bg, pg_catalog, pg_temp as $$
begin
  update bg.players set is_team = p_on, updated_at = now() where name_key = bg.name_key(p_name);
  return case when found then p_name || case when p_on then ' can now post as Boardgamr' else ' can no longer post as Boardgamr' end else 'No player has that name' end;
end $$;

-- ───────── Fixed search path for the private helpers ─────────
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'bg' loop
    execute format('alter function %s set search_path = bg, pg_catalog, pg_temp', f.sig);
  end loop;
end $$;

-- ───────── Who may call what ─────────
do $$ declare f record; open_to_all text[] := array['bg_world', 'bg_name_free', 'bg_bug', 'bg_contact']; server_only text[] := array['bg_reminders_due', 'bg_reminder_sent', 'bg_reminder_settings', 'bg_welcome_claim', 'bg_welcome_sent'];
begin
  for f in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'bg\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname = any (server_only) then execute format('grant execute on function %s to service_role', f.sig);
    elsif f.proname = any (open_to_all) then execute format('grant execute on function %s to anon, authenticated', f.sig);
    else execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
end $$;
notify pgrst, 'reload schema';
