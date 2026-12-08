# Spec Delta

## Purpose

Permite manter as categorias usadas para organizar produtos no painel administrativo autenticado.

## ADDED Requirements

### Requirement: Listar categorias
A tela de Categorias SHALL apresentar todas as categorias retornadas pela API com nome, descrição, situação e ações disponíveis.

#### Scenario: Lista carregada
- **WHEN** a consulta de categorias termina com sucesso
- **THEN** a tela apresenta nome, descrição, situação ativa ou inativa e ações de editar e excluir

#### Scenario: Lista vazia
- **WHEN** não há categorias cadastradas
- **THEN** a tela informa que a lista está vazia e oferece iniciar o cadastro

### Requirement: Cadastrar e editar categoria
A interface SHALL permitir salvar nome obrigatório, descrição opcional e situação ativa da categoria.

#### Scenario: Cadastrar categoria
- **WHEN** a pessoa confirma um formulário válido de nova categoria
- **THEN** a aplicação envia os campos aceitos por `POST /api/categories` e atualiza a lista após sucesso

#### Scenario: Editar categoria
- **WHEN** a pessoa salva alterações válidas em uma categoria existente
- **THEN** a aplicação envia nome, descrição e situação por `PUT /api/categories/{id}` e atualiza a lista após sucesso

#### Scenario: Nome inválido ou falha ao salvar
- **WHEN** o nome está vazio ou a API/conexão rejeita o cadastro ou edição
- **THEN** a interface informa o erro, preserva os valores e não indica sucesso

### Requirement: Confirmar exclusão e tratar categoria vinculada
A interface SHALL confirmar a exclusão e oferecer desativação quando a API informar que produtos vinculados impedem a remoção.

#### Scenario: Solicitar exclusão
- **WHEN** a pessoa escolhe excluir uma categoria
- **THEN** a confirmação identifica a categoria e permite cancelar ou confirmar

#### Scenario: Exclusão concluída
- **WHEN** a pessoa confirma e a API exclui a categoria
- **THEN** a categoria é removida da lista e a interface comunica sucesso

#### Scenario: Exclusão bloqueada por produtos
- **WHEN** `DELETE /api/categories/{id}` retorna conflito identificando produtos vinculados
- **THEN** a interface informa que há produtos usando a categoria e oferece desativá-la

#### Scenario: Desativar categoria vinculada
- **WHEN** a pessoa escolhe desativar na confirmação de exclusão bloqueada
- **THEN** a aplicação envia a atualização da categoria com `isActive` falso, mantém a categoria na lista e comunica o resultado

#### Scenario: Falha inesperada ao excluir ou desativar
- **WHEN** a operação falha por motivo diferente de um vínculo identificado
- **THEN** a interface comunica uma falha recuperável sem afirmar que a categoria está vinculada ou alterada

### Requirement: Comunicar estados da tela de categorias
A tela SHALL comunicar carregamento, erro recuperável e operação pendente sem apresentar dados fictícios como reais.

#### Scenario: Consulta pendente ou indisponível
- **WHEN** a lista está carregando ou a API falha
- **THEN** a tela apresenta o estado correspondente e oferece nova tentativa quando possível

#### Scenario: Mutação pendente
- **WHEN** cadastro, edição, exclusão ou desativação está em andamento
- **THEN** a interface indica processamento e impede submissões repetidas da mesma operação
