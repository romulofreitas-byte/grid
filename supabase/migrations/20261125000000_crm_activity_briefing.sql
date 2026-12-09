-- Planned-action text and images stay on the activity until it is completed.
-- Additive. Safe to re-run.

alter table crm_activities
  add column if not exists body text not null default '';

alter table crm_activities
  add column if not exists meta jsonb not null default '{}'::jsonb;
