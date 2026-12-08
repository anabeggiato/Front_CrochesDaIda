# sales Specification

## Purpose

Permite que a pessoa autenticada acompanhe e mantenha as vendas do negócio pelo painel, respeitando os contratos da API, as regras de estoque e as ações disponíveis para cada situação.

## Requirements

### Requirement: Listar, filtrar e paginar vendas

A tela de Vendas SHALL apresentar as vendas retornadas pela API em páginas de até 20 itens por padrão e permitir filtros por período, canal e situação.

#### Scenario: Abrir a lista

- **WHEN** uma pessoa autenticada abre Vendas
- **THEN** a aplicação consulta `GET /api/sales` com `page=1` e `pageSize=20` e apresenta data e hora, canal, situação, subtotal, desconto e total de cada venda

#### Scenario: Aplicar filtros

- **WHEN** a pessoa seleciona datas, canal ou situação válidos
- **THEN** a aplicação consulta a página 1 com os filtros correspondentes, usando datas inclusivas no fuso de São Paulo e os valores de situação `Completed` ou `Cancelled`

#### Scenario: Período inválido

- **WHEN** a data inicial é posterior à data final
- **THEN** a aplicação informa o erro e não consulta a lista até que o período seja válido

#### Scenario: Navegar pelas páginas

- **WHEN** há mais resultados que a página atual
- **THEN** a interface informa a página, o total de resultados e permite avançar ou voltar sem exceder os limites da API

#### Scenario: Lista vazia ou indisponível

- **WHEN** a consulta não encontra vendas ou falha
- **THEN** a interface comunica o estado e, em caso de falha recuperável, oferece nova tentativa sem apresentar dados de exemplo

### Requirement: Consultar o detalhe de uma venda

A pessoa SHALL poder abrir o detalhe de uma venda e ver os dados, valores e itens retornados pela API.

#### Scenario: Abrir detalhe

- **WHEN** a pessoa aciona “Ver” em uma venda
- **THEN** a aplicação consulta `GET /api/sales/{id}` e apresenta canal, data e hora, situação em português, observações, subtotal, desconto geral, total e itens com produto, quantidade, preço unitário, desconto e total líquido

#### Scenario: Ações para venda concluída

- **WHEN** o detalhe pertence a uma venda concluída
- **THEN** a interface oferece ações para editar os campos permitidos ou iniciar o cancelamento confirmado

#### Scenario: Ações para venda cancelada

- **WHEN** o detalhe pertence a uma venda cancelada
- **THEN** a interface informa a situação cancelada e não oferece edição nem novo cancelamento

#### Scenario: Venda não encontrada

- **WHEN** o detalhe retorna `404`
- **THEN** a interface informa que a venda não foi encontrada e permite voltar à lista

### Requirement: Criar venda em três etapas

A interface SHALL coletar cabeçalho, itens e revisão antes de enviar uma venda válida, mantendo os dados entre as etapas.

#### Scenario: Informar cabeçalho

- **WHEN** a pessoa inicia uma venda
- **THEN** pode informar canal ativo, data e hora de São Paulo, desconto geral não negativo e com até duas casas decimais, e observações de até 750 caracteres

#### Scenario: Selecionar itens

- **WHEN** a pessoa adiciona itens à venda
- **THEN** pode selecionar um ou mais produtos disponíveis, informar quantidade inteira maior que zero e desconto não negativo de até duas casas decimais, e vê preço e estoque como somente leitura

#### Scenario: Validar descontos

- **WHEN** um desconto de item excede o preço unitário vezes a quantidade, ou o desconto geral excede o subtotal líquido dos itens
- **THEN** a interface informa o limite e impede avançar ou enviar até a correção

#### Scenario: Revisar venda

- **WHEN** a pessoa chega à etapa de revisão
- **THEN** vê canal e data, subtotal líquido dos itens, soma dos descontos nos itens, desconto geral e total estimado, identificando que os valores finais serão calculados pelo servidor

#### Scenario: Registrar venda

- **WHEN** a pessoa confirma uma revisão válida
- **THEN** a aplicação envia `POST /api/sales` com canal, data em ISO 8601 com offset de São Paulo, desconto geral, observações e itens contendo somente identificador do produto, quantidade e desconto

#### Scenario: Criação bem-sucedida

- **WHEN** a API cria a venda
- **THEN** a interface fecha o fluxo, comunica sucesso e apresenta os valores retornados pelo servidor, atualizando a listagem e os dados de estoque usados em novas vendas

#### Scenario: Conflito de estoque ou disponibilidade

- **WHEN** `POST /api/sales` retorna `409`
- **THEN** a interface mantém o fluxo e os dados, informa o produto em conflito quando identificado e permite corrigir os itens antes de tentar novamente

#### Scenario: Dados inválidos ou falha de conexão

- **WHEN** a criação retorna `400` ou falha por indisponibilidade
- **THEN** a interface mantém os dados informados, apresenta uma mensagem legível e não indica sucesso

### Requirement: Editar somente os campos permitidos da venda

A interface SHALL permitir editar canal, data e hora, desconto geral e observações de uma venda concluída, preservando seus itens.

#### Scenario: Editar venda concluída

- **WHEN** a pessoa escolhe editar uma venda concluída
- **THEN** pode alterar somente canal, data e hora, desconto geral e observações; os itens não são editáveis

#### Scenario: Salvar edição

- **WHEN** a pessoa salva valores válidos
- **THEN** a aplicação envia `PUT /api/sales/{id}` com os campos permitidos e atualiza a lista e o detalhe após sucesso

#### Scenario: Edição rejeitada

- **WHEN** a API retorna `404`, `409` ou erro recuperável ao salvar
- **THEN** a interface informa a falha e não apresenta os dados como salvos

### Requirement: Cancelar uma venda concluída com confirmação

A interface SHALL exigir confirmação contextual antes de cancelar uma venda e comunicar que o estoque será restaurado e a venda não poderá ser alterada depois.

#### Scenario: Confirmar cancelamento

- **WHEN** a pessoa solicita cancelar uma venda concluída
- **THEN** a confirmação mostra data, canal e total, explica a restauração do estoque e permite voltar sem alterar a venda

#### Scenario: Cancelamento bem-sucedido

- **WHEN** a pessoa confirma o cancelamento e a API retorna sucesso
- **THEN** a aplicação envia `PATCH /api/sales/{id}/cancel`, apresenta a situação cancelada, atualiza lista e detalhe e atualiza dados de estoque

#### Scenario: Cancelamento repetido ou venda ausente

- **WHEN** o cancelamento retorna `409` ou `404`
- **THEN** a interface informa respectivamente que a venda já está cancelada ou não foi encontrada e não indica uma nova alteração bem-sucedida

### Requirement: Respeitar sessão e estados das operações de vendas

As operações de vendas SHALL apresentar estados pendentes e tratar a sessão inválida pelo comportamento central de autenticação.

#### Scenario: Operação pendente

- **WHEN** uma consulta, criação, edição ou cancelamento está em andamento
- **THEN** a interface comunica o processamento e impede submissões repetidas na mesma operação

#### Scenario: Sessão expirada

- **WHEN** uma operação retorna `401`
- **THEN** o cliente central limpa a sessão e redireciona ao login sem repetir a chamada
