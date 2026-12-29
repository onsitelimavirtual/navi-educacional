# NAVI v4.1.0 — Guia de reteste logado A/B

**Estado: NÃO executado nesta entrega.** Este guia é o roteiro para Nailson
executar com duas contas Google reais e registrar a evidência. Só depois do
reteste aprovado é que se declara o isolamento reprova­do na v4.1.0.

Endereço oficial: https://navi.limavirtual.online/

## Preparação

- Conta A e conta B (Google), de preferência em navegadores/perfis diferentes
  ou um no celular e outro no computador.
- Anotar data, aparelho e navegador de cada conta.

## Roteiro

1. **Conta A** entra em https://navi.limavirtual.online/ pelo botão
   "Entrar com Google" (o seletor de contas deve aparecer). Conferir o nome
   exibido na faixa de autenticação.
2. Conta A gera um briefing no NAVI Web e clica em **Salvar rascunho**.
   Esperado: "Salvo e sincronizado ✓" e o projeto em "Meus projetos".
3. Conta A salva também um projeto no **Apps**, um relatório no **Cyber** e
   um projeto no **Studio**.
4. **Conta B** entra (outro perfil/aparelho). Esperado: "Meus projetos"
   vazio nos módulos — nenhum projeto da conta A visível.
5. Conta B cria um projeto próprio e salva.
6. Voltar à **conta A** e atualizar as listas. Esperado: só os projetos da
   conta A; o projeto da conta B não aparece.
7. Conta A exclui um projeto dela. Esperado: some da lista da A e nada muda
   na conta B.
8. Sair nas duas contas e entrar de novo. Esperado: projetos persistem.
9. Repetir a abertura no celular (viewport estreito): menu sem corte,
   tabela/grades do Studio sem rolagem lateral da página, validação do
   gerador mostrando mensagem ao tentar gerar com objetivo curto.
10. Se as migrations de licença/contador já tiverem sido executadas:
    conferir o selo "Plano:" na faixa de autenticação e o contador
    "Visitas registradas nesta página" no rodapé da página inicial.

## Evidência a guardar

- Prints ou gravação curta de cada passo, com a conta identificável.
- Data, aparelhos e navegadores usados.
- Qualquer divergência do esperado, com a mensagem exata exibida.

## Critério de aprovação

Isolamento aprovado somente se: B nunca vê dados de A (e vice-versa),
salvar/excluir afeta só a própria conta e a persistência após sair/entrar
confere nas duas contas.
