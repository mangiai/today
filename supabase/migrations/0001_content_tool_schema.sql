create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  expertise_summary text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.weekly_strategy_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Default',
  strategy jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists weekly_strategy_templates_active_uq
  on public.weekly_strategy_templates (user_id, is_active)
  where is_active = true;

create table if not exists public.daily_briefs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  brief_date date not null,
  what_building text not null,
  key_lesson text not null,
  strong_opinion text not null,
  target_audience text not null,
  preferred_cta text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, brief_date)
);

create table if not exists public.research_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  daily_brief_id uuid not null references public.daily_briefs (id) on delete cascade,
  strategy_day text not null,
  query text not null,
  ranked_sources jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.draft_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  daily_brief_id uuid not null references public.daily_briefs (id) on delete cascade,
  research_run_id uuid not null references public.research_runs (id) on delete cascade,
  generation_mode text not null check (generation_mode in ('manual', 'scheduled')),
  generated_for_date date not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.draft_options (
  id uuid primary key default gen_random_uuid(),
  draft_batch_id uuid not null references public.draft_batches (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  position integer not null check (position between 1 and 3),
  angle text not null,
  hook text not null,
  body text not null,
  cta text not null,
  hashtags text[] not null default '{}',
  source_refs jsonb not null default '[]'::jsonb,
  confidence_score numeric(4,3) not null default 0.5,
  is_selected boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  unique (draft_batch_id, position)
);

create table if not exists public.post_outcomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  draft_option_id uuid not null references public.draft_options (id) on delete cascade,
  impressions integer not null default 0,
  comments integer not null default 0,
  saves integer not null default 0,
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.scheduler_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  run_date date not null,
  trigger text not null check (trigger in ('daily-job', 'manual-regenerate')),
  draft_batch_id uuid references public.draft_batches (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, run_date, trigger)
);

alter table public.profiles enable row level security;
alter table public.weekly_strategy_templates enable row level security;
alter table public.daily_briefs enable row level security;
alter table public.research_runs enable row level security;
alter table public.draft_batches enable row level security;
alter table public.draft_options enable row level security;
alter table public.post_outcomes enable row level security;
alter table public.scheduler_runs enable row level security;

create policy "profiles_owner_policy"
  on public.profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "weekly_strategy_templates_owner_policy"
  on public.weekly_strategy_templates
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily_briefs_owner_policy"
  on public.daily_briefs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "research_runs_owner_policy"
  on public.research_runs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "draft_batches_owner_policy"
  on public.draft_batches
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "draft_options_owner_policy"
  on public.draft_options
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "post_outcomes_owner_policy"
  on public.post_outcomes
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "scheduler_runs_owner_policy"
  on public.scheduler_runs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
