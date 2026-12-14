-- Scout V3, additief. Niet op productie uitgevoerd in deze wijziging.
-- Vergelijking met de bestaande migraties (14-12-2026, e404ddf):
-- email_messages heeft subject, body_text, status, kind, email_mode, to_email, sent_at,
-- template_version, prospect_id. prospects heeft id, domain, company_name.
-- scout_v2_claim(text, text, text, text) blijft een extra veto.
-- Geen backfill van UNKNOWN of OTHER_VALID_BASIS. Geen DROP, geen wijziging van V2-tabellen.
-- anon en authenticated krijgen geen rechten. De service role schrijft alleen server-side.

create table if not exists public.scout_v3_evidence (
  id text primary key,
  prospect_key text not null,
  company_key text not null,
  kind text not null check (kind in ('website','company_profile','manual_note','public_business_social','project_description')),
  quote text not null check (length(trim(quote)) > 0),
  opening text not null check (length(trim(opening)) > 0),
  url text,
  note_ref text,
  checked_at timestamptz not null,
  verified_by text not null check (length(trim(verified_by)) > 0),
  specificity text not null check (specificity = 'company_specific'),
  vierdaagse_link boolean not null default false,
  website_presence text not null check (website_presence in ('confirmed','verified_none','unknown')),
  source_hash text not null,
  created_at timestamptz not null default now(),
  check (url is null or url ~ '^https://'),
  check (kind <> 'manual_note' or length(trim(coalesce(note_ref, ''))) > 0 or url is not null)
);

create table if not exists public.scout_v3_optins (
  id text primary key,
  prospect_key text not null,
  address text not null check (address = lower(trim(address))),
  source_ref text not null check (length(trim(source_ref)) > 0),
  granted_at timestamptz not null,
  reviewed_by text not null check (length(trim(reviewed_by)) > 0),
  scope text not null check (scope = 'kopvast_acquisition'),
  channel text not null check (channel = 'email'),
  provider_opt_in boolean not null check (provider_opt_in),
  revoked_at timestamptz
);

create table if not exists public.scout_v3_reviews (
  mail_key text primary key,
  prospect_key text not null,
  address text not null,
  proof_id text not null references public.scout_v3_optins(id),
  evidence_ref text not null check (length(trim(evidence_ref)) > 0),
  subject_snapshot text not null,
  body_snapshot text not null,
  phase text not null check (phase in ('first','follow')),
  actor text not null check (length(trim(actor)) > 0),
  reviewed_at timestamptz not null default now()
);

create table if not exists public.scout_v3_attempts (
  mail_key text primary key,
  prospect_key text not null,
  address_hash text not null,
  company_hash text not null,
  phase text not null check (phase in ('first','follow')),
  claimed_at timestamptz not null default now()
);

create table if not exists public.scout_v3_reply_labels (
  event_id text primary key,
  intent text not null check (intent in ('call','plan','preview')),
  created_at timestamptz not null default now()
);

create unique index if not exists scout_v3_one_address_phase on public.scout_v3_attempts(address_hash, phase);
create unique index if not exists scout_v3_one_prospect_phase on public.scout_v3_attempts(prospect_key, phase);
create unique index if not exists scout_v3_one_company_phase on public.scout_v3_attempts(company_hash, phase);

alter table public.scout_v3_evidence enable row level security;
alter table public.scout_v3_optins enable row level security;
alter table public.scout_v3_reviews enable row level security;
alter table public.scout_v3_attempts enable row level security;
alter table public.scout_v3_reply_labels enable row level security;
alter table public.scout_v3_evidence force row level security;
alter table public.scout_v3_optins force row level security;
alter table public.scout_v3_reviews force row level security;
alter table public.scout_v3_attempts force row level security;
alter table public.scout_v3_reply_labels force row level security;

revoke all on public.scout_v3_evidence, public.scout_v3_optins, public.scout_v3_reviews, public.scout_v3_attempts, public.scout_v3_reply_labels from public, anon, authenticated;
grant select, insert, update, delete on public.scout_v3_evidence, public.scout_v3_optins, public.scout_v3_reviews to service_role;
grant select, insert on public.scout_v3_attempts, public.scout_v3_reply_labels to service_role;

-- Alleen aanroepen nadat de tekst al gerenderd en gecontroleerd is. Nooit vanuit de browser.
-- Draftstatus is verplicht. Niet gebruiken voor een automatisch gequeued pad.
create or replace function public.scout_v3_claim(pid text, mid text, recipient text, phase_in text, subject_in text, body_in text)
returns text language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  p prospects%rowtype;
  a text;
  b text;
  n_first integer;
  n_follow integer;
  n_active integer;
  first_at timestamptz;
  first_to text;
  answer text;
