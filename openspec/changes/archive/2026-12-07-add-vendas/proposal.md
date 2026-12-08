# Proposal

## Why

O painel já possui o fluxo de autenticação e a navegação para Vendas, mas ainda não permite consultar nem registrar vendas pela interface. Esta mudança entrega os fluxos administrativos de listagem, criação, consulta, edição permitida e cancelamento, integrados aos endpoints existentes e aos efeitos de estoque definidos pelo backend.

## What Changes

- Implementar a rota protegida de Vendas com filtros de período, canal e situação, tabela paginada e estados de carregamento, erro e lista vazia.
- Permitir abrir o detalhe de uma venda com dados, itens, valores e ações compatíveis com sua situação.
- Criar venda em três etapas: cabeçalho, seleção de itens e revisão; validar os dados e tratar conflito `409` de estoque/produto sem perder a edição.
- Permitir editar somente canal, data/hora, desconto geral e observações de vendas concluídas; não oferecer edição de itens.
- Permitir cancelar venda concluída com confirmação contextual, comunicando restauração do estoque e impossibilidade de edição posterior.
- Atualizar as consultas afetadas após criar, editar ou cancelar vendas, incluindo produtos após operações que alterem estoque.
- Seguir a composição, identidade visual e componentes dos artboards fornecidos, sem usar os valores ilustrativos como dados reais.

## Capabilities

### New Capabilities

- `sales`: consultar, registrar, editar os campos permitidos e cancelar vendas pelo painel protegido.

### Modified Capabilities

## Impact

- Nova feature `src/features/sales/` e implementação da rota protegida `/vendas` já presente na navegação.
- Endpoints existentes: `GET /api/sales`, `GET /api/sales/{id}`, `POST /api/sales`, `PUT /api/sales/{id}` e `PATCH /api/sales/{id}/cancel`; dados auxiliares via `GET /api/saleschannels` e `GET /api/products`.
- Integração pelo cliente HTTP centralizado e TanStack Query, com invalidação de vendas e produtos quando aplicável.
- Reutilização do design system e dos padrões de formulário acessíveis e componentes colocalizados definidos em `docs/design.md` e `docs/architecture.md`.
