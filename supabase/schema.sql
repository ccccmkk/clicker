-- 꼬들: 게임이 보내던 칸이 없어서 저장이 늘 실패했다
alter table public.kkodle_rankings add column if not exists updated_at timestamptz default now();

-- 요리 타이쿤 랭킹
create table if not exists public.tycoon_rankings (
  id bigserial primary key,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 12),
  money numeric not null default 0 check (money >= 0),
  stage integer not null default 1 check (stage between 1 and 99),
  streak_points integer not null default 0 check (streak_points >= 0),
  coins integer not null default 0 check (coins >= 0),
  created_at timestamptz not null default now()
);
create index if not exists idx_tycoon_rankings_money on public.tycoon_rankings (stage desc, money desc);
alter table public.tycoon_rankings enable row level security;
create policy "tycoon read" on public.tycoon_rankings for select using (true);
create policy "tycoon insert" on public.tycoon_rankings for insert with check (true);

-- 쿠키 클리커: 표는 직접 못 만지고, 내 열쇠를 아는 사람만 함수로 저장한다
create table if not exists public.clicker_state (
  pid uuid primary key default gen_random_uuid(),
  key_hash text not null unique,
  nickname text not null default '익명의 제빵사' check (char_length(nickname) <= 16),
  cookies numeric not null default 0, total_cookies numeric not null default 0, total_clicks bigint not null default 0,
  upgrades jsonb not null default '{}', click_upgrades jsonb not null default '{}', extra jsonb not null default '{}',
  cps numeric not null default 0, click_power numeric not null default 1, defense bigint not null default 0,
  lost numeric not null default 0, broken bigint not null default 0,
  revenge jsonb not null default '{}', regen_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.clicker_steals (
  id bigserial primary key,
  attacker uuid not null references public.clicker_state(pid) on delete cascade,
  defender uuid not null references public.clicker_state(pid) on delete cascade,
  amount numeric not null, created_at timestamptz not null default now()
);
create index if not exists idx_clicker_steals_a on public.clicker_steals (attacker, defender, created_at);
create index if not exists idx_clicker_steals_d on public.clicker_steals (defender, created_at);
alter table public.clicker_state enable row level security;
alter table public.clicker_steals enable row level security;
revoke all on public.clicker_state, public.clicker_steals from anon, authenticated;

create or replace function public.ck_pid(p_key text) returns uuid language sql stable security definer set search_path = '' as $$
  select pid from public.clicker_state where key_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') $$;

create or replace function public.ck_load(p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.clicker_state; g bigint := 0;
begin
  select * into r from public.clicker_state where pid = public.ck_pid(p_key) for update;
  if r.pid is null then return null; end if;
  if r.regen_at < now() - interval '24 hours' then
    g := greatest(50, least(floor(r.cps * 3.6), 10000));
    update public.clicker_state set defense = least(defense + g, 50000), regen_at = now() where pid = r.pid returning * into r;
  end if;
  update public.clicker_state set lost = 0, broken = 0 where pid = r.pid;
  return to_jsonb(r) - 'key_hash' || jsonb_build_object('regen', g);
end $$;

create or replace function public.ck_save(p_key text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h text := encode(sha256(convert_to(p_key, 'UTF8')), 'hex'); l numeric := 0; b bigint := 0; i uuid;
begin
  if char_length(p_key) < 20 or char_length(p_key) > 80 or pg_column_size(p) > 8000 then return null; end if;
  select lost, broken into l, b from public.clicker_state where key_hash = h for update;
  l := coalesce(l, 0); b := coalesce(b, 0);
  insert into public.clicker_state as s (key_hash, nickname, cookies, total_cookies, total_clicks, upgrades, click_upgrades, extra, cps, click_power, defense)
  values (h, coalesce(nullif(left(btrim(p->>'nickname'), 16), ''), '익명의 제빵사'), greatest(0, (p->>'cookies')::numeric), greatest(0, (p->>'total_cookies')::numeric), greatest(0, (p->>'total_clicks')::bigint),
    coalesce(p->'upgrades', '{}'), coalesce(p->'click_upgrades', '{}'), coalesce(p->'extra', '{}'), greatest(0, (p->>'cps')::numeric), greatest(1, (p->>'click_power')::numeric), least(50000, greatest(0, (p->>'defense')::bigint)))
  on conflict (key_hash) do update set nickname = excluded.nickname, cookies = greatest(0, excluded.cookies - l), total_cookies = excluded.total_cookies, total_clicks = excluded.total_clicks,
    upgrades = excluded.upgrades, click_upgrades = excluded.click_upgrades, extra = excluded.extra, cps = excluded.cps, click_power = excluded.click_power,
    defense = greatest(0, excluded.defense - b), lost = 0, broken = 0, updated_at = now()
  returning s.pid into i;
  return jsonb_build_object('pid', i, 'lost', l, 'broken', b);
end $$;

create or replace function public.ck_rank() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (select pid, nickname, cookies, total_cookies, cps, click_power, defense, updated_at from public.clicker_state order by total_cookies desc limit 30) x $$;

create or replace function public.ck_break(p_key text, p_target uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public.ck_pid(p_key); d bigint;
begin
  if me is null or me = p_target then return jsonb_build_object('ok', false); end if;
  update public.clicker_state set defense = defense - 1, broken = broken + 1 where pid = p_target and defense > 0 returning defense into d;
  return jsonb_build_object('ok', true, 'defense', coalesce(d, 0));
end $$;

create or replace function public.ck_steal(p_key text, p_target uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := public.ck_pid(p_key); d public.clicker_state; a public.clicker_state; used numeric; lim numeric; n numeric; k int;
begin
  if me is null or me = p_target then return jsonb_build_object('ok', false, 'reason', 'error'); end if;
  perform 1 from public.clicker_state where pid in (me, p_target) order by pid for update;
  select * into d from public.clicker_state where pid = p_target; select * into a from public.clicker_state where pid = me;
  if d.pid is null then return jsonb_build_object('ok', false, 'reason', 'error'); end if;
  if d.defense > 0 then return jsonb_build_object('ok', false, 'reason', 'shields_up', 'defense', d.defense); end if;
  if d.cookies < 1 then return jsonb_build_object('ok', false, 'reason', 'empty'); end if;
  lim := greatest(1, floor(d.cookies * 0.1));
  select coalesce(sum(amount), 0) into used from public.clicker_steals where attacker = me and defender = p_target and created_at > now() - interval '24 hours';
  if used >= lim then return jsonb_build_object('ok', false, 'reason', 'daily_limit'); end if;
  k := coalesce((a.revenge->>(p_target::text))::int, 1);
  n := least(greatest(1, floor(d.cookies * 0.01) * k), d.cookies, lim - used);
  update public.clicker_state set cookies = cookies - n, lost = lost + n, revenge = jsonb_set(revenge, array[me::text], to_jsonb(least(9, coalesce((revenge->>(me::text))::int, 1) + 1))) where pid = p_target;
  update public.clicker_state set revenge = revenge - (p_target::text) where pid = me;
  insert into public.clicker_steals (attacker, defender, amount) values (me, p_target, n);
  return jsonb_build_object('ok', true, 'amount', n);
end $$;

create or replace function public.ck_log(p_key text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (
    select s.id, s.attacker = m.pid as mine, s.amount, s.created_at, o.nickname from public.clicker_steals s
    join (select public.ck_pid(p_key) as pid) m on m.pid in (s.attacker, s.defender)
    join public.clicker_state o on o.pid = case when s.attacker = m.pid then s.defender else s.attacker end
    order by s.id desc limit 20) x $$;
revoke all on function public.ck_pid(text) from public, anon, authenticated;
grant execute on function public.ck_load(text), public.ck_save(text, jsonb), public.ck_rank(), public.ck_break(text, uuid), public.ck_steal(text, uuid), public.ck_log(text) to anon;
