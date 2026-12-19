-- 별별놀이터 순위표 (Supabase)
-- 테이블은 직접 못 읽고 못 쓰게 막고, 아래 함수들로만 닉네임 등록 / 점수 저장 / 순위 조회를 해요.

create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  secret uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create unique index if not exists players_nickname_key on public.players (lower(nickname));

create table if not exists public.scores (
  player_id uuid not null references public.players (id) on delete cascade,
  game_id int not null check (game_id between 1 and 100),
  best_score int not null default 0 check (best_score between 0 and 999999),
  plays int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (player_id, game_id)
);
create index if not exists scores_game_best_idx on public.scores (game_id, best_score desc, updated_at);

alter table public.players enable row level security;
alter table public.scores enable row level security;
revoke all on public.players, public.scores from anon, authenticated;

-- 닉네임 등록: 1~10글자, 겹치면 오류
create or replace function public.register_player(p_nickname text)
returns table (player_id uuid, player_secret uuid, nickname text)
language plpgsql security definer set search_path = public as $$
declare
  v_name text := btrim(regexp_replace(coalesce(p_nickname, ''), '\s+', ' ', 'g'));
begin
  if char_length(v_name) < 1 or char_length(v_name) > 10 then
    raise exception 'NICKNAME_LENGTH';
  end if;
  if exists (select 1 from players p where lower(p.nickname) = lower(v_name)) then
    raise exception 'NICKNAME_TAKEN';
  end if;
  return query
    insert into players (nickname) values (v_name)
    returning players.id, players.secret, players.nickname;
end $$;

-- 점수 저장: 그 게임 최고 점수만 남겨요
create or replace function public.submit_score(p_player uuid, p_secret uuid, p_game int, p_score int)
returns table (best_score int, rank bigint)
language plpgsql security definer set search_path = public as $$
declare
  v_score int := greatest(0, least(999999, coalesce(p_score, 0)));
begin
  if not exists (select 1 from players p where p.id = p_player and p.secret = p_secret) then
    raise exception 'PLAYER_NOT_FOUND';
  end if;
  if p_game is null or p_game < 1 or p_game > 100 then
    raise exception 'BAD_GAME';
  end if;
  insert into scores as s (player_id, game_id, best_score, plays, updated_at)
  values (p_player, p_game, v_score, 1, now())
  on conflict (player_id, game_id) do update
    set best_score = greatest(s.best_score, excluded.best_score),
        plays = s.plays + 1,
        updated_at = case when excluded.best_score > s.best_score then now() else s.updated_at end;
  return query
    select s.best_score,
           (select count(*) + 1 from scores o where o.game_id = p_game and o.best_score > s.best_score)
    from scores s where s.player_id = p_player and s.game_id = p_game;
end $$;

-- 게임별 순위 TOP N
create or replace function public.game_leaderboard(p_game int, p_limit int default 10)
returns table (rank bigint, nickname text, best_score int)
language sql stable security definer set search_path = public as $$
  select rank() over (order by s.best_score desc), p.nickname, s.best_score
  from scores s join players p on p.id = s.player_id
  where s.game_id = p_game and s.best_score > 0
  order by s.best_score desc, s.updated_at asc
  limit least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

-- 전체 합산 순위 TOP N
create or replace function public.total_leaderboard(p_limit int default 10)
returns table (rank bigint, nickname text, total_score bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(s.best_score) desc), p.nickname, sum(s.best_score)
  from scores s join players p on p.id = s.player_id
  group by p.id, p.nickname
  having sum(s.best_score) > 0
  order by sum(s.best_score) desc, min(p.created_at) asc
  limit least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

-- 내 기록과 순위 (게임별)
create or replace function public.my_scores(p_player uuid)
returns table (game_id int, best_score int, plays int, rank bigint)
language sql stable security definer set search_path = public as $$
  select s.game_id, s.best_score, s.plays,
         (select count(*) + 1 from scores o where o.game_id = s.game_id and o.best_score > s.best_score)
  from scores s where s.player_id = p_player;
$$;

revoke all on function public.register_player(text) from public;
revoke all on function public.submit_score(uuid, uuid, int, int) from public;
revoke all on function public.game_leaderboard(int, int) from public;
revoke all on function public.total_leaderboard(int) from public;
revoke all on function public.my_scores(uuid) from public;
grant execute on function public.register_player(text) to anon, authenticated;
grant execute on function public.submit_score(uuid, uuid, int, int) to anon, authenticated;
grant execute on function public.game_leaderboard(int, int) to anon, authenticated;
grant execute on function public.total_leaderboard(int) to anon, authenticated;
grant execute on function public.my_scores(uuid) to anon, authenticated;
