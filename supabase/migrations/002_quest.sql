begin;

create table public.quest_rooms (
  id uuid primary key,
  code text unique not null check (code ~ '^[0-9]{4}$'),
  mode text not null check (mode in ('live', 'solo')),
  size smallint not null check (size between 2 and 4),
  goal text not null check (length(goal) between 1 and 80),
  target_per_person integer not null check (target_per_person > 0),
  round smallint not null check (round between 0 and 5),
  revision integer not null check (revision > 0),
  expires_at timestamptz not null
);
create table public.quest_participants (
  room_id uuid not null references public.quest_rooms on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  profile_id uuid references public.profiles(id),
  wallet jsonb not null,
  primary key(room_id, seat),
  unique(room_id, profile_id)
);
create table public.quest_events (
  room_id uuid not null references public.quest_rooms on delete cascade,
  revision integer not null,
  created_at timestamptz not null default now(),
  primary key(room_id, revision)
);
alter table public.quest_rooms enable row level security;
alter table public.quest_participants enable row level security;
alter table public.quest_events enable row level security;
revoke all on public.quest_rooms, public.quest_participants, public.quest_events from public, anon, authenticated;
grant select,insert,update,delete on public.quest_rooms, public.quest_participants, public.quest_events to service_role;

create function public.quest_read(p_code text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'id', r.id, 'code', r.code, 'mode', r.mode, 'size', r.size, 'goal', r.goal,
    'targetPerPerson', r.target_per_person, 'round', r.round, 'revision', r.revision, 'expiresAt', r.expires_at,
    'players', (select jsonb_agg(p.wallet || jsonb_build_object('profileId', p.profile_id) order by p.seat)
               from public.quest_participants p where p.room_id = r.id)
  ) from public.quest_rooms r where r.code = p_code and r.expires_at > now();
$$;

-- A turn commits wallet changes, membership, round and invalidation under one room revision.
create function public.quest_write(p_game jsonb, p_expected integer) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare
  room_id_value uuid := (p_game->>'id')::uuid;
  next_revision integer := (p_game->>'revision')::integer;
begin
  if next_revision <> p_expected + 1 then return false; end if;
  if p_expected = 0 then
    delete from public.quest_rooms where code = p_game->>'code' and expires_at <= now();
    insert into public.quest_rooms(id,code,mode,size,goal,target_per_person,round,revision,expires_at)
    values(room_id_value,p_game->>'code',p_game->>'mode',(p_game->>'size')::smallint,p_game->>'goal',
           (p_game->>'targetPerPerson')::integer,(p_game->>'round')::smallint,next_revision,(p_game->>'expiresAt')::timestamptz)
    on conflict do nothing;
  else
    update public.quest_rooms set revision = next_revision, round = (p_game->>'round')::smallint
    where id = room_id_value and revision = p_expected and expires_at > now();
  end if;
  if not found then return false; end if;
  insert into public.quest_participants(room_id,seat,profile_id,wallet)
  select room_id_value, ordinality - 1, (value->>'profileId')::uuid, value - 'profileId'
    from jsonb_array_elements(p_game->'players') with ordinality
  on conflict (room_id,seat) do update set wallet = excluded.wallet;
  insert into public.quest_events(room_id,revision) values(room_id_value,next_revision);
  perform realtime.send(jsonb_build_object('revision', next_revision), 'changed', 'quest:' || room_id_value::text, true);
  return true;
end;
$$;
revoke all on function public.quest_read(text), public.quest_write(jsonb,integer) from public, anon, authenticated;
grant execute on function public.quest_read(text), public.quest_write(jsonb,integer) to service_role;
commit;
