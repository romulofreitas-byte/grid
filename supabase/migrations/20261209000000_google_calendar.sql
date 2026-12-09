-- One Google Calendar per person. Refresh token stays encrypted.
-- Additive. Safe to re-run.

create table if not exists google_calendar_connections (
  user_id                 uuid primary key references profiles(id) on delete cascade,
  email                   text not null default '',
  status                  text not null default 'active',
  credentials_ciphertext  text not null,
  credentials_nonce       text not null,
  enabled_kinds           text[] not null default array[
    'ligar', 'whatsapp', 'email', 'reuniao', 'followup', 'proposta', 'nota'
  ],
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint google_calendar_connections_status_chk
    check (status in ('active', 'error', 'revoked'))
);

alter table google_calendar_connections enable row level security;

drop policy if exists google_calendar_connections_own on google_calendar_connections;
create policy google_calendar_connections_own on google_calendar_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
