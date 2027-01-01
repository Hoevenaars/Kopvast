-- Kopvast: alleen echte beheerders (profiles.role = 'admin') houden toegang via de
-- ingelogde rol. Een nieuw (zelf aangemeld) account krijgt automatisch een profiel
-- met role 'user' en ziet of wijzigt daardoor niets.
-- De oude Refresh-app (nickhoevenaars.nl/refresh) logt in als Supabase-gebruiker en
-- leest/schrijft deze tabellen met de gebruikerssessie; daarom blijven de policies
-- bestaan, maar alleen voor beheerders. De Kopvast-app zelf gebruikt de service role.

alter table public.profiles
  add column if not exists role text not null default 'user';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('user', 'admin'));

-- Bestaande accounts die nu al toegang hebben, blijven beheerder.
update public.profiles p
set role = 'admin'
where p.role <> 'admin'
  and exists (select 1 from auth.users u where u.id = p.id);

create or replace function private.is_kopvast_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function private.is_kopvast_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_kopvast_admin() to authenticated, service_role;

-- Niemand kan via de API zijn eigen rol aanpassen.
revoke insert, update, delete, truncate on table public.profiles from anon, authenticated;
revoke update (role) on table public.profiles from anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array[
    'activity_logs', 'app_settings', 'cost_events', 'findings', 'manual_reviews',
    'previews', 'product_fit_checks', 'prospects', 'prospect_scores',
    'prospect_sources', 'scanned_pages', 'website_scans'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', 'staff_all_' || t, t);
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select private.is_kopvast_admin())) with check ((select private.is_kopvast_admin()))',
      'staff_all_' || t, t
    );
  end loop;
end $$;

drop policy if exists "staff_all_profiles" on public.profiles;
create policy "staff_all_profiles" on public.profiles
  for select to authenticated
  using ((select private.is_kopvast_admin()));

-- Opslag: screenshots en previews alleen voor beheerders.
drop policy if exists "staff_read_scan_screenshots" on storage.objects;
create policy "staff_read_scan_screenshots" on storage.objects
  for select to authenticated
  using (bucket_id in ('scan-screenshots', 'preview-assets') and (select private.is_kopvast_admin()));

drop policy if exists "staff_insert_scan_screenshots" on storage.objects;
create policy "staff_insert_scan_screenshots" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('scan-screenshots', 'preview-assets') and (select private.is_kopvast_admin()));

drop policy if exists "staff_update_scan_screenshots" on storage.objects;
create policy "staff_update_scan_screenshots" on storage.objects
  for update to authenticated
  using (bucket_id in ('scan-screenshots', 'preview-assets') and (select private.is_kopvast_admin()))
  with check (bucket_id in ('scan-screenshots', 'preview-assets') and (select private.is_kopvast_admin()));

drop policy if exists "staff_delete_scan_screenshots" on storage.objects;
create policy "staff_delete_scan_screenshots" on storage.objects
  for delete to authenticated
  using (bucket_id in ('scan-screenshots', 'preview-assets') and (select private.is_kopvast_admin()));

-- Publieke formulieren schrijven via de server met de service role
-- (src/lib/inbound.ts gebruikt refreshClient()). Anon hoeft hier niet te schrijven.
drop policy if exists "email_messages_insert_anon" on public.email_messages;
drop policy if exists "inbound_leads_insert_anon" on public.inbound_leads;
revoke insert on table public.email_messages from anon;
revoke insert on table public.inbound_leads from anon;
