create extension if not exists pgcrypto;

create table if not exists public.portfolio_content (
  id text primary key check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.public_comments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  date text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;
alter table public.contact_messages enable row level security;
alter table public.public_comments enable row level security;

revoke all on public.portfolio_content from anon, authenticated;
revoke all on public.contact_messages from anon, authenticated;
revoke all on public.public_comments from anon, authenticated;

grant all on public.portfolio_content to service_role;
grant all on public.contact_messages to service_role;
grant all on public.public_comments to service_role;
