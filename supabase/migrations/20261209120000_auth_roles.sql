-- Papéis de acesso do Apparenza Hub.
-- O papel vai para o JWT na claim `user_role` pelo Custom Access Token Hook abaixo.
-- Depois de aplicar: Dashboard > Authentication > Hooks > Customize Access Token
-- e selecione public.custom_access_token_hook.

create type public.app_role as enum ('admin', 'operacional');

create table public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'operacional',
  created_at timestamptz not null default now()
);

comment on table public.user_roles is 'Papel de cada usuário. Lido pelo hook que monta o JWT.';

alter table public.user_roles enable row level security;

create policy "user_roles: usuário lê o próprio papel"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "user_roles: admin lê todos"
  on public.user_roles for select to authenticated
  using ((select auth.jwt() ->> 'user_role') = 'admin');

create policy "user_roles: admin cria"
  on public.user_roles for insert to authenticated
  with check ((select auth.jwt() ->> 'user_role') = 'admin');

create policy "user_roles: admin altera"
  on public.user_roles for update to authenticated
  using ((select auth.jwt() ->> 'user_role') = 'admin')
  with check ((select auth.jwt() ->> 'user_role') = 'admin');

create policy "user_roles: admin remove"
  on public.user_roles for delete to authenticated
  using ((select auth.jwt() ->> 'user_role') = 'admin');

-- Todo usuário novo nasce operacional; a promoção a admin é feita por um admin.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_roles (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Custom Access Token Hook: adiciona `user_role` às claims do JWT.
create function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims jsonb;
  found_role public.app_role;
begin
  select role into found_role
  from public.user_roles
  where user_id = (event ->> 'user_id')::uuid;

  claims := event -> 'claims';
  claims := jsonb_set(claims, '{user_role}', coalesce(to_jsonb(found_role), 'null'::jsonb));

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

grant select on table public.user_roles to supabase_auth_admin;
create policy "user_roles: hook do auth lê"
  on public.user_roles for select to supabase_auth_admin
  using (true);
