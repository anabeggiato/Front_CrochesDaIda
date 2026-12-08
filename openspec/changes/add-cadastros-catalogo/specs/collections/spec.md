# Spec Delta

## Purpose

Permite organizar os produtos em coleções mantidas pela pessoa autenticada no painel administrativo.

## ADDED Requirements

### Requirement: Listar coleções
A tela de Coleções SHALL apresentar todas as coleções retornadas pela API com nome, descrição, situação e ações disponíveis.

#### Scenario: Lista carregada
- **WHEN** a consulta de coleções termina com sucesso
- **THEN** a tela apresenta nome, descrição, situação ativa ou inativa e ações de editar e excluir

#### Scenario: Lista vazia
- **WHEN** não há coleções cadastradas
- **THEN** a tela informa que a lista está vazia e oferece iniciar o cadastro

### Requirement: Cadastrar e editar coleção
A interface SHALL permitir salvar nome obrigatório, slug, descrição opcional e situação ativa da coleção.

#### Scenario: Sugerir slug pelo nome
- **WHEN** a pessoa informa ou altera o nome da coleção no formulário
- **THEN** a interface sugere um slug derivado do nome, que permanece editável e precisa ser confirmado antes de salvar

#### Scenario: Cadastrar coleção
- **WHEN** a pessoa confirma um formulário válido de nova coleção
- **THEN** a aplicação envia nome, slug, descrição e situação por `POST /api/collections` e atualiza a lista após sucesso

#### Scenario: Editar coleção
- **WHEN** a pessoa salva alterações válidas em uma coleção existente
- **THEN** a aplicação envia nome, slug, descrição e situação por `PUT /api/collections/{id}` e atualiza a lista após sucesso

#### Scenario: Nome inválido ou falha ao salvar
- **WHEN** o nome está vazio ou a API/conexão rejeita o cadastro ou edição
- **THEN** a interface informa o erro, preserva os valores e não indica sucesso

### Requirement: Confirmar exclusão de coleção
A interface SHALL pedir confirmação contextual antes de excluir uma coleção e comunicar o resultado da operação.

#### Scenario: Solicitar exclusão
- **WHEN** a pessoa escolhe excluir uma coleção
- **THEN** a confirmação identifica a coleção e permite cancelar ou confirmar

#### Scenario: Exclusão concluída
- **WHEN** a pessoa confirma e a API exclui a coleção
- **THEN** a coleção é removida da lista e a interface comunica sucesso

#### Scenario: Exclusão rejeitada
- **WHEN** a API rejeita a exclusão por vínculo ou outra falha
- **THEN** a coleção permanece na lista e a interface informa que não foi possível excluí-la sem indicar sucesso

### Requirement: Comunicar estados da tela de coleções
A tela SHALL comunicar carregamento, erro recuperável e operação pendente sem apresentar dados fictícios como reais.

#### Scenario: Consulta pendente ou indisponível
- **WHEN** a lista está carregando ou a API falha
- **THEN** a tela apresenta o estado correspondente e oferece nova tentativa quando possível

#### Scenario: Mutação pendente
- **WHEN** cadastro, edição ou exclusão está em andamento
- **THEN** a interface indica processamento e impede submissões repetidas da mesma operação
