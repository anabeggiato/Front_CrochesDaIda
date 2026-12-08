# Spec Delta

## Purpose

Permite manter os canais usados para registrar e identificar as vendas do negócio no painel administrativo.

## ADDED Requirements

### Requirement: Listar canais de venda
A tela de Canais de venda SHALL apresentar todos os canais retornados pela API com nome, descrição, situação e ações disponíveis.

#### Scenario: Lista carregada
- **WHEN** a consulta de canais termina com sucesso
- **THEN** a tela apresenta nome, descrição, situação ativa ou inativa e ações de editar e excluir

#### Scenario: Lista vazia
- **WHEN** não há canais cadastrados
- **THEN** a tela informa que a lista está vazia e oferece iniciar o cadastro

### Requirement: Cadastrar e editar canal de venda
A interface SHALL permitir salvar nome obrigatório, descrição opcional e situação ativa do canal.

#### Scenario: Cadastrar canal
- **WHEN** a pessoa confirma um formulário válido de novo canal
- **THEN** a aplicação envia nome, descrição e situação por `POST /api/saleschannels` e atualiza a lista após sucesso

#### Scenario: Editar canal
- **WHEN** a pessoa salva alterações válidas em um canal existente
- **THEN** a aplicação envia nome, descrição e situação por `PUT /api/saleschannels/{id}` e atualiza a lista após sucesso

#### Scenario: Nome inválido ou falha ao salvar
- **WHEN** o nome está vazio ou a API/conexão rejeita o cadastro ou edição
- **THEN** a interface informa o erro, preserva os valores e não indica sucesso

### Requirement: Confirmar exclusão de canal de venda
A interface SHALL pedir confirmação contextual antes de excluir um canal e comunicar o resultado da operação.

#### Scenario: Solicitar exclusão
- **WHEN** a pessoa escolhe excluir um canal
- **THEN** a confirmação identifica o canal e permite cancelar ou confirmar

#### Scenario: Exclusão concluída
- **WHEN** a pessoa confirma e a API exclui o canal
- **THEN** o canal é removido da lista e a interface comunica sucesso

#### Scenario: Exclusão rejeitada
- **WHEN** a API rejeita a exclusão por vendas vinculadas ou outra falha
- **THEN** o canal permanece na lista e a interface informa que não foi possível excluí-lo sem indicar sucesso

### Requirement: Respeitar a situação ativa do canal em novas vendas
Somente canais ativos SHALL ser oferecidos para registrar novas vendas, e alterações de situação SHALL refletir nos dados usados pelo formulário de venda.

#### Scenario: Canal desativado
- **WHEN** um canal é desativado
- **THEN** ele deixa de aparecer como opção para novas vendas sem alterar vendas já registradas

#### Scenario: Canal selecionado numa venda existente
- **WHEN** a pessoa edita uma venda cujo canal atual está inativo
- **THEN** o formulário mantém esse canal disponível para preservar o valor existente enquanto oferece canais ativos para novas escolhas

### Requirement: Comunicar estados da tela de canais
A tela SHALL comunicar carregamento, erro recuperável e operação pendente sem apresentar dados fictícios como reais.

#### Scenario: Consulta pendente ou indisponível
- **WHEN** a lista está carregando ou a API falha
- **THEN** a tela apresenta o estado correspondente e oferece nova tentativa quando possível

#### Scenario: Mutação pendente
- **WHEN** cadastro, edição ou exclusão está em andamento
- **THEN** a interface indica processamento e impede submissões repetidas da mesma operação
