begin;
create table public.ks_players (
  player uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 24),
  avatar int not null check (avatar between 0 and 3),
  unlocked int not null default 1,
  streak int not null default 0,
  last_day date,
  wins int not null default 0,
  best int[] not null default '{0,0,0,0}'
);
alter table public.ks_players enable row level security;
revoke all on public.ks_players from public, anon, authenticated;
grant select on public.ks_players to authenticated;
create policy own_player on public.ks_players for select to authenticated
using (player = (select auth.uid()));

create function public.ks_profile(nick text, hero int)
returns public.ks_players language plpgsql security definer set search_path = '' as $$
declare result public.ks_players;
begin
  insert into public.ks_players(player,nickname,avatar)
  values(auth.uid(),trim(nick),hero)
  on conflict (player) do update set nickname=excluded.nickname, avatar=excluded.avatar
  returning * into result;
  return result;
end $$;

-- Keep a round ID so a retried request never grants two wins.
create table public.ks_rounds (
  player uuid references public.ks_players(player) on delete cascade,
  round_id uuid,
  stage int not null check(stage between 1 and 4),
  points int not null,
  finished_at timestamptz not null default now(),
  primary key(player,round_id)
);
alter table public.ks_rounds enable row level security;
revoke all on public.ks_rounds from public, anon, authenticated;

create function public.ks_win(rid uuid, lvl int, hearts int)
returns public.ks_players language plpgsql security definer set search_path = '' as $$
declare
  p public.ks_players;
  today date := (now() at time zone 'UTC')::date;
  score int;
begin
  select * into strict p from public.ks_players where player=auth.uid() for update;
  if lvl is null or lvl not between 1 and p.unlocked or hearts is null or hearts not between 1 and 3
    then raise exception 'Invalid round'; end if;
  score := lvl*100 + hearts*25;
  insert into public.ks_rounds(player,round_id,stage,points)
  values(p.player,rid,lvl,score) on conflict do nothing;
  if not found then return p; end if;
  update public.ks_players set
    streak=case last_day when today then streak when today-1 then streak+1 else 1 end,
    last_day=today, unlocked=greatest(unlocked,least(4,lvl+1)),
    best[lvl]=greatest(best[lvl],score), wins=wins+1
  where player=p.player returning * into p;
  return p;
end $$;
revoke execute on function public.ks_profile(text,int),public.ks_win(uuid,int,int) from public,anon;
grant execute on function public.ks_profile(text,int),public.ks_win(uuid,int,int) to authenticated;
commit;
