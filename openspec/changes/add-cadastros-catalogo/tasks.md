# Tasks

## 1. Contratos da API e compatibilidade

- [x] 1.1 Ajustar `DELETE /api/categories/{id}` para retornar `409 Conflict` com código/detalhe estável quando houver produto vinculado, manter falhas inesperadas como erro genérico e cobrir os cenários com testes do backend.
- [x] 1.2 Padronizar a rota de atualização de coleção como `PUT /api/collections/{id}` e verificar por teste ou teste de integração que o caminho usado pelo frontend responde corretamente.
- [x] 1.3 Atualizar `docs/ESCOPO_TELAS_FRONTEND.md` com o contrato de conflito de categoria e os caminhos canônicos usados pelas telas; conferir que a documentação corresponde aos endpoints implementados.

## 2. Categorias

- [x] 2.1 Criar schemas, tipos, adaptadores e hooks de consulta/mutação para categorias; cobrir DTOs, validação de nome, respostas e invalidação de `productKeys.categories` com testes unitários.
- [x] 2.2 Implementar a listagem de categorias no padrão das telas existentes, com estados carregando, vazio e erro recuperável, tabela de nome/descrição/situação e ações; verificar interações e renderização com testes de componente.
- [x] 2.3 Implementar cadastro e edição de categoria em popup com nome, descrição opcional e toggle ativo; verificar preenchimento, validação, submissão pendente, sucesso e falha com testes.
- [x] 2.4 Implementar confirmação de exclusão e estado bloqueado por vínculo, incluindo ação para desativar via atualização; verificar que apenas o conflito identificado oferece essa ação e que sucesso/falha atualizam ou preservam a lista em testes.

## 3. Coleções

- [x] 3.1 Criar schemas, tipos, adaptadores e hooks de consulta/mutação para coleções; cobrir o slug do DTO, validação e invalidação de `productKeys.collections` com testes unitários.
- [x] 3.2 Implementar a listagem no padrão das telas existentes, com estados carregando, vazio e erro, tabela de nome/descrição/situação e ações; verificar com testes de componente.
- [x] 3.3 Implementar cadastro e edição em popup com sugestão de slug editável/confirmável, descrição opcional e toggle ativo, além de confirmação de exclusão; verificar formulário, mutações e falhas com testes.

## 4. Canais de venda

- [x] 4.1 Criar schemas, tipos, adaptadores e hooks de consulta/mutação de canais; cobrir descrição anulável, validação e invalidação de `salesKeys.channels` com testes unitários.
- [x] 4.2 Implementar listagem no padrão das telas existentes e formulário/edição em popup com nome, descrição opcional e toggle ativo; cobrir estados e interações com testes de componente.
- [x] 4.3 Implementar confirmação de exclusão de canal e tratamento de erro preservando a linha em caso de falha; verificar estados pendentes e resultados com testes.

## 5. Navegação e integração

- [x] 5.1 Registrar as rotas protegidas e itens ativos de navegação para categorias, coleções e canais; verificar acesso com sessão, redirecionamento sem sessão e seleção correta do item lateral em testes de rota/layout.
- [x] 5.2 Verificar a integração das invalidações com Produtos e Vendas para refletir nomes atualizados e canais ativos nos seletores; cobrir os fluxos combinados com testes de integração.
- [x] 5.3 Executar lint, verificação de tipos, suíte de testes e build do frontend, além da suíte backend afetada, e corrigir qualquer falha antes de concluir o change.
