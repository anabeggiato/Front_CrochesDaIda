# Tasks

## 1. Contratos e integração de produtos

- [x] 1.1 Confirmar payloads e erros reais de produtos, categorias e coleções com o contrato/backend; alinhar a inclusão de `CategoryId` no DTO de leitura antes de habilitar edição e documentar o contrato acordado, verificando que um produto pode ser carregado e enviado ao `PUT` preservando a categoria correta.
- [x] 1.2 Criar tipos/esquemas, adaptadores e testes colocalizados para listar/criar/editar/excluir produto e ajustar saldo pelos endpoints documentados, verificando payloads, validações, respostas e erros sem backend real nos testes.
- [x] 1.3 Criar hooks TanStack Query e testes colocalizados para as consultas e mutações, invalidando lista de Produtos e `salesKeys.products` após mutações, verificando que o saldo e disponibilidade usados por Vendas são atualizados.

## 2. Listagem e operações da interface

- [x] 2.1 Criar a página/tabela de produtos e testes colocalizados, resolvendo categoria/coleção por IDs dos cadastros auxiliares e apresentando preço, disponibilidade, estoque e ações conforme o protótipo; verificar estados carregando, vazio, erro e lista preenchida sem dados fictícios.
- [x] 2.2 Criar o diálogo de cadastro/edição em três etapas com validação por etapa, campos, seletores e unidades do protótipo, incluindo testes de navegação, retenção de valores e erros; verificar que estoque inicial só aparece no cadastro e nunca é enviado no `PUT`.
- [x] 2.3 Criar o popup de ajuste de estoque e seus testes, exibindo saldo atual somente para leitura e enviando novo saldo absoluto inteiro não negativo; verificar atualização após sucesso e retenção do valor anterior em falha.
- [x] 2.4 Criar confirmação de exclusão e tratamento de falha por vínculo com testes; verificar que o produto permanece listado quando a exclusão falha e que a pessoa recebe orientação para desativar disponibilidade.

## 3. Navegação e integração

- [x] 3.1 Registrar `/produtos` no roteador dentro do layout protegido e criar/atualizar testes de navegação; verificar acesso com sessão, redirecionamento sem sessão e destaque do item Produtos já existente na sidebar.
- [x] 3.2 Verificar os fluxos integrados de listar, criar, editar após resolução do contrato de categoria, ajustar estoque e excluir, além de lint, tipos, testes e build; corrigir regressões sem alterar outras rotas ou contratos da API.
