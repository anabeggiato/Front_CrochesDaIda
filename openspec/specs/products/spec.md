# products Specification

## Purpose

Permite à pessoa autenticada manter o catálogo de produtos e seus saldos de estoque pelo painel, com dados coerentes com a API e os fluxos de cadastro mostrados nos protótipos.

## Requirements

### Requirement: Listar produtos e dados relacionados
A tela de Produtos SHALL apresentar a lista completa de produtos retornada pela API, identificando categoria e coleção por seus nomes e exibindo preço, disponibilidade e saldo.

#### Scenario: Lista carregada
- **WHEN** a consulta de produtos e dos cadastros relacionados é concluída
- **THEN** a tela apresenta nome, descrição, categoria, coleção, preço em reais, situação, estoque e ações disponíveis para cada produto

#### Scenario: Resolver nomes relacionados
- **WHEN** os produtos contêm identificadores de categoria e coleção
- **THEN** a tela associa os nomes obtidos dos cadastros de categorias e coleções sem exibir os IDs técnicos como rótulos

#### Scenario: Lista vazia
- **WHEN** não há produtos cadastrados
- **THEN** a tela informa que a lista está vazia e oferece iniciar o cadastro de produto

### Requirement: Criar produto em três etapas
A interface SHALL coletar e validar os dados do produto em três etapas e enviar o cadastro somente após confirmação na última etapa.

#### Scenario: Informar dados básicos
- **WHEN** a pessoa inicia o cadastro
- **THEN** pode informar nome obrigatório, descrição opcional, categoria existente e coleção, selecionadas por nomes legíveis

#### Scenario: Informar medidas e preço
- **WHEN** a pessoa avança para a segunda etapa
- **THEN** informa altura em centímetros, largura em centímetros, peso em gramas e preço em reais, todos maiores que zero

#### Scenario: Informar disponibilidade e estoque inicial
- **WHEN** a pessoa avança para a terceira etapa de criação
- **THEN** pode definir disponibilidade para venda e estoque inicial inteiro não negativo, cujo padrão é zero

#### Scenario: Validar etapa antes de avançar
- **WHEN** a pessoa tenta avançar com campos inválidos na etapa atual
- **THEN** a interface apresenta erros associados aos campos e permanece na etapa para correção

#### Scenario: Criar produto
- **WHEN** a pessoa confirma um produto válido
- **THEN** a aplicação envia os campos aceitos por `POST /api/products`, comunica sucesso e atualiza a lista

#### Scenario: Falha ao criar produto
- **WHEN** o servidor rejeita o cadastro ou a conexão falha
- **THEN** a interface mantém os valores informados, comunica a falha e não indica sucesso

### Requirement: Editar produto sem alterar estoque
A interface SHALL permitir editar os dados cadastrais em três etapas e preservar o saldo, que só pode ser alterado pelo fluxo próprio de estoque.

#### Scenario: Abrir edição
- **WHEN** a pessoa escolhe editar um produto
- **THEN** o formulário é preenchido com os dados atuais e mantém a categoria e a coleção correspondentes ao produto

#### Scenario: Salvar edição
- **WHEN** a pessoa confirma alterações válidas
- **THEN** a aplicação envia os campos aceitos por `PUT /api/products/{id}`, sem `StockQuantity`, e atualiza a lista após sucesso

#### Scenario: Identificador de categoria ausente
- **WHEN** a API não fornece o `CategoryId` necessário para preencher ou enviar a edição
- **THEN** a interface não presume nem substitui a categoria e comunica que não é possível editar com segurança até obter o identificador correto

### Requirement: Ajustar estoque pelo novo saldo absoluto
A interface SHALL permitir substituir o saldo atual por um novo saldo inteiro não negativo, deixando explícito que a operação não registra entrada, saída ou histórico.

#### Scenario: Informar novo saldo
- **WHEN** a pessoa escolhe “Ajustar estoque” em um produto
- **THEN** o popup mostra produto e saldo atual somente para leitura, campo de novo saldo e explicação de que o valor substituirá o saldo atual

#### Scenario: Salvar novo saldo
- **WHEN** a pessoa confirma um novo saldo válido
- **THEN** a aplicação envia `PATCH /api/products/{id}/stock` com `stockQuantity` e atualiza o saldo exibido após sucesso

#### Scenario: Rejeitar saldo inválido ou falha
- **WHEN** o novo saldo é negativo, não inteiro, ou a API/conexão rejeita a operação
- **THEN** a interface informa o erro, não apresenta o novo saldo como salvo e permite corrigir ou tentar novamente

### Requirement: Excluir produto com confirmação
A interface SHALL exigir confirmação contextual antes de excluir um produto e comunicar quando vínculos impedirem a exclusão.

#### Scenario: Confirmar exclusão
- **WHEN** a pessoa solicita excluir um produto
- **THEN** a confirmação identifica o produto e oferece cancelar ou confirmar a exclusão

#### Scenario: Exclusão concluída
- **WHEN** a pessoa confirma e a API conclui a exclusão
- **THEN** a aplicação remove o produto da lista e comunica sucesso

#### Scenario: Exclusão impedida por vínculo
- **WHEN** a API rejeita a exclusão devido a vendas ou outro vínculo
- **THEN** a interface mantém o produto na lista, explica que ele não pode ser removido e orienta desativar sua disponibilidade

### Requirement: Comunicar estados das operações de produtos
A interface SHALL representar carregamento, falha recuperável e sucesso nas consultas e mutações de produtos sem apresentar dados fictícios como dados reais.

#### Scenario: Consulta pendente ou falha recuperável
- **WHEN** a lista ou os dados auxiliares estão carregando ou falham por indisponibilidade
- **THEN** a tela comunica o estado e oferece nova tentativa quando a falha for recuperável

#### Scenario: Operação pendente
- **WHEN** cadastro, edição, exclusão ou ajuste de estoque está em andamento
- **THEN** a interface indica processamento e impede submissões repetidas da mesma operação

#### Scenario: Sessão expirada
- **WHEN** qualquer operação de produto recebe `401`
- **THEN** o cliente central limpa a sessão e encaminha a pessoa ao login sem repetir a chamada
