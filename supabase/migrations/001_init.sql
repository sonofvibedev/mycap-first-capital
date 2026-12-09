begin;

create table public.employers (
  id text primary key, name text not null, legal_entity_in_partner_bank boolean not null,
  zero_fee_payroll boolean not null, referral_bonus_rules_json jsonb not null
);
insert into public.employers values
  ('technostart', 'ООО «ТехноСтарт»', true, true, '{"terms":"src/data/partner-card-config.ts"}');

create table public.profiles (
  id uuid primary key, session_token text unique not null check (session_token ~ '^[0-9a-f]{64}$'),
  revision integer not null check (revision >= 0),
  full_name text not null, nickname text not null, avatar_url text,
  permissions_json jsonb not null, bank_consent_at timestamptz, employer_id text references public.employers,
  employment_status text not null check (employment_status in ('student','employed')),
  balance integer not null check (balance >= 0), reserve_floor integer not null check (reserve_floor >= 0),
  last_payroll_month text, referred_by uuid references public.profiles, referred_employer text references public.employers,
  referral_activated boolean not null, earned_for_referrer integer not null, earned_for_employer integer not null
);
create index on public.profiles(referred_by);
create index on public.profiles(referred_employer);

create table public.goals (
  id uuid primary key, owner_id uuid not null references public.profiles, revision integer not null check (revision >= 1),
  kind text not null check (kind in ('personal','group')), title text not null,
  target_amount integer not null check (target_amount > 0),
  current_amount integer not null check (current_amount between 0 and target_amount),
  deadline date, is_private_balance boolean not null check (is_private_balance), members jsonb not null
);
create index goals_members on public.goals using gin(members);

create table public.cards (
  id uuid primary key, profile_id uuid unique not null references public.profiles,
  card_type text not null check (card_type in ('virtual','plastic_ordered')), is_salary_card boolean not null,
  auto_save_mode text not null check (auto_save_mode in ('percent','roundup')), auto_save_value integer not null,
  goal_id uuid references public.goals, loyalty_tier text not null check (loyalty_tier in ('student','salary')),
  referral_code uuid unique not null, points integer not null check (points >= 0)
);

create table public.transactions (
  id uuid primary key, profile_id uuid not null references public.profiles, card_id uuid references public.cards,
  goal_id uuid references public.goals, kind text not null check (kind in ('contribution','purchase','expense','payroll')),
  amount integer not null check (amount > 0), auto_saved_amount integer not null check (auto_saved_amount >= 0),
  discount_amount integer not null check (discount_amount >= 0), withdrawn_amount integer not null check (withdrawn_amount >= 0),
  partner_name text, bonus_earned integer not null check (bonus_earned >= 0), created_at timestamptz not null
);
create index on public.transactions(profile_id,created_at desc);

create table public.account_operations (
  profile_id uuid not null references public.profiles, key uuid not null, fingerprint text not null,
  primary key(profile_id,key)
);
alter table public.employers enable row level security;
alter table public.profiles enable row level security;
alter table public.cards enable row level security;
alter table public.goals enable row level security;
alter table public.transactions enable row level security;
alter table public.account_operations enable row level security;
revoke all on public.employers,public.profiles,public.cards,public.goals,public.transactions,public.account_operations from public,anon,authenticated;
grant select,insert,update on public.employers,public.profiles,public.cards,public.goals,public.transactions,public.account_operations to service_role;

create function public.account_create(p_profile jsonb,p_hash text) returns void
language sql security invoker set search_path = '' as $$
  insert into public.profiles
  select * from jsonb_populate_record(null::public.profiles,p_profile || jsonb_build_object('session_token',p_hash));
