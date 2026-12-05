-- Ponte · o nome digitado no cadastro (e-mail e senha) vai direto para o perfil.
-- Rode depois do 0001_init.sql: Supabase → SQL Editor → New query → cole → Run.
-- O cadastro envia o nome em options.data.first_name (fica em auth.users.raw_user_meta_data).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  name text := nullif(left(trim(new.raw_user_meta_data ->> 'first_name'), 60), '');
begin
  insert into public.profiles (id, first_name) values (new.id, name);
  return new;
end;
$$;
