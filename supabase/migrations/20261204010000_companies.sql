-- SMART MERCH: Phase 2 — company accounts + notification preferences.
-- Run AFTER the leads migration. Supabase Dashboard -> SQL Editor.
-- Also enable: Authentication -> Providers -> Email (on by default).

create table if not exists public.companies (
  id               uuid primary key references auth.users(id) on delete cascade,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  company_name     text not null check (char_length(company_name) between 2 and 120),
  contact_name     text not null check (char_length(contact_name) between 2 and 100),
  phone            text check (phone is null or phone ~ '^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$'),
  -- how the company wants SIMPLE daily notifications (new clients etc.)
  notify_channel   text not null default 'none' check (notify_channel in ('telegram','whatsapp','none')),
  notify_telegram  text check (notify_telegram is null or notify_telegram ~ '^@[A-Za-z][A-Za-z0-9_]{3,31}$'),
  notify_whatsapp  text check (notify_whatsapp is null or notify_whatsapp ~ '^\+[1-9]\d{9,14}$'),
  telegram_chat_id bigint,        -- filled by the Telegram bot after the user presses /start
  notify_daily     boolean not null default true,
  monthly_report   boolean not null default true,   -- monthly analytics email (Phase 3)
  check (notify_channel <> 'telegram' or notify_telegram is not null),
  check (notify_channel <> 'whatsapp' or notify_whatsapp is not null)
);

alter table public.companies enable row level security;

-- A company can read and edit only its own row. No insert/delete from clients.
drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own" on public.companies
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "companies_update_own" on public.companies;
create policy "companies_update_own" on public.companies
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Clients must not touch server-managed columns.
revoke update on public.companies from authenticated;
grant update (company_name, contact_name, phone, notify_channel, notify_telegram,
              notify_whatsapp, notify_daily, monthly_report, updated_at)
  on public.companies to authenticated;
grant select on public.companies to authenticated;

-- Create the profile row automatically at sign-up from the form's metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.companies (id, company_name, contact_name, phone)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'company_name'), ''), 'Моя компанія'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'contact_name'), ''), 'Контакт'),
    nullif(new.raw_user_meta_data->>'phone', '')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists companies_touch on public.companies;
create trigger companies_touch before update on public.companies
  for each row execute function public.touch_updated_at();
