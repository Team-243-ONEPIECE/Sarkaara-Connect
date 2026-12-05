begin;

alter table public.events add column if not exists is_sample boolean not null default false;

-- Existing summaries show real reports only
create or replace view public.summary_owners with (security_barrier=true) as
  select scheme_id, owner, count(*)::integer as count from public.events
  where not is_sample group by scheme_id, owner having count(*) >= 5;
create or replace view public.summary_issues with (security_barrier=true) as
  select scheme_id, issue, count(*)::integer as count from public.events
  cross join lateral (select distinct unnest(issue_types) as issue) i
  where not is_sample group by scheme_id, issue having count(*) >= 5;
create or replace view public.summary_stages with (security_barrier=true) as
  select scheme_id, stage, count(*)::integer as count from public.events
  where stage is not null and not is_sample group by scheme_id, stage having count(*) >= 5;
create or replace view public.summary_gaps with (security_barrier=true) as
  select scheme_id, area_code, gap_start, gap_len, count(*)::integer as count from public.events
  where gap_start is not null and not is_sample
  group by scheme_id, area_code, gap_start, gap_len having count(*) >= 5;

-- Area views
create or replace view public.area_gap_signals with (security_barrier=true) as
  with t as (
    select scheme_id, area_code, is_sample, count(*) as total
    from public.events group by scheme_id, area_code, is_sample),
  g as (
    select scheme_id, area_code, is_sample, gap_start, gap_len, count(*) as n
    from public.events where gap_start is not null
    group by scheme_id, area_code, is_sample, gap_start, gap_len)
  select g.scheme_id, g.area_code, g.gap_start, g.gap_len, g.is_sample,
         g.n::integer as n, t.total::integer as total
  from g join t using (scheme_id, area_code, is_sample)
  where g.n >= 5 and g.n * 2 >= t.total;

create or replace view public.area_issues with (security_barrier=true) as
  select scheme_id, area_code, is_sample, issue, count(*)::integer as count from public.events
  cross join lateral (select distinct unnest(issue_types) as issue) i
  group by scheme_id, area_code, is_sample, issue having count(*) >= 5;

create or replace view public.area_owners with (security_barrier=true) as
  select scheme_id, area_code, is_sample, owner, count(*)::integer as count from public.events
  group by scheme_id, area_code, is_sample, owner having count(*) >= 5;

revoke all on public.area_gap_signals, public.area_issues, public.area_owners from public, anon, authenticated;
grant select on public.area_gap_signals, public.area_issues, public.area_owners to anon;

-- Made-up sample rows
delete from public.events where is_sample or area_code = '000000';

insert into public.events (scheme_id, area_code, owner, outcome, issue_types, gap_start, gap_len, is_sample)
select 'gruha', a.pin, a.owner, 'unknown', a.issues,
  case when a.gap then to_char(date_trunc('month', now()) - interval '1 month', 'YYYY-MM') end,
  case when a.gap then 2 end,
  true
from (values
  ('560098','system',  '{}'::text[],              true, 31),
  ('560098','you',     '{name_mismatch}'::text[], false, 9),
  ('560068','unknown', '{not_seeded}'::text[],    true,  6),
  ('560068','you',     '{name_mismatch}'::text[], false,14),
  ('560001','you',     '{pin_mismatch}'::text[],  false, 4)
) as a(pin, owner, issues, gap, n)
cross join lateral generate_series(1, a.n);

commit;
