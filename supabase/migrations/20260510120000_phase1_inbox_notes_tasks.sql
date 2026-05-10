-- AVI — Fase 1 (Opción A)
-- Captura puede ser solo adjuntos: body y link_url pueden quedar vacíos.
-- Regla de negocio "al menos texto, enlace o un archivo" → validar en la aplicación al crear/actualizar.

create table public.captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  body text,
  link_url text,
  status text not null check (status in ('pending', 'classified', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  capture_id uuid not null references public.captures (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  original_filename text,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  body text not null default '',
  capture_id uuid unique references public.captures (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text not null default '',
  status text not null check (status in ('todo', 'done')),
  due_at timestamptz,
  capture_id uuid unique references public.captures (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index captures_user_created_idx on public.captures (user_id, created_at desc);
create index captures_user_status_idx on public.captures (user_id, status);
create index attachments_capture_idx on public.attachments (capture_id);
create index notes_user_updated_idx on public.notes (user_id, updated_at desc);
create index tasks_user_updated_idx on public.tasks (user_id, updated_at desc);

alter table public.captures enable row level security;
alter table public.attachments enable row level security;
alter table public.notes enable row level security;
alter table public.tasks enable row level security;

create policy "captures_select_own" on public.captures for select using (auth.uid() = user_id);
create policy "captures_insert_own" on public.captures for insert with check (auth.uid() = user_id);
create policy "captures_update_own" on public.captures for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "captures_delete_own" on public.captures for delete using (auth.uid() = user_id);

create policy "attachments_select_own" on public.attachments for select using (auth.uid() = user_id);
create policy "attachments_insert_own" on public.attachments for insert with check (auth.uid() = user_id);
create policy "attachments_update_own" on public.attachments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attachments_delete_own" on public.attachments for delete using (auth.uid() = user_id);

create policy "notes_select_own" on public.notes for select using (auth.uid() = user_id);
create policy "notes_insert_own" on public.notes for insert with check (auth.uid() = user_id);
create policy "notes_update_own" on public.notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes_delete_own" on public.notes for delete using (auth.uid() = user_id);

create policy "tasks_select_own" on public.tasks for select using (auth.uid() = user_id);
create policy "tasks_insert_own" on public.tasks for insert with check (auth.uid() = user_id);
create policy "tasks_update_own" on public.tasks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks for delete using (auth.uid() = user_id);