begin
  perform pg_advisory_xact_lock(7210634);
  if phase_in not in ('first','follow') or coalesce(trim(recipient), '') = '' then return 'invalid'; end if;
  select * into p from prospects where id::text = pid;
  if not found then return 'contact'; end if;
  if nullif(trim(p.domain), '') is null and nullif(trim(p.company_name), '') is null then return 'contact'; end if;
  if not exists (
    select 1 from scout_v3_reviews r
    join scout_v3_optins o on r.proof_id = o.id
    where r.mail_key = mid and r.prospect_key = pid and o.prospect_key = pid
      and r.address = lower(trim(recipient)) and o.address = r.address and r.phase = phase_in
      and r.subject_snapshot = subject_in and r.body_snapshot = body_in
      and r.reviewed_at between now() - interval '7 days' and now()
      and o.granted_at between now() - interval '365 days' and now() and o.revoked_at is null
      and o.scope = 'kopvast_acquisition' and o.channel = 'email' and o.provider_opt_in
  ) then return 'review_or_optin'; end if;
  if not exists (
    select 1 from email_messages m
    where m.id::text = mid and m.prospect_id = p.id
      and m.subject = subject_in and m.body_text = body_in and m.status = 'draft'
      and m.template_version = 'scout-v3'
      and m.kind = case when phase_in = 'first' then 'acquisition_outreach' else 'acquisition_manual_follow_up' end
  ) then return 'draft_changed'; end if;
  a := encode(sha256(convert_to(lower(trim(recipient)), 'UTF8')), 'hex');
  b := encode(sha256(convert_to(lower(coalesce(nullif(trim(p.domain), ''), nullif(trim(p.company_name), ''), pid)), 'UTF8')), 'hex');
  select
    count(*) filter (where m.kind = 'acquisition_outreach' and m.sent_at is not null),
    count(*) filter (where m.kind in ('acquisition_manual_follow_up','acquisition_follow_up') and m.sent_at is not null),
    count(*) filter (where m.status in ('queued','failed') and m.sent_at is null),
    min(m.sent_at) filter (where m.kind = 'acquisition_outreach'),
    max(lower(trim(m.to_email))) filter (where m.kind = 'acquisition_outreach' and m.sent_at is not null)
  into n_first, n_follow, n_active, first_at, first_to
  from email_messages m
  join prospects q on q.id = m.prospect_id
  where m.email_mode = 'LIVE'
    and m.kind in ('acquisition_outreach','acquisition_manual_follow_up','acquisition_follow_up')
    and (
      q.id = p.id
      or lower(trim(m.to_email)) = lower(trim(recipient))
      or (nullif(trim(p.domain), '') is not null and lower(trim(q.domain)) = lower(trim(p.domain)))
      or (nullif(trim(p.company_name), '') is not null and lower(trim(q.company_name)) = lower(trim(p.company_name)))
    );
  if n_active > 0 then return 'reconcile'; end if;
  if phase_in = 'first' and (n_first > 0 or n_follow > 0) then return 'duplicate'; end if;
  if phase_in = 'follow' and (
    n_first <> 1 or n_follow <> 0 or first_to is distinct from lower(trim(recipient))
    or first_at is null or first_at > now() - interval '7 days' or first_at < now() - interval '30 days'
  ) then return 'follow_limit'; end if;
  if exists (
    select 1 from scout_v3_attempts
    where mail_key = mid or (phase = phase_in and (prospect_key = pid or address_hash = a or company_hash = b))
  ) then return 'duplicate'; end if;
  if exists (
    select 1 from scout_v2_claims
    where (prospect_key = pid or address_hash = a or company_hash = b) and ((phase = 'first') = (phase_in = 'first'))
  ) then return 'duplicate'; end if;
  if (select count(*) from scout_v3_attempts where claimed_at > now() - interval '24 hours') >= 5 then return 'limit'; end if;
  if phase_in = 'first' and (select count(*) from scout_v3_attempts where phase = 'first' and claimed_at > now() - interval '7 days') >= 25 then return 'limit'; end if;
  answer := public.scout_v2_claim(pid, mid, recipient, case when phase_in = 'first' then 'first' else 'manual' end);
  if answer <> 'ok' then return answer; end if;
  insert into scout_v3_attempts(mail_key, prospect_key, address_hash, company_hash, phase)
  values (mid, pid, a, b, phase_in);
  return 'ok';
end $$;

revoke execute on function public.scout_v3_claim(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.scout_v3_claim(text, text, text, text, text, text) to service_role;