$$;
create function public.account_actor(p_hash text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('id',id,'nickname',nickname,'employment_status',employment_status)
  from public.profiles where session_token = p_hash;
$$;
create function public.account_read(p_id uuid,p_goal uuid,p_key uuid,p_referral uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'profile', to_jsonb(p) - 'session_token',
    'card', (select to_jsonb(c) from public.cards c where profile_id = p.id),
    'goals', coalesce((select jsonb_agg(g order by g.id) from public.goals g where g.members ? p.id::text),'[]'::jsonb),
    'transactions', coalesce((select jsonb_agg(t order by t.created_at desc,t.id desc)
      from (select * from public.transactions where profile_id = p.id order by created_at desc,id desc limit 100) t),'[]'::jsonb),
    'extraGoal', (select to_jsonb(g) from public.goals g where g.id = p_goal and g.kind = 'group'),
    'prior', (select fingerprint from public.account_operations where profile_id = p.id and key = p_key),
    'referrer', (select jsonb_build_object('id',r.id,'employer_id',r.employer_id)
      from public.cards c join public.profiles r on r.id = c.profile_id where c.referral_code = p_referral),
    'referrals', jsonb_build_object(
      'count', (select count(*) from public.profiles where referred_by = p.id and referral_activated),
      'points', (select coalesce(sum(earned_for_referrer),0) from public.profiles where referred_by = p.id),
      'employerBonus', (select coalesce(sum(earned_for_employer),0) from public.profiles where referred_employer = p.employer_id)
    )
  ) from public.profiles p where p.id = p_id;
$$;

create function public.account_write(p_profile jsonb,p_card jsonb,p_goal jsonb,p_tx jsonb,p_key uuid,p_fingerprint text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  p public.profiles := jsonb_populate_record(null::public.profiles,p_profile);
  g public.goals := jsonb_populate_record(null::public.goals,p_goal);
  current_revision integer;
begin
  select revision into current_revision from public.profiles where id = p.id for update;
  if not found or p.revision <> current_revision then return false; end if;
  if p_key is not null and exists(select from public.account_operations where profile_id = p.id and key = p_key)
  then return false; end if;
  if p_goal is not null then
    if g.revision = 0 then
      insert into public.goals select * from jsonb_populate_record(null::public.goals,p_goal || '{"revision":1}'::jsonb)
      on conflict do nothing;
    else
      update public.goals set revision = revision + 1, current_amount = g.current_amount, members = g.members
      where id = g.id and revision = g.revision;
    end if;
    if not found then return false; end if;
  end if;
  update public.profiles set
    revision = revision + 1, full_name = p.full_name, nickname = p.nickname, avatar_url = p.avatar_url,
    permissions_json = p.permissions_json, bank_consent_at = p.bank_consent_at, employer_id = p.employer_id,
    employment_status = p.employment_status, balance = p.balance, last_payroll_month = p.last_payroll_month,
    referred_by = p.referred_by, referred_employer = p.referred_employer, referral_activated = p.referral_activated,
    earned_for_referrer = p.earned_for_referrer, earned_for_employer = p.earned_for_employer
  where id = p.id;
  if p_card is not null then
    insert into public.cards select * from jsonb_populate_record(null::public.cards,p_card)
    on conflict (id) do update set card_type = excluded.card_type,is_salary_card = excluded.is_salary_card,
      auto_save_mode = excluded.auto_save_mode,auto_save_value = excluded.auto_save_value,goal_id = excluded.goal_id,
      loyalty_tier = excluded.loyalty_tier,points = excluded.points;
  end if;
  if p_tx is not null then
    insert into public.transactions select * from jsonb_populate_record(null::public.transactions,p_tx);
  end if;
  if p_key is not null then insert into public.account_operations values(p.id,p_key,p_fingerprint); end if;
  return true;
end;
$$;
revoke all on function public.account_create(jsonb,text), public.account_actor(text), public.account_read(uuid,uuid,uuid,uuid),
  public.account_write(jsonb,jsonb,jsonb,jsonb,uuid,text) from public,anon,authenticated;
grant execute on function public.account_create(jsonb,text), public.account_actor(text), public.account_read(uuid,uuid,uuid,uuid),
  public.account_write(jsonb,jsonb,jsonb,jsonb,uuid,text) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mycap-avatars','mycap-avatars',false,524288,array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
commit;
