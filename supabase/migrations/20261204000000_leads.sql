-- SMART MERCH: Phase 1 — leads from the landing form.
-- Run in Supabase Dashboard -> SQL Editor (or `supabase db push`).

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  name             text not null check (char_length(name) between 2 and 100),
  niche            text not null check (niche in ('barber','cafe','auto','other')),
  contact          text not null check (char_length(contact) between 4 and 64),
  contact_type     text not null check (contact_type in ('phone','telegram')),
  engraving        boolean not null default true,
  product_context  text check (char_length(product_context) <= 300),
  status           text not null default 'new' check (status in ('new','contacted','won','lost')),
  utm_source       text,
  utm_medium       text,
  utm_campaign     text,
  referrer         text,
  ip_hash          text,          -- salted hash, never the raw IP
  user_agent       text,
  telegram_notified boolean not null default false
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_ip_hash_created_idx on public.leads (ip_hash, created_at desc);
create index if not exists leads_status_idx on public.leads (status);

-- Lock the table down: RLS on and NO policies for anon/authenticated.
-- Only the server (secret key, via /api/leads) can read or write.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
