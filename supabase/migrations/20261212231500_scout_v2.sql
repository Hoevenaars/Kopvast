-- Alleen de service role. Geen mailtekst in deze tabellen.
create table if not exists public.scout_v2_replies (
  event_id text primary key, prospect_key text not null, action text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.scout_v2_claims (
  mail_key text primary key, prospect_key text not null, address_hash text not null,
  company_hash text not null, phase text not null, created_at timestamptz not null default now()
);
create table if not exists public.scout_v2_deals (
  prospect_key text primary key, amount_cents bigint not null check(amount_cents>=0),
  probability smallint not null check(probability between 0 and 100),
  stage text not null check(stage in ('open','won','lost'))
);
create table if not exists public.scout_v2_unmatched (
  event_id text primary key,
  sender text not null,
  message_key text not null,
  action text not null,
  created_at timestamptz not null default now()
);
alter table public.scout_v2_replies enable row level security;
alter table public.scout_v2_claims enable row level security;
alter table public.scout_v2_deals enable row level security;
alter table public.scout_v2_unmatched enable row level security;
alter table public.scout_v2_replies force row level security;
alter table public.scout_v2_claims force row level security;
alter table public.scout_v2_deals force row level security;
alter table public.scout_v2_unmatched force row level security;
revoke all on public.scout_v2_replies, public.scout_v2_claims, public.scout_v2_deals, public.scout_v2_unmatched from anon, authenticated, public;
grant select, insert, update on public.scout_v2_replies, public.scout_v2_claims, public.scout_v2_deals, public.scout_v2_unmatched to service_role;
create index if not exists scout_v2_claim_time on public.scout_v2_claims(created_at);
create index if not exists scout_v2_reply_lookup on public.scout_v2_replies(prospect_key);
create index if not exists scout_v2_unmatched_time on public.scout_v2_unmatched(created_at);

create or replace function public.scout_v2_reply(ev text, sender text, message_key text, outcome text)
returns text language plpgsql security invoker set search_path = public, pg_temp as $$
declare pid public.prospects.id%type;
begin
  if outcome is null or outcome not in ('stop','decline','proposal','example','review') then raise exception 'Invalid outcome'; end if;
  perform pg_advisory_xact_lock(7210634);
  if exists(select from scout_v2_replies where event_id=ev) then return 'duplicate'; end if;
  if exists(select from scout_v2_unmatched where event_id=ev) then return 'duplicate'; end if;
  select prospect_id into pid from email_messages where resend_id=message_key
    and email_mode='LIVE' and lower(trim(to_email))=lower(trim(sender))
    and kind in ('acquisition_outreach','acquisition_manual_follow_up','acquisition_follow_up')
    and sent_at is not null limit 1;
  if outcome='stop' and not exists (
    select 1 from suppression_entries
    where email is not null and lower(trim(email))=lower(trim(sender))
  ) then
    insert into suppression_entries(email, reason, source)
    values (lower(trim(sender)), 'UNSUBSCRIBED', 'scout_v2');
  end if;
  if pid is null then
    insert into scout_v2_unmatched(event_id, sender, message_key, action)
    values (ev, lower(trim(sender)), message_key, outcome);
    return 'unmatched';
  end if;
  insert into scout_v2_replies(event_id,prospect_key,action) values(ev,pid::text,outcome);
  update prospects set auto_outreach_blocked=true, outreach_paused=true,
    auto_follow_up_cancelled_at=coalesce(auto_follow_up_cancelled_at,now()), updated_at=now()
    where id=pid;
  if outcome='stop' then
    update prospect_contacts set do_not_contact=true, contact_status='DO_NOT_CONTACT'
      where lower(trim(email))=lower(trim(sender));
    update prospects set do_not_contact=true, contact_status='DO_NOT_CONTACT',
      auto_outreach_blocked=true, outreach_paused=true, response_status='UNSUBSCRIBED',
      auto_follow_up_cancelled_at=coalesce(auto_follow_up_cancelled_at,now()), updated_at=now()
      where id=pid or id in (select prospect_id from prospect_contacts where lower(trim(email))=lower(trim(sender)));
  elsif outcome='decline' then
    update prospects set response_status='NOT_INTERESTED' where id=pid and not do_not_contact;
  end if;
  return outcome;
end $$;

create or replace function public.scout_v2_claim(pid text, mid text, recipient text, phase_in text)
returns text language plpgsql security invoker set search_path = public, pg_temp as $$
declare p prospects%rowtype; a text; b text; n integer; bad integer; complaints integer;
begin
  perform pg_advisory_xact_lock(7210634);
  select * into p from prospects where id::text=pid;
  if not found or p.contact_status is null or p.contact_status not in ('CONSENTED','EXISTING_CUSTOMER','OTHER_VALID_BASIS')
    or p.do_not_contact or p.auto_outreach_blocked or p.outreach_paused or p.is_archived
    or p.product_fit='NOT_FIT' or p.status in ('CLOSED','CONVERTED','ARCHIVED','REJECTED')
    or p.response_status in ('UNSUBSCRIBED','NOT_INTERESTED')
    or (phase_in in ('first','auto') and coalesce(p.response_status::text,'NO_RESPONSE')<>'NO_RESPONSE')
    then return 'contact'; end if;
  if phase_in not in ('first','auto','manual') or nullif(trim(recipient),'') is null then return 'invalid'; end if;
  if not exists(select from prospect_contacts c where c.prospect_id=p.id and lower(trim(c.email))=lower(trim(recipient))
    and c.contact_status in ('CONSENTED','EXISTING_CUSTOMER','OTHER_VALID_BASIS') and not c.do_not_contact
    and coalesce(nullif(trim(c.legal_note),''),nullif(trim(c.consent_source),''),nullif(trim(p.legal_note),'')) is not null)
    or exists(select from prospect_contacts where lower(trim(email))=lower(trim(recipient))
      and (do_not_contact or contact_status in ('BLOCKED','DO_NOT_CONTACT') or email_verification_status='BOUNCED'))
    then return 'basis'; end if;
  if exists(
    select 1 from suppression_entries s
    where (s.email is not null and lower(trim(s.email))=lower(trim(recipient)))
      or (
        s.domain is not null
        and length(trim(s.domain))>0
        and lower(regexp_replace(trim(s.domain), '^www\.', '')) in (
          select host from (
            values
              (lower(regexp_replace(split_part(lower(trim(recipient)), '@', 2), '^www\.', ''))),
              (lower(regexp_replace(coalesce(p.domain, ''), '^www\.', '')))
          ) as hosts(host)
          where host <> ''
        )
      )
  ) then return 'suppressed'; end if;
  if exists(select from scout_v2_replies where prospect_key=pid) then return 'reply'; end if;
  a:=encode(sha256(convert_to(lower(trim(recipient)),'UTF8')),'hex');
  b:=encode(sha256(convert_to(lower(coalesce(nullif(trim(p.domain),''),nullif(trim(p.company_name),''),pid)),'UTF8')),'hex');
  if phase_in='first' and exists(select from email_messages m join prospects other on other.id=m.prospect_id
    where m.kind='acquisition_outreach' and m.email_mode='LIVE' and m.sent_at>now()-interval '90 days'
    and (other.id=p.id or lower(trim(m.to_email))=lower(trim(recipient))
      or (nullif(trim(p.domain),'') is not null and lower(other.domain)=lower(p.domain))
      or (nullif(trim(p.company_name),'') is not null and lower(trim(other.company_name))=lower(trim(p.company_name)))))
    then return 'duplicate'; end if;
  if exists(select from scout_v2_claims where mail_key=mid or
    (created_at>now()-interval '90 days' and (address_hash=a or company_hash=b or prospect_key=pid)
       and (phase='first')=(phase_in='first'))) then return 'duplicate'; end if;
  if (select count(*) from scout_v2_claims where created_at>now()-interval '24 hours')>=10 then return 'limit'; end if;
  select count(*), count(*) filter(where status='bounced'),count(*) filter(where exists(
    select from email_events e where e.resend_id=m.resend_id and e.event_type='email.complained'))
    into n,bad,complaints from email_messages m where email_mode='LIVE' and sent_at>=now()-interval '7 days'
      and kind in ('acquisition_outreach','acquisition_manual_follow_up','acquisition_follow_up');
  if complaints>0 or (bad>=2 and bad*100>=n*2) then return 'reputation'; end if;
  insert into scout_v2_claims(mail_key,prospect_key,address_hash,company_hash,phase) values(mid,pid,a,b,phase_in);
  return 'ok';
end $$;
revoke execute on function public.scout_v2_reply(text,text,text,text), public.scout_v2_claim(text,text,text,text) from public, anon, authenticated;
grant execute on function public.scout_v2_reply(text,text,text,text), public.scout_v2_claim(text,text,text,text) to service_role;
