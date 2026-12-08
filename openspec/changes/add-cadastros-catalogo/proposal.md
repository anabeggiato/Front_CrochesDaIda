# Proposal

## Why

Categorias, coleções e canais de venda já fazem parte do painel e da API, mas ainda não têm telas para manutenção. Sem esses cadastros, fica incompleto preparar os dados que Produtos e Vendas usam; os protótipos definem listas e formulários coerentes com o restante do painel.

## What Changes

- Criar as telas protegidas de Categorias, Coleções e Canais de venda, com listagem completa no padrão das telas existentes, estados de carregamento, vazio e erro, e ações de cadastro, edição e exclusão.
- Criar formulários em popup para nome, descrição e situação ativa; em Coleções, incluir slug sugerido pelo nome e editável.
- Ao excluir uma categoria ainda usada por produtos, apresentar a exclusão bloqueada e oferecer desativá-la; alinhar a API para sinalizar essa condição como conflito identificável, em vez do erro genérico atual.
- Integrar as mutações às consultas de Produtos e Vendas para que seletores e rótulos relacionados reflitam alterações sem dados desatualizados.
- Registrar as rotas protegidas e estados ativos correspondentes na navegação lateral.

## Capabilities

### New Capabilities

- `categories`: listar, cadastrar, editar, desativar e excluir categorias, incluindo exclusão bloqueada quando há produtos vinculados.
- `collections`: listar, cadastrar, editar e excluir coleções, com slug e situação ativa.
- `sales-channels`: listar, cadastrar, editar e excluir canais de venda, respeitando a situação usada na criação de vendas.

### Modified Capabilities

Nenhuma. A invalidação de dados de Produtos e Vendas é impacto de integração; não altera os requisitos já registrados dessas capacidades.

## Impact

- Frontend: novas features em `src/features/categories`, `src/features/collections` e `src/features/sales-channels`; rotas, navegação e integração com cache de Produtos e Vendas.
- API ASP.NET Core: os endpoints REST existentes de categorias, coleções e canais serão consumidos. A exclusão de categoria precisa distinguir `409 Conflict` por vínculo de uma falha inesperada, permitindo apresentar o estado bloqueado do protótipo; o frontend poderá desativar pela atualização já existente.
- Qualidade: schemas e adaptadores para os DTOs reais, testes colocalizados de componentes, formulários, mutações, erros e integração entre cadastros.
