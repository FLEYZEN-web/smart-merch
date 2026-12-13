-- SMART MERCH: Harden companies triggers (idempotent follow-up migration).
-- Sanitizes raw_user_meta_data lengths/phone format so auth.signUp never fails with 500,
-- and pins search_path = '' on touch_updated_at().

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_company text;
  v_contact text;
  v_phone   text;
begin
  v_company := left(trim(coalesce(new.raw_user_meta_data->>'company_name', '')), 120);
  if char_length(v_company) < 2 then
    v_company := 'Моя компанія';
  end if;

  v_contact := left(trim(coalesce(new.raw_user_meta_data->>'contact_name', '')), 100);
  if char_length(v_contact) < 2 then
    v_contact := 'Контакт';
  end if;

  v_phone := nullif(trim(coalesce(new.raw_user_meta_data->>'phone', '')), '');
  if v_phone is not null and v_phone !~ '^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$' then
    v_phone := null;
  end if;

  insert into public.companies (id, company_name, contact_name, phone)
  values (new.id, v_company, v_contact, v_phone);
  return new;
end $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
