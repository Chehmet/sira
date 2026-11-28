begin;

create schema if not exists sira_private;
revoke all on schema sira_private from public, anon, authenticated;

create table if not exists sira_private.rooms (
  code text primary key check (code ~ '^[A-F0-9]{8}$'),
  host uuid not null references auth.users(id) on delete cascade,
  title jsonb not null,
  questions jsonb not null,
  phase text not null default 'lobby' check (phase in ('lobby', 'question', 'reveal', 'finished')),
  round integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '6 hours')
);

create table if not exists sira_private.players (
  code text not null references sira_private.rooms(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 24),
  joined_at timestamptz not null default now(),
  primary key (code, user_id)
);

create unique index if not exists sira_unique_nickname on sira_private.players (code, lower(nickname));

create table if not exists sira_private.answers (
  code text not null,
  user_id uuid not null,
  round integer not null check (round between 0 and 98),
  choice smallint not null check (choice between 0 and 3),
  correct boolean not null,
  primary key (code, user_id, round),
  foreign key (code, user_id) references sira_private.players(code, user_id) on delete cascade
);

alter table sira_private.rooms add column if not exists opened_at timestamptz;
alter table sira_private.rooms add column if not exists advance_at timestamptz;
alter table sira_private.answers add column if not exists speed_bonus integer not null default 0
  check (speed_bonus between 0 and 20);

update sira_private.rooms set advance_at = clock_timestamp() + interval '15 seconds'
where phase = 'reveal' and expires_at > now() and advance_at is null;

alter table sira_private.rooms enable row level security;
alter table sira_private.players enable row level security;
alter table sira_private.answers enable row level security;

create or replace function sira_private.user_id(p_permanent boolean default false)
returns uuid language plpgsql stable set search_path = '' as $$
declare caller uuid := auth.uid();
begin
  if caller is null or (p_permanent and coalesce(auth.jwt()->>'is_anonymous', 'false') = 'true') then
    raise exception 'sign_in_required';
  end if;
  return caller;
end;
$$;

create or replace function sira_private.valid_pair(v jsonb, max_chars integer)
returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'array' then
    jsonb_array_length(v) = 2 and jsonb_typeof(v->0) = 'string' and
    jsonb_typeof(v->1) = 'string' and char_length(v->>0) between 1 and max_chars and
    char_length(v->>1) between 0 and max_chars
  else false end;
$$;

