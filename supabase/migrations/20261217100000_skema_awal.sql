-- MilkSense: skema awal (termin 1). Data kesehatan = data sensitif:
-- RLS aktif di semua tabel, TANPA policy publik. Akses hanya lewat server (service role).

create extension if not exists pgcrypto;

-- ===== Clinical knowledge base (dikelola tim klinis lewat admin) =====
create table if not exists public.questions (
  id text primary key,                    -- question_id
  module text not null check (module in ('onboarding','safety','method','dbf','pumping','history')),
  prompt text not null,
  help text,
  answer_type text not null check (answer_type in ('single','multi','number','text')),
  options jsonb not null default '[]',    -- [{v,label,flag}]
  required boolean not null default true,
  branching_condition jsonb,              -- kapan pertanyaan tampil
  clinical_flag text,
  min_tier text not null default 'free' check (min_tier in ('free','basic','advanced','premium')),
  sort int not null default 0,
  status text not null default 'draft' check (status in ('draft','review','approved','archived')),
  version int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.clinical_rules (
  id text primary key,                    -- rule_id
  conditions jsonb not null,              -- mis. {"flag":"removal"} atau logika AND/OR
  priority int not null default 0,
  action text not null check (action in ('urgent','soon','factor','exclude','need_info','referral')),
  exclusions jsonb not null default '[]',
  title text not null,
  rationale text,
  source text,
  reviewer text,
  approval_status text not null default 'draft' check (approval_status in ('draft','review','approved','archived')),
  effective_version int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.ingredients (
  id text primary key,                    -- ingredient_id
  name text not null,
  synonyms text[] not null default '{}',
  formulation text,
  study_population text,
  outcome text,
  evidence_grade text,
  studied_dose_internal text,             -- INTERNAL, tidak pernah ditampilkan ke pengguna
  adverse_effects text[] not null default '{}',
  contraindications jsonb not null default '[]',
  interactions jsonb not null default '[]',
  safety_mother text,
  safety_infant text,
  "references" jsonb not null default '[]',
  reviewed_at date,
  status text not null default 'draft' check (status in ('draft','review','approved','archived')),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  name text not null,
  origin text not null default 'ID' ,      -- negara asal
  composition jsonb not null default '[]',-- [{ingredient_id, amount, unit}] per sajian
  registration_type text check (registration_type in ('BPOM','country_of_origin')),
  registration_no text,
  label_verified boolean not null default false,
  verified_by text,
  verified_at date,
  status text not null default 'draft' check (status in ('draft','review','approved','archived')),
  updated_at timestamptz not null default now()
);

-- versi & approval untuk SEMUA perubahan klinis (review → approve → rollback)
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('question','rule','ingredient','product')),
  entity_id text not null,
  version int not null,
  data jsonb not null,
  status text not null default 'review' check (status in ('draft','review','approved','rejected','rolled_back')),
  note text,
  author text not null,
  reviewer text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (entity, entity_id, version)
);

-- ===== Pengguna & assessment =====
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  consent_at timestamptz,
  delete_requested_at timestamptz
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  tier text not null default 'free' check (tier in ('free','basic','advanced','premium')),
  status text not null default 'in_progress' check (status in ('in_progress','completed','stopped_safety')),
  answers jsonb not null default '{}',
  triage jsonb,                           -- hasil safety triage
  result jsonb,                           -- hasil rule engine + penjelasan AI tervalidasi
  rule_version text,                      -- jejak versi aturan yang dipakai
  step int not null default 0,            -- save/resume
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  kind text not null check (kind in ('basic','advanced','upgrade_basic_advanced','premium')),
  amount int not null,
  status text not null default 'pending' check (status in ('pending','paid','expired','refunded')),
  provider_ref text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid references public.assessments(id) on delete cascade,
  clarity int check (clarity between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor text not null,
  action text not null,
  entity text,
  entity_id text,
  meta jsonb,
  at timestamptz not null default now()
);

create table if not exists public.admins (
  email text primary key,
  role text not null default 'editor' check (role in ('owner','clinical_reviewer','editor')),
  created_at timestamptz not null default now()
);

create index if not exists assessments_user_idx on public.assessments(user_id);
create index if not exists versions_entity_idx on public.content_versions(entity, entity_id);

do $$ declare t text; begin
  foreach t in array array['questions','clinical_rules','ingredients','products','content_versions','profiles','assessments','payments','feedback','audit_log','admins'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
