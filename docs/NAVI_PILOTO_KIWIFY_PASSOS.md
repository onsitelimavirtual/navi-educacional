# NAVI — Piloto assistido e licença: passos que dependem de Nailson

Estado em 29/12/2026 (v4.1.0): página `piloto.html` preparada **sem preço e
sem checkout** (CTA por e-mail), estrutura de licença preparada no código e
em migration **não executada**. Nada foi criado no Kiwify nem no Supabase
por esta entrega.

## 1. Executar as migrations preparadas (Supabase compartilhado)

Arquivos em `supabase/migrations/`, nesta ordem, um por vez, conferindo o
resultado de cada um antes do próximo:

1. `202612290001_navi_hardening_anon_grants.sql` — revoga grants de `anon`
   nas tabelas NAVI. Rodar a consulta de conferência comentada no fim do
   arquivo e guardar o resultado.
2. `202612290002_navi_licenses.sql` — cria `navi_licenses` (leitura só da
   própria licença; escrita administrativa).
3. `202612290003_navi_page_visits.sql` — cria o contador agregado e as RPCs.

Depois de executar: abrir https://navi.limavirtual.online/ logado e conferir
o selo "Plano: gratuito" e o contador "Visitas registradas nesta página".
Antes da execução, nenhum dos dois aparece (fallback silencioso) — isso é o
comportamento esperado, não erro.

Também no painel do Supabase (projeto compartilhado, avaliar impacto nos
outros produtos antes): opções de MFA e proteção contra senhas vazadas,
pendência já registrada na homologação da v4.0.

## 2. Definir a oferta do piloto

Decisões de Nailson, antes de qualquer preço público:

- Formato: piloto por turma/instituição (recomendado) e/ou licença individual.
- Duração do piloto e o que está incluído (implantação, formação de condutor,
  acompanhamento, fechamento com evidências).
- Preço do piloto e, se houver, da licença individual e seu prazo
  (ex.: 180 dias, como nos outros produtos).
- Garantia e suporte prometidos — só prometer o que será cumprido.

## 3. Criar o produto no Kiwify (conta de Nailson)

1. Criar o produto do piloto/licença com nome, descrição honesta (sem
   prometer IA que constrói sozinha nem publicação automática) e o preço
   decidido no passo 2.
2. Configurar a entrega: o acesso é liberado gravando a licença em
   `navi_licenses` para o e-mail/usuário do comprador. Enquanto não houver
   webhook, a liberação é manual: conferir a compra, localizar o usuário no
   Supabase Auth pelo e-mail e inserir a licença (exemplo comentado na
   migration `202612290002`).
3. Fazer uma compra de teste e percorrer o caminho do comprador inteiro:
   pagar → receber confirmação → licença gravada → entrar no NAVI com o
   mesmo e-mail → selo de plano visível. Só anunciar depois disso.
4. Enviar o link oficial do checkout para inserir em `piloto.html` no ponto
   marcado com o comentário `PONTO DE INSERÇÃO DO CHECKOUT`, junto do preço
   aprovado.

## 4. Webhook futuro (quando o volume justificar)

Edge Function que recebe a confirmação do Kiwify, valida a assinatura,
localiza/cria o usuário pelo e-mail e grava/atualiza `navi_licenses`
(origem `kiwify`, referência do pedido). Exige segredo do webhook guardado
fora do repositório e teste ponta a ponta com compra real de baixo valor.
