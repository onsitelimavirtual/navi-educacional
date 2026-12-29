-- NAVI v4.1.0 — hardening: remover grants de `anon` das tabelas NAVI.
-- PREPARADO EM 29/12/2026, **NÃO EXECUTADO**. Executar manualmente no projeto
-- Supabase compartilhado, após conferir o impacto (outros produtos do mesmo
-- projeto não são tocados: só tabelas public.navi_* usadas pelo front).
-- Idempotente: pode rodar mais de uma vez. Não altera dados.
-- Tabelas reais usadas pelo front: navi_projects, navi_intelligence_state,
-- navi_indicators, navi_indicator_runs.
do $$
declare
  t text;
begin
  foreach t in array array[
    'navi_projects',
    'navi_intelligence_state',
    'navi_indicators',
    'navi_indicator_runs'
  ]
  loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on table public.%I from anon', t);
      execute format('revoke all on table public.%I from public', t);
      -- Usuário logado continua com CRUD, sempre filtrado pelas policies RLS
      -- por auth.uid() já existentes em cada tabela.
      execute format(
        'grant select, insert, update, delete on table public.%I to authenticated', t);
    end if;
  end loop;
end $$;

-- Conferência pós-execução (rodar e guardar o resultado como evidência):
-- select table_name, grantee, privilege_type
-- from information_schema.role_table_grants
-- where table_schema = 'public' and table_name like 'navi_%'
-- order by table_name, grantee, privilege_type;
-- Esperado: nenhum grant para `anon`/`public` nas tabelas acima.