create or replace function public.sq_create_room(p_title jsonb, p_questions jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id(true);
  question jsonb;
  choice jsonb;
  proof jsonb;
  code_candidate text;
begin
  if not sira_private.valid_pair(p_title,150) or jsonb_typeof(p_questions) is distinct from 'array'
     or pg_column_size(p_questions) > 196000 then raise exception 'invalid_questions'; end if;
  if jsonb_array_length(p_questions) not between 1 and 70 then raise exception 'invalid_questions'; end if;
  for question in select value from jsonb_array_elements(p_questions)
  loop
    if jsonb_typeof(question) is distinct from 'object' or
       not sira_private.valid_pair(question->'prompt',500) or
       jsonb_typeof(question->'options') is distinct from 'array' or
       jsonb_typeof(question->'answer') is distinct from 'number'
      then raise exception 'invalid_questions'; end if;
    if jsonb_array_length(question->'options') <> 4 or
       coalesce(question->>'answer','') !~ '^[0-3]$'
      then raise exception 'invalid_questions'; end if;
    for choice in select value from jsonb_array_elements(question->'options')
    loop
      if not sira_private.valid_pair(choice,280) then raise exception 'invalid_questions'; end if;
    end loop;
    if (select count(distinct lower(val->>0)) from jsonb_array_elements(question->'options') as o(val)) <> 4
      then raise exception 'invalid_questions'; end if;
    if jsonb_typeof(question->'review') is distinct from 'array' or
       jsonb_typeof(question->'refs') is distinct from 'array' then raise exception 'invalid_questions'; end if;
    if jsonb_array_length(question->'review') <> 2 or
       coalesce(length(question->'review'->>0),0) > 2000 or coalesce(length(question->'review'->>1),0) > 2000 or
       jsonb_array_length(question->'refs') > 8 then raise exception 'invalid_questions'; end if;
    for proof in select value from jsonb_array_elements(question->'refs')
    loop
      if not sira_private.valid_pair(proof->'label',120) or
         coalesce(proof->>'url','') !~ '^https://(quran[.]com/[0-9]+(/[0-9]+(-[0-9]+)?)?|sunnah[.]com/(bukhari|muslim):[0-9]+[a-z]?|hadithunlocked[.]com/ibnhisham:[0-9]+)$' then
        raise exception 'invalid_questions';
      end if;
    end loop;
  end loop;
  perform pg_advisory_xact_lock(hashtext(caller::text));
  if (select count(*) from sira_private.rooms
      where host = caller and phase <> 'finished' and expires_at > now()) >= 6 then
    raise exception 'room_limit';
  end if;
  loop
    code_candidate := upper(left(replace(gen_random_uuid()::text, '-', ''), 8));
    insert into sira_private.rooms(code, host, title, questions) values (code_candidate, caller, p_title, p_questions)
    on conflict do nothing;
    if found then return code_candidate; end if;
  end loop;
end;
$$;

create or replace function public.sq_join_room(p_code text, p_nickname text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id();
  game sira_private.rooms%rowtype;
  display text := btrim(p_nickname);
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now() for update;
  if not found then raise exception 'room_unavailable'; end if;
  if game.host = caller then return true; end if;
  if exists (select 1 from sira_private.players where code = game.code and user_id = caller) then return true; end if;
  if game.phase <> 'lobby' then raise exception 'game_started'; end if;
  if display is null or char_length(display) not between 1 and 24 or display ~ '[[:cntrl:]]' then
    raise exception 'invalid_nickname';
  end if;
  if (select count(*) from sira_private.players where code = game.code) >= 60 then raise exception 'room_full'; end if;
  insert into sira_private.players(code, user_id, nickname) values (game.code, caller, display);
  return true;
exception when unique_violation then raise exception 'nickname_taken';
end;
$$;

create or replace function sira_private.after_reveal(p_code text)
returns void language sql set search_path = '' as $$
  update sira_private.rooms
  set phase = case when round + 1 >= jsonb_array_length(questions) then 'finished' else 'question' end,
      round = least(round + 1, jsonb_array_length(questions) - 1),
      expires_at = case when round + 1 >= jsonb_array_length(questions)
                       then clock_timestamp() + interval '7 days' else expires_at end,
      opened_at = clock_timestamp(), advance_at = null
  where code = p_code and phase = 'reveal'
    and (advance_at is null or advance_at <= clock_timestamp());
$$;

create or replace function public.sq_advance_room(p_code text, p_phase text, p_round integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id(true);
  game sira_private.rooms%rowtype;
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now() for update;
  if not found or caller <> game.host then raise exception 'room_unavailable'; end if;
  if game.phase is distinct from p_phase or game.round is distinct from p_round then return false; end if;
  case game.phase
    when 'lobby' then
      if not exists (select 1 from sira_private.players where code = game.code) then raise exception 'no_players'; end if;
      update sira_private.rooms set phase = 'question', opened_at = clock_timestamp(), advance_at = null
        where code = game.code;
    when 'question' then
      update sira_private.rooms set phase = 'reveal', advance_at = clock_timestamp() + interval '15 seconds'
        where code = game.code;
    when 'reveal' then
      if game.advance_at > clock_timestamp() then return false; end if;
      perform sira_private.after_reveal(game.code);
    else return false;
  end case;
  return true;
end;
$$;

create or replace function public.sq_answer(p_code text, p_round integer, p_choice integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id();
  game sira_private.rooms%rowtype;
  question jsonb;
  received_at timestamptz := statement_timestamp();
  is_correct boolean;
  bonus integer;
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now() for update;
  if not found or not exists (select 1 from sira_private.players where code = game.code and user_id = caller) then
    raise exception 'room_unavailable';
  end if;
  if game.phase <> 'question' or p_round is distinct from game.round then raise exception 'round_closed'; end if;
  if p_choice is null or p_choice not between 0 and 3 then raise exception 'invalid_selection'; end if;
  question := game.questions->game.round;
  is_correct := p_choice = (question->>'answer')::integer;
  bonus := case when is_correct and game.opened_at is not null then greatest(0, 20 -
    floor(20 * greatest(0, extract(epoch from received_at - game.opened_at)) / 30)::integer) else 0 end;
  insert into sira_private.answers as a (code, user_id, round, choice, correct, speed_bonus)
  values (game.code, caller, game.round, p_choice, is_correct, bonus)
  on conflict (code, user_id, round) do update
    set choice = excluded.choice, correct = excluded.correct, speed_bonus = excluded.speed_bonus
    where a.choice <> excluded.choice;
  if (select count(*) from sira_private.answers where code = game.code and round = game.round) =
     (select count(*) from sira_private.players where code = game.code) then
    update sira_private.rooms set phase = 'reveal', advance_at = clock_timestamp() + interval '15 seconds'
      where code = game.code;
  end if;
  return p_choice;
end;
$$;

create or replace function sira_private.distribution(p_code text, p_round integer, p_question jsonb)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'round', p_round, 'answer', p_question->'answer', 'prompt', p_question->'prompt',
    'review', p_question->'review', 'refs', p_question->'refs', 'verse', p_question->'verse',
    'options', (select jsonb_agg(jsonb_build_object('label', label, 'count', (
      select count(*) from sira_private.answers where code = p_code and round = p_round and choice = position - 1
    )) order by position) from jsonb_array_elements(p_question->'options') with ordinality as o(label, position))
  );
$$;

create or replace function public.sq_room_assist(p_code text, p_round integer, p_kind text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id();
  game sira_private.rooms%rowtype;
  question jsonb;
  right_index integer;
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now() for share;
  if not found or not exists (
    select 1 from sira_private.players where code = game.code and user_id = caller
  ) then raise exception 'room_unavailable'; end if;
  if game.phase <> 'question' or p_round is distinct from game.round then raise exception 'round_closed'; end if;
  question := game.questions->game.round;
  right_index := (question->>'answer')::integer;
  if p_kind = 'hint' then
    if sira_private.valid_pair(question->'tip',700) then
      return jsonb_build_object('tip', question->'tip');
    end if;
    return jsonb_build_object('tip', null);
  elsif p_kind = 'half' then
    return (select jsonb_build_object('removed',jsonb_agg(v order by v)) from (
      select v from generate_series(0,3) as o(v) where v <> right_index
      order by md5(game.code || ':' || game.round::text || ':' || v::text) limit 2
    ) chosen);
  end if;
  raise exception 'invalid_selection';
end;
$$;

create or replace function public.sq_room_state(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id();
  game sira_private.rooms%rowtype;
  question jsonb;
  result jsonb;
  podium jsonb;
  personal jsonb;
  totals jsonb;
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now();
  if not found or (game.host <> caller and not exists (
    select 1 from sira_private.players where code = game.code and user_id = caller
  )) then raise exception 'room_unavailable'; end if;
  if game.phase = 'reveal' and game.advance_at <= clock_timestamp() then
    perform sira_private.after_reveal(game.code);
    select * into game from sira_private.rooms where code = game.code;
  end if;
  question := game.questions->game.round;
  result := jsonb_build_object(
    'code', game.code, 'title', game.title, 'host', caller = game.host, 'phase', game.phase,
    'round', game.round, 'total', jsonb_array_length(game.questions),
    'timed', true, 'advanceAt', game.advance_at,
    'remaining', case when game.advance_at is not null then
      greatest(0, ceil(extract(epoch from game.advance_at - clock_timestamp()) * 1000)::bigint) end,
    'players', (select coalesce(jsonb_agg(nickname order by joined_at, nickname), '[]')
                from sira_private.players where code = game.code),
    'answered', (select count(*) from sira_private.answers where code = game.code and round = game.round),
    'pick', (select choice from sira_private.answers where code = game.code and round = game.round and user_id = caller)
  );
  if game.phase = 'question' then
    result := result || jsonb_build_object('question', jsonb_build_object(
      'prompt', question->'prompt', 'options', question->'options',
      'hasTip', sira_private.valid_pair(question->'tip',700)
    ));
  elsif game.phase = 'reveal' then
    result := result || jsonb_build_object('distribution', sira_private.distribution(game.code, game.round, question));
  elsif game.phase = 'finished' then
    with scores as (
      select p.user_id, p.nickname, count(*) filter (where a.correct) as correct,
        count(a.choice) as submitted, coalesce(sum(a.speed_bonus), 0) as bonus
      from sira_private.players p
      left join sira_private.answers a on a.code = p.code and a.user_id = p.user_id
      where p.code = game.code group by p.user_id, p.nickname
    ), ranked as (
      select *, 100 * correct + bonus as score,
        rank() over (order by 100 * correct + bonus desc) as place from scores
    )
    select coalesce(jsonb_agg(
        jsonb_build_object('nickname', nickname, 'score', score, 'place', place)
        order by place, nickname) filter (where place <= 3 and score > 0), '[]'),
      (jsonb_agg(jsonb_build_object('nickname', nickname, 'score', score, 'correct', correct,
        'submitted', submitted, 'bonus', bonus)) filter (where user_id = caller))->0
    into podium, personal from ranked;
    select jsonb_agg(sira_private.distribution(game.code, (position - 1)::integer, q) order by position) into totals
    from jsonb_array_elements(game.questions) with ordinality as qs(q, position);
    result := result || jsonb_build_object('podium', podium, 'personal', personal, 'results', totals);
  end if;
  return result;
end;
$$;

create or replace function public.sq_export_room(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := sira_private.user_id(true);
  game sira_private.rooms%rowtype;
begin
  select * into game from sira_private.rooms where code = upper(p_code) and expires_at > now() for share;
  if not found or game.host <> caller or game.phase <> 'finished' then raise exception 'room_unavailable'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'nickname', p.nickname, 'round', position, 'prompt', q->'prompt',
      'choice', a.choice, 'correct', a.correct
    ) order by position, p.nickname), '[]')
    from sira_private.players p
    cross join jsonb_array_elements(game.questions) with ordinality as qs(q, position)
    left join sira_private.answers a on a.code = p.code and a.user_id = p.user_id and a.round = position - 1
    where p.code = game.code);
end;
$$;

revoke execute on function
  public.sq_create_room(jsonb, jsonb), public.sq_join_room(text, text), public.sq_advance_room(text, text, integer),
  public.sq_answer(text, integer, integer), public.sq_room_state(text), public.sq_export_room(text), public.sq_room_assist(text, integer, text) from public, anon;

grant execute on function
  public.sq_create_room(jsonb, jsonb), public.sq_join_room(text, text), public.sq_advance_room(text, text, integer),
  public.sq_answer(text, integer, integer), public.sq_room_state(text), public.sq_export_room(text), public.sq_room_assist(text, integer, text) to authenticated;

commit;
