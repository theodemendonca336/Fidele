-- Fidèle: estrutura inicial (Etapa 3, site mínimo).
-- Como usar: Supabase > SQL Editor > New query > cole tudo > Run.
-- Pode rodar de novo sem estragar nada.

-- ---------------------------------------------------------------
-- Perfis e créditos
-- ---------------------------------------------------------------
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  creditos integer not null default 0 check (creditos >= 0),
  criado_em timestamptz not null default now()
);

create table if not exists public.analises (
  id uuid primary key,
  usuario_id uuid not null references auth.users (id) on delete cascade,
  marca text not null,
  tipo_peca text not null,
  status text not null default 'processando'
    check (status in ('processando', 'concluida', 'erro')),
  veredito text check (veredito in ('ORIGINAL', 'FALSA', 'INCONCLUSIVO')),
  veredito_ia text,
  motivo_trava text,
  confianca numeric,
  resposta jsonb,
  resposta_bruta text,
  fotos jsonb not null default '[]'::jsonb,
  modo text not null default 'simulado' check (modo in ('simulado', 'ia')),
  modelo text,
  versao_prompt text,
  versao_checklist text,
  credito_devolvido boolean not null default false,
  criado_em timestamptz not null default now(),
  concluido_em timestamptz
);
create index if not exists analises_usuario_idx on public.analises (usuario_id, criado_em desc);

create table if not exists public.movimentos_credito (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users (id) on delete cascade,
  quantidade integer not null,
  motivo text not null,
  analise_id uuid references public.analises (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists movimentos_usuario_idx on public.movimentos_credito (usuario_id, criado_em desc);

-- ---------------------------------------------------------------
-- Regras de acesso: cada pessoa só LÊ o que é dela.
-- Ninguém escreve direto; o servidor do site escreve com a chave secreta.
-- ---------------------------------------------------------------
alter table public.perfis enable row level security;
alter table public.analises enable row level security;
alter table public.movimentos_credito enable row level security;

drop policy if exists "ler o próprio perfil" on public.perfis;
create policy "ler o próprio perfil" on public.perfis
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "ler as próprias análises" on public.analises;
create policy "ler as próprias análises" on public.analises
  for select to authenticated using (usuario_id = (select auth.uid()));

drop policy if exists "ler os próprios movimentos" on public.movimentos_credito;
create policy "ler os próprios movimentos" on public.movimentos_credito
  for select to authenticated using (usuario_id = (select auth.uid()));

grant select on public.perfis, public.analises, public.movimentos_credito to authenticated;
grant all on public.perfis, public.analises, public.movimentos_credito to service_role;
revoke all on public.perfis, public.analises, public.movimentos_credito from anon;

-- ---------------------------------------------------------------
-- Conta nova ganha 3 créditos de teste
-- ---------------------------------------------------------------
create or replace function public.criar_perfil_novo_usuario()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, creditos) values (new.id, 3)
  on conflict (id) do nothing;
  insert into public.movimentos_credito (usuario_id, quantidade, motivo)
  values (new.id, 3, 'boas_vindas_teste');
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- ---------------------------------------------------------------
-- Gastar, devolver e dar créditos (só o servidor pode chamar)
-- ---------------------------------------------------------------
create or replace function public.debitar_credito(p_usuario uuid, p_analise uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.perfis set creditos = creditos - 1
   where id = p_usuario and creditos > 0;
  if not found then
    return false;
  end if;
  insert into public.movimentos_credito (usuario_id, quantidade, motivo, analise_id)
  values (p_usuario, -1, 'analise', p_analise);
  return true;
end;
$$;

create or replace function public.devolver_credito(p_usuario uuid, p_analise uuid, p_motivo text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.analises set credito_devolvido = true
   where id = p_analise and usuario_id = p_usuario and credito_devolvido = false;
  if not found then
    return false;
  end if;
  update public.perfis set creditos = creditos + 1 where id = p_usuario;
  insert into public.movimentos_credito (usuario_id, quantidade, motivo, analise_id)
  values (p_usuario, 1, p_motivo, p_analise);
  return true;
end;
$$;

-- Créditos de teste: só quando o saldo chega a zero, para não acumular.
create or replace function public.dar_creditos_teste(p_usuario uuid, p_quantidade integer)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, creditos) values (p_usuario, 0)
  on conflict (id) do nothing;
  update public.perfis set creditos = creditos + p_quantidade
   where id = p_usuario and creditos = 0;
  if not found then
    return false;
  end if;
  insert into public.movimentos_credito (usuario_id, quantidade, motivo)
  values (p_usuario, p_quantidade, 'teste');
  return true;
end;
$$;

revoke execute on function public.debitar_credito(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.devolver_credito(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.dar_creditos_teste(uuid, integer) from public, anon, authenticated;
revoke execute on function public.criar_perfil_novo_usuario() from public, anon, authenticated;
grant execute on function public.debitar_credito(uuid, uuid) to service_role;
grant execute on function public.devolver_credito(uuid, uuid, text) to service_role;
grant execute on function public.dar_creditos_teste(uuid, integer) to service_role;

-- ---------------------------------------------------------------
-- Fotos: pasta privada "fotos", cada pessoa só mexe na própria pasta.
-- Caminho: <id do usuário>/<id da análise>/<foto>.jpg
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "enviar fotos na própria pasta" on storage.objects;
create policy "enviar fotos na própria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "ver as próprias fotos" on storage.objects;
create policy "ver as próprias fotos" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
