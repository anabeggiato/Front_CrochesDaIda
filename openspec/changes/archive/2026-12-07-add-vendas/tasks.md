# Tasks

## 1. Contratos, adaptadores e utilitários

- [x] 1.1 Definir e validar os tipos/schemas dos DTOs de lista paginada, detalhe, criação/edição, produto e canal com base nos records do backend; verificar payloads representativos e rejeição de campos ou formatos inválidos em testes colocalizados.
- [x] 1.2 Implementar adaptadores autenticados para lista, detalhe, dados auxiliares, criação, edição e cancelamento usando `apiFetch`; verificar rotas, parâmetros camelCase, corpos sem preço unitário e propagação de `400`, `404` e `409` com testes sem backend de produção.
- [x] 1.3 Criar utilitários de moeda em centavos e conversão entre data/hora local de São Paulo e ISO 8601 com offset; verificar descontos, arredondamento, datas de borda e independência do fuso do navegador em testes colocalizados.
- [x] 1.4 Criar hooks de consulta/mutação com chaves que incluam filtros e página, sem retry de mutações; verificar cache e invalidação de lista/detalhe e produtos após as mutações correspondentes com testes de TanStack Query.

## 2. Lista e detalhe de vendas

- [x] 2.1 Implementar `/vendas` com filtros de período, canal e situação, tabela com data/canal/situação/subtotal/desconto/total e paginação de 20 itens; verificar parâmetros inclusivos, tradução de status, reset de página após filtro e estados de carregamento/vazio/erro em testes de interface.
- [x] 2.2 Implementar o diálogo acessível de detalhe com campos, itens e totais do servidor; exibir ações de editar/cancelar somente para vendas concluídas e testar a ausência dessas ações em vendas canceladas, carregamento, `404` e fechamento acessível.
- [x] 2.3 Implementar componentes de diálogo compartilhados pela lista e pelos fluxos de venda, com foco acessível, fechamento por `Esc`, alvos de toque e layout rolável em viewport pequena; verificar teclado, foco e comportamento responsivo em testes colocalizados.

## 3. Criação de venda

- [x] 3.1 Implementar o estado persistente e o formulário da etapa 1 (canal ativo, data/hora, desconto geral e observações) com validação parcial por React Hook Form/Zod; verificar opções ativas, limites e retorno entre etapas sem perda de valores em testes.
- [x] 3.2 Implementar a etapa 2 com linhas dinâmicas de produtos disponíveis, quantidade, desconto por item, preço/estoque somente leitura e totais calculados em centavos; verificar inclusão/remoção de linhas, estoque informativo, validações e cálculos com testes de componente e utilitários.
- [x] 3.3 Implementar a etapa 3 de revisão e submissão por `POST /api/sales`, usando apenas os campos aceitos; verificar totais exibidos, sucesso com valores do servidor, prevenção de envio repetido e `409` mantendo os dados para correção em testes de interface e mutação.

## 4. Edição e cancelamento

- [x] 4.1 Implementar o diálogo de edição de venda concluída para canal, data/hora, desconto geral e observações, sem controles de item; verificar validação, payload `PUT /api/sales/{id}`, recálculo autoritativo e tratamento de `400`/`404`/`409` em testes.
- [x] 4.2 Implementar confirmação contextual de cancelamento com data, canal, total e aviso sobre estoque restaurado/irreversibilidade; verificar voltar sem mutação, `PATCH /api/sales/{id}/cancel`, conflito de cancelamento repetido, atualização de lista/detalhe/produtos e bloqueio de submissão duplicada.

## 5. Integração e verificação final

- [x] 5.1 Registrar a página no caminho protegido `/vendas` e alinhar o item ativo do menu existente; verificar navegação autenticada, proteção por sessão e retorno ao login por `401` com testes de roteamento/layout.
- [x] 5.2 Executar a suíte completa, lint, verificação de tipos e build; verificar que filtros, paginação, detalhe, criação (incluindo `409`), edição, cancelamento, cache e estados de sessão funcionam em conjunto.
