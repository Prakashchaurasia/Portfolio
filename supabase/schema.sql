-- =============================================================================
-- Editorial Developer Portfolio — Supabase PostgreSQL Schema, Storage & RLS
-- =============================================================================
-- Run this entire script in your Supabase Project -> SQL Editor.
-- After running, insert your own email into `authorized_admins` as 'owner':
--   INSERT INTO public.authorized_admins (email, role)
--   VALUES ('you@example.com', 'owner')
--   ON CONFLICT (email) DO NOTHING;
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. AUTHORIZED ADMINS (Shareable Role-Based Access Control)
-- -----------------------------------------------------------------------------
create table if not exists public.authorized_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  invited_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_authorized_admins_email_lower
  on public.authorized_admins (lower(email));

-- Security-definer helpers used in RLS policies (avoids recursive policy lookups)
create or replace function public.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.authorized_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create or replace function public.is_portfolio_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.authorized_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'owner'
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. PROFILE SETTINGS (Hero, Arch Tagline, About, Contact & Footer)
-- -----------------------------------------------------------------------------
create table if not exists public.profile_settings (
  id integer primary key default 1 check (id = 1),
  full_name text not null default 'Prakash Kumar',
  monogram text not null default 'PK',
  eyebrow_label text not null default 'Software Developer | Full-Stack Developer | DSA Enthusiast',
  hero_headline text not null default 'Building intelligent solutions that solve real problems.',
  hero_cta_label text not null default 'Explore Selected Work',
  hero_portrait_url text,
  arch_headline text not null default 'Code that earns real results',
  signature_text text not null default 'Prakash Kumar',
  about_portrait_url text,
  about_headline text not null default 'Strong algorithmic foundations paired with scalable full-stack AI systems.',
  about_bio text not null default 'I am Prakash Kumar, a second-year B.Tech Information Technology undergraduate at Rajkiya Engineering College, Banda (2024–2028), passionate about software development, Data Structures & Algorithms, competitive programming, and building AI-powered full-stack applications.',
  about_meta jsonb not null default '[
    {"label": "Education", "value": "B.Tech in Information Technology — Rajkiya Engineering College, Banda (2024–2028)"},
    {"label": "Location", "value": "Madhubani, Bihar / Banda, Uttar Pradesh, India"},
    {"label": "Focus", "value": "Full-Stack Engineering, DSA (600+ Solved) & AI Applications"}
  ]'::jsonb,
  contact_headline text not null default 'Have an idea? Let''s build it calmly.',
  contact_subtext text not null default 'Open to software engineering internships, hackathon collaborations, AI product builds, and full-stack engineering roles.',
  contact_email text not null default 'prakash953449@gmail.com',
  resume_url text default '/resume/Prakash_Kumar_Resume.pdf',
  social_links jsonb not null default '{
    "github": "https://github.com/Prakashchaurasia",
    "leetcode": "https://leetcode.com/u/Prakash30012006/",
    "codeforces": "https://codeforces.com/profile/Prakashkr33",
    "codechef": "https://www.codechef.com/users/prakashkr33",
    "linkedin": "",
    "x": "",
    "resume": "#journey"
  }'::jsonb,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. STATS METRICS (Flanking the Scroll-Expanding Arch Portal)
