# NAVI v4.1.0 — Lotes de coerência, confiança e piloto (29/12/2026)

Publicação direta na branch `oportunidades`, endereço oficial
https://navi.limavirtual.online/. Responsável: Nailson Rodrigues de Lima.
Contato oficial em todas as superfícies: contato@limavirtual.com.br.

## Lote 1 — Coerência

- Termos de Uso e Política de Privacidade reescritos para a realidade:
  login Google, sincronização no Supabase com RLS por usuário, contingência
  local, exclusão de conta/dados por solicitação ao e-mail de contato,
  atualização em 29/12/2026. Sem promessa de IA integrada ou publicação
  automática; Cyber sintético e defensivo.
- Homepage: bloco de limites corrigido (sincroniza logado; sem login,
  rascunho local; não executa código nem chama IA).
- Versão principal única **NAVI v4.1.0** em todos os motores/módulos e
  superfícies: Web, Apps, Cyber, Studio, Intelligence Engine, Quality
  Engine, Prompt Optimizer, QA Lab, Template Hub, Documentation Studio,
  Tutoriais, Piloto, Termos e Privacidade — título, cabeçalho e rodapé.
  Sai o selo "Studio 2.0"; exportações JSON carregam `version: 4.1.0`.
  Constante única `NAVI_VERSION` em `assets/navi-platform.js`.
- Validação visível e acessível (aria-live) no gerador Web, no Apps e no
  Cyber: objetivo/problema curto ou decisão faltante mostra mensagem, foca o
  campo e não mantém o resultado anterior como se fosse novo.
- Menu superior no celular quebra em linhas (sem corte silencioso); grades
  e tabelas do Studio contidas sem rolagem lateral da página.

## Lote 2 — Confiança

- CSP via meta em todas as páginas, compatível com Supabase, Google auth e
  CDNs usados (jsdelivr, cdnjs).
- supabase-js fixado em 2.121.0 (versão que o `@2` resolvia em 29/12/2026).
- PWA: `manifest.webmanifest` + `sw.js` network-first para HTML/scripts,
  cache `navi-v4.1.0-r2`, atualização sem loop, registro em todas as páginas
  via `assets/navi-platform.js`. Ícone SVG do logo (o canal de publicação
  não transporta PNG binário; gerar 192/512 fica como melhoria futura).
- Migration de hardening **preparada e não executada**:
  `supabase/migrations/202612290001_navi_hardening_anon_grants.sql`.
- Guia de reteste logado A/B: `docs/NAVI_RETESTE_AB_V4.1.md` (não executado
  nesta entrega).

## Lote 3 — Piloto e licença (estrutura)

- Nova página `piloto.html`: piloto assistido para escolas/cursos, limites
  honestos, CTA por e-mail, **sem preço inventado e sem checkout falso**;
  ponto de inserção do checkout marcado em comentário no código.
- Licença: migration **não executada**
  `supabase/migrations/202612290002_navi_licenses.sql` + selo de plano no
  front com fallback silencioso enquanto a tabela não existir.
- Contador de visitas agregado: migration **não executada**
  `supabase/migrations/202612290003_navi_page_visits.sql` + front com
  fallback para o contador local, nunca número falso.
- Passos de Nailson (SQL, oferta, Kiwify): `docs/NAVI_PILOTO_KIWIFY_PASSOS.md`.

## Não executado nesta entrega

Nenhum SQL no Supabase real, nenhum produto/preço no Kiwify, nenhum reteste
logado A/B. Documentos históricos em `docs/` anteriores à v4.1.0 foram
mantidos como registro e podem citar a versão e o contato antigos.
