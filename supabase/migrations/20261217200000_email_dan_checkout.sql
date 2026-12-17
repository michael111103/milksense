-- Email penerima hasil & status checkout per assessment
alter table public.assessments
  add column if not exists email text,
  add column if not exists email_sent_at timestamptz,
  add column if not exists paid_tier text check (paid_tier in ('free','basic','advanced','premium')),
  add column if not exists report_pdf_path text;
