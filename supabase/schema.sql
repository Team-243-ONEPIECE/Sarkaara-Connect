-- Demo only. Apply as the project owner in a fresh Supabase project.
-- Views deliberately use owner rights to aggregate the RLS-protected table.
-- Minimum counts are not a complete privacy guarantee; see README.
create table public.events (
  id uuid primary key default gen_random_uuid() check (id <> '00000000-0000-0000-0000-000000000000'::uuid),
  created_at timestamptz not null default now() check (created_at >= '2020-01-01'::timestamptz and created_at < '2100-01-01'::timestamptz),
  scheme_id text not null check (scheme_id in ('gruha','scholarship')),
  area_code text not null check (area_code ~ '^[0-9]{6}$'),
  owner text not null check (owner in ('you','bank','institute','system','unknown','none')),
  outcome text not null check (outcome in ('yes','no','not_yet','unknown')),
  issue_types text[] not null check (cardinality(issue_types) <= 6 and array_position(issue_types, null) is null and issue_types <@ array['name_mismatch','dob_mismatch','pin_mismatch','not_head','account_inactive','not_seeded']::text[]),
  gap_start text check (gap_start is null or gap_start ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  gap_len integer check (gap_len is null or gap_len between 1 and 12),
  stage text check (stage is null or stage in ('defective','pending_institute','pending_officer','success_no_credit','failed','beneficiary_type_error','sanctioned_not_initiated','not_sure')),
  check ((gap_start is null) = (gap_len is null)),
  check ((scheme_id = 'gruha' and stage is null) or (scheme_id = 'scholarship' and stage is not null and gap_start is null))
);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated, public;
create policy events_anon_insert on public.events for insert to anon with check (true);
grant insert (scheme_id,area_code,owner,outcome,issue_types,gap_start,gap_len,stage) on public.events to anon;

create view public.summary_owners with (security_barrier=true) as
  select scheme_id, owner, count(*)::integer as count from public.events group by scheme_id,owner having count(*)>=5;
create view public.summary_issues with (security_barrier=true) as
  select scheme_id, issue, count(*)::integer as count from public.events cross join lateral (select distinct unnest(issue_types) as issue) as issues group by scheme_id,issue having count(*)>=5;
create view public.summary_stages with (security_barrier=true) as
  select scheme_id,stage,count(*)::integer as count from public.events where stage is not null group by scheme_id,stage having count(*)>=5;
create view public.summary_gaps with (security_barrier=true) as
  select scheme_id,area_code,gap_start,gap_len,count(*)::integer as count from public.events where gap_start is not null group by scheme_id,area_code,gap_start,gap_len having count(*)>=5;
revoke all on public.summary_owners, public.summary_issues, public.summary_stages, public.summary_gaps from public, authenticated, anon;
grant select on public.summary_owners, public.summary_issues, public.summary_stages, public.summary_gaps to anon;

-- Run with the anon JWT against PostgREST. Each must return a permission error:
-- curl "$SUPABASE_URL/rest/v1/events?select=*" -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
-- curl -X PATCH "$SUPABASE_URL/rest/v1/events?id=eq.00000000-0000-0000-0000-000000000000" -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY" -H 'Content-Type: application/json' -d '{"owner":"you"}'
-- curl -X DELETE "$SUPABASE_URL/rest/v1/events?id=eq.00000000-0000-0000-0000-000000000000" -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY"