-- -----------------------------------------------------------------------------
create table if not exists public.stats_metrics (
  id uuid primary key default gen_random_uuid(),
  value text not null,
  label text not null,
  sublabel text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. SELECTED WORK (3D Perspective Horizontal Carousel)
-- -----------------------------------------------------------------------------
create table if not exists public.selected_work (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  case_study_url text not null default '#',
  preview_image_url text,
  accent_color text not null default '#1D5BFF',
  client_name text not null default '',
  year text not null default '2026',
  impact_metric text not null default '',
  deep_dive jsonb,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. FEATURED CODE PROJECTS (Interactive Preview Panels + Release Risk Heatmap)
-- -----------------------------------------------------------------------------
create table if not exists public.featured_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tagline text not null default '',
  problem_summary text not null,
  tech_stack text[] not null default '{}',
  github_url text not null default 'https://github.com',
  live_url text not null default '',
  preview_type text not null default 'heatmap' check (preview_type in ('heatmap', 'telemetry', 'pipeline', 'image')),
  preview_image_url text,
  deep_dive jsonb,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. SKILLS (Matter.js Physics Pit Badges)
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Engineering',
  variant text not null default 'dark' check (variant in ('dark', 'blue', 'light')),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. JOURNEY ITEMS (Interactive Radial Year Dial 2021-2026)
-- -----------------------------------------------------------------------------
create table if not exists public.journey_items (
  id uuid primary key default gen_random_uuid(),
  year text not null,
  title text not null,
  organization text not null,
  location text not null default '',
  kind text not null default 'experience' check (kind in ('experience', 'education')),
  description text not null,
  highlights text[] not null default '{}',
  image_url text,
  gallery jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. CERTIFICATIONS (Indexed 01-05 List)
-- -----------------------------------------------------------------------------
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  index_label text not null default '01',
  title text not null,
  issuer text not null,
  issued_year text not null default '2025',
  credential_id text not null default '',
  credential_url text not null default '#',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. CONTACT MESSAGES (Saved from Contact Modal/Form)
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null default 'Portfolio Inquiry',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 10. LIVE CODING STATS CACHE (LeetCode, Codeforces, CodeChef, GFG)
-- -----------------------------------------------------------------------------
create table if not exists public.coding_stats_cache (
  id integer primary key default 1 check (id = 1),
  leetcode_handle text not null default 'Prakash30012006',
  codeforces_handle text not null default 'Prakashkr33',
  codechef_handle text not null default 'prakashkr33',
  gfg_handle text not null default 'Prakashkr33',
  leetcode_solved integer not null default 601,
  leetcode_easy integer not null default 143,
  leetcode_medium integer not null default 355,
  leetcode_hard integer not null default 103,
  leetcode_rating integer not null default 1710,
  leetcode_streak integer not null default 300,
  codeforces_solved integer not null default 105,
  codeforces_rating integer not null default 1200,
  codeforces_rank text not null default 'Pupil',
  codechef_solved integer not null default 60,
  codechef_rating integer not null default 1450,
  codechef_stars text not null default '2★',
  gfg_solved integer not null default 45,
  gfg_score integer not null default 160,
  total_dsa_solved integer not null default 811,
  last_synced_at timestamptz not null default now(),
  sync_status jsonb not null default '{}'::jsonb
);

-- -----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.authorized_admins enable row level security;
alter table public.profile_settings enable row level security;
alter table public.stats_metrics enable row level security;
alter table public.selected_work enable row level security;
alter table public.featured_projects enable row level security;
alter table public.skills enable row level security;
alter table public.journey_items enable row level security;
alter table public.certifications enable row level security;
alter table public.contact_messages enable row level security;
alter table public.coding_stats_cache enable row level security;

-- authorized_admins policies
drop policy if exists "Admins can view authorized_admins" on public.authorized_admins;
create policy "Admins can view authorized_admins"
  on public.authorized_admins for select
  to authenticated
  using (public.is_authorized_admin());

drop policy if exists "Owners can manage authorized_admins" on public.authorized_admins;
create policy "Owners can manage authorized_admins"
  on public.authorized_admins for all
  to authenticated
  using (public.is_portfolio_owner())
  with check (public.is_portfolio_owner());

-- Public read + Authorized Admin write helper policies for portfolio tables
-- profile_settings
drop policy if exists "Public read profile_settings" on public.profile_settings;
create policy "Public read profile_settings"
  on public.profile_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write profile_settings" on public.profile_settings;
create policy "Admins write profile_settings"
  on public.profile_settings for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- stats_metrics
drop policy if exists "Public read stats_metrics" on public.stats_metrics;
create policy "Public read stats_metrics"
  on public.stats_metrics for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write stats_metrics" on public.stats_metrics;
create policy "Admins write stats_metrics"
  on public.stats_metrics for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- selected_work
drop policy if exists "Public read selected_work" on public.selected_work;
create policy "Public read selected_work"
  on public.selected_work for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write selected_work" on public.selected_work;
create policy "Admins write selected_work"
  on public.selected_work for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- featured_projects
drop policy if exists "Public read featured_projects" on public.featured_projects;
create policy "Public read featured_projects"
  on public.featured_projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write featured_projects" on public.featured_projects;
create policy "Admins write featured_projects"
  on public.featured_projects for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- skills
drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write skills" on public.skills;
create policy "Admins write skills"
  on public.skills for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- journey_items
drop policy if exists "Public read journey_items" on public.journey_items;
create policy "Public read journey_items"
  on public.journey_items for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write journey_items" on public.journey_items;
create policy "Admins write journey_items"
  on public.journey_items for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- certifications
drop policy if exists "Public read certifications" on public.certifications;
create policy "Public read certifications"
  on public.certifications for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write certifications" on public.certifications;
create policy "Admins write certifications"
  on public.certifications for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- contact_messages (Public can submit; only authorized admins can read/update/delete)
drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins read contact_messages" on public.contact_messages;
create policy "Admins read contact_messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_authorized_admin());

drop policy if exists "Admins update contact_messages" on public.contact_messages;
create policy "Admins update contact_messages"
  on public.contact_messages for update
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

drop policy if exists "Admins delete contact_messages" on public.contact_messages;
create policy "Admins delete contact_messages"
  on public.contact_messages for delete
  to authenticated
  using (public.is_authorized_admin());

-- coding_stats_cache
drop policy if exists "Public read coding_stats_cache" on public.coding_stats_cache;
create policy "Public read coding_stats_cache"
  on public.coding_stats_cache for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins write coding_stats_cache" on public.coding_stats_cache;
create policy "Admins write coding_stats_cache"
  on public.coding_stats_cache for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- -----------------------------------------------------------------------------
-- 11. STORAGE BUCKET (`portfolio-media`) & POLICIES
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admins upload portfolio-media" on storage.objects;
create policy "Admins upload portfolio-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_authorized_admin());

drop policy if exists "Admins update portfolio-media" on storage.objects;
create policy "Admins update portfolio-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_authorized_admin())
  with check (bucket_id = 'portfolio-media' and public.is_authorized_admin());

drop policy if exists "Admins delete portfolio-media" on storage.objects;
create policy "Admins delete portfolio-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_authorized_admin());
