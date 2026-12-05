-- Ponte · tabelas iniciais: perfis, vagas, sessões de entrevista e relatórios.
-- Como aplicar: Supabase → SQL Editor → New query → cole este arquivo inteiro → Run.
-- Os campos jsonb guardam exatamente os tipos de lib/mock-data.ts
-- (InterviewQuestion[], InterviewAnswer[], Criterion[], Correction[], NextStep[]).

-- Perfil ------------------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text check (char_length(first_name) <= 60),
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém entra pela primeira vez.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Vagas -------------------------------------------------------------------------------------------

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  description text not null check (char_length(description) <= 20000),
  area text not null,
  stage text not null,
  created_at timestamptz not null default now()
);

create index jobs_user_id_created_at_idx on public.jobs (user_id, created_at desc);

-- Sessões de entrevista ---------------------------------------------------------------------------

create table public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  stage text not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index interview_sessions_user_id_started_at_idx on public.interview_sessions (user_id, started_at desc);
create index interview_sessions_job_id_idx on public.interview_sessions (job_id);

-- Relatórios (um por sessão) ----------------------------------------------------------------------

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id uuid not null unique references public.interview_sessions (id) on delete cascade,
  score smallint not null check (score between 0 and 100),
  verdict text not null,
  headline text not null,
  meta text not null,
  criteria jsonb not null default '[]'::jsonb,
  corrections jsonb not null default '[]'::jsonb,
  next jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index reports_user_id_created_at_idx on public.reports (user_id, created_at desc);

-- Regras de acesso (RLS): cada pessoa só vê e altera o que é dela ---------------------------------

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.reports enable row level security;

create policy "perfil: ler o próprio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "perfil: editar o próprio" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "vagas: ler as próprias" on public.jobs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "vagas: criar" on public.jobs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "vagas: editar as próprias" on public.jobs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "vagas: apagar as próprias" on public.jobs
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Ao criar ou alterar, a sessão também precisa apontar para uma vaga da mesma pessoa.
create policy "sessões: ler as próprias" on public.interview_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "sessões: criar" on public.interview_sessions
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.jobs j where j.id = job_id and j.user_id = (select auth.uid()))
  );
create policy "sessões: editar as próprias" on public.interview_sessions
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.jobs j where j.id = job_id and j.user_id = (select auth.uid()))
  );
create policy "sessões: apagar as próprias" on public.interview_sessions
  for delete to authenticated using ((select auth.uid()) = user_id);

-- O relatório também precisa apontar para uma sessão da mesma pessoa.
create policy "relatórios: ler os próprios" on public.reports
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "relatórios: criar" on public.reports
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.interview_sessions s where s.id = session_id and s.user_id = (select auth.uid())
    )
  );
create policy "relatórios: editar os próprios" on public.reports
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.interview_sessions s where s.id = session_id and s.user_id = (select auth.uid())
    )
  );
create policy "relatórios: apagar os próprios" on public.reports
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Permissões da API (Data API) ------------------------------------------------------------------
-- Só para quem está logado; as linhas visíveis continuam limitadas pelas regras acima.

revoke all on public.profiles, public.jobs, public.interview_sessions, public.reports from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.jobs, public.interview_sessions, public.reports to authenticated;
