-- SMART MERCH: school niches, "Інше" free-text, niche on companies, Google sign-up support.
-- Idempotent. Run AFTER the previous three migrations (Supabase -> SQL Editor).

-- 1) leads: new niches + free-text for "other"
alter table public.leads add column if not exists niche_other text;
alter table public.leads drop constraint if exists leads_niche_check;
alter table public.leads add constraint leads_niche_check
  check (niche in ('barber','cafe','auto','school','online_school','other'));
alter table public.leads drop constraint if exists leads_niche_other_check;
alter table public.leads add constraint leads_niche_other_check check (
  (niche = 'other' and char_length(trim(niche_other)) between 2 and 80)
  or (niche <> 'other' and niche_other is null)
);

-- 2) companies: niche (NULL = profile not finished yet, e.g. right after Google sign-in)
alter table public.companies add column if not exists niche text;
alter table public.companies add column if not exists niche_other text;
alter table public.companies drop constraint if exists companies_niche_check;
alter table public.companies add constraint companies_niche_check
  check (niche is null or niche in ('barber','cafe','auto','school','online_school','other'));
alter table public.companies drop constraint if exists companies_niche_other_check;
alter table public.companies add constraint companies_niche_other_check check (
  (niche = 'other' and char_length(trim(niche_other)) between 2 and 80)
  or (niche is distinct from 'other' and niche_other is null)
);

grant update (niche, niche_other) on public.companies to authenticated;

-- 3) Sign-up trigger: email sign-up sends company_name/contact_name/phone/niche in metadata;
--    Google sends full_name/name. Anything invalid is dropped so sign-up never fails.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m         jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_company text;
  v_contact text;
  v_phone   text;
  v_niche   text;
  v_other   text;
begin
  v_company := left(trim(coalesce(m->>'company_name', '')), 120);
  if char_length(v_company) < 2 then v_company := 'Моя компанія'; end if;

  v_contact := left(trim(coalesce(m->>'contact_name', m->>'full_name', m->>'name', '')), 100);
  if char_length(v_contact) < 2 then v_contact := 'Контакт'; end if;

  v_phone := nullif(trim(coalesce(m->>'phone', '')), '');
  if v_phone is not null and v_phone !~ '^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$' then
    v_phone := null;
  end if;

  v_niche := nullif(trim(coalesce(m->>'niche', '')), '');
  if v_niche is not null and v_niche not in ('barber','cafe','auto','school','online_school','other') then
    v_niche := null;
  end if;
  v_other := left(trim(coalesce(m->>'niche_other', '')), 80);
  if v_niche = 'other' and char_length(v_other) < 2 then v_niche := null; end if;
  if v_niche is distinct from 'other' then v_other := null; end if;

  insert into public.companies (id, company_name, contact_name, phone, niche, niche_other)
  values (new.id, v_company, v_contact, v_phone, v_niche, v_other)
  on conflict (id) do nothing;
  return new;
end $$;
