-- NAVI v4.1.0 — contador de visitas agregado por página (Lote 3).
-- PREPARADO EM 29/12/2026, **NÃO EXECUTADO**. O front chama as RPCs abaixo
-- com fallback silencioso para o contador local enquanto elas não existirem.
-- Desenho: tabela sem acesso direto (RLS ligada, nenhum grant de tabela);
-- só as funções security definer leem/incrementam o total agregado.
-- Não guarda IP, usuário nem qualquer dado pessoal: só caminho + total.
create table if not exists public.navi_page_visits (
  path text primary key check (char_length(path) between 1 and 200),
  visits bigint not null default 0 check (visits >= 0),
  updated_at timestamptz not null default now()
);
alter table public.navi_page_visits enable row level security;
revoke all on table public.navi_page_visits from anon;
revoke all on table public.navi_page_visits from public;
revoke all on table public.navi_page_visits from authenticated;

create or replace function public.navi_register_visit(p_path text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  total bigint;
  clean_path text := left(coalesce(nullif(trim(p_path), ''), '/'), 200);
begin
  if clean_path not like '/%' then
    clean_path := '/' || clean_path;
  end if;
  insert into public.navi_page_visits (path, visits, updated_at)
  values (clean_path, 1, now())
  on conflict (path) do update
    set visits = public.navi_page_visits.visits + 1,
        updated_at = now()
  returning visits into total;
  return total;
end;
$$;

create or replace function public.navi_page_visits_total(p_path text)
returns bigint
language sql
security definer
set search_path = ''
as $$
  select coalesce(
    (select visits from public.navi_page_visits
      where path = left(coalesce(nullif(trim(p_path), ''), '/'), 200)),
    0);
$$;

revoke all on function public.navi_register_visit(text) from public;
revoke all on function public.navi_page_visits_total(text) from public;
grant execute on function public.navi_register_visit(text) to anon, authenticated;
grant execute on function public.navi_page_visits_total(text) to anon, authenticated;
