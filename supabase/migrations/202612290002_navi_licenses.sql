-- NAVI v4.1.0 — licenças por usuário (estrutura do Lote 3).
-- PREPARADO EM 29/12/2026, **NÃO EXECUTADO**. O front já lê esta tabela com
-- fallback silencioso: enquanto ela não existir, nenhum selo de plano aparece
-- e nada quebra. Executar manualmente no projeto Supabase compartilhado.
-- Escrita é só administrativa (service role / painel): usuário logado apenas
-- lê a própria licença. Webhook de checkout futuro deve gravar via backend.
create table if not exists public.navi_licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plano text not null check (char_length(plano) between 2 and 60),
  validade timestamptz,
  origem text not null default 'manual'
    check (origem in ('manual', 'kiwify', 'piloto', 'cortesia')),
  referencia text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists navi_licenses_user_validade_idx
  on public.navi_licenses(user_id, validade desc);

alter table public.navi_licenses enable row level security;
drop policy if exists "NAVI users read own licenses" on public.navi_licenses;
create policy "NAVI users read own licenses" on public.navi_licenses
  for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.navi_licenses from anon;
revoke all on table public.navi_licenses from public;
revoke insert, update, delete on table public.navi_licenses from authenticated;
grant select on table public.navi_licenses to authenticated;

-- Conceder uma licença manualmente (exemplo; trocar os valores):
-- insert into public.navi_licenses (user_id, plano, validade, origem)
-- values ('<uuid do usuário>', 'Piloto', now() + interval '180 days', 'piloto');
