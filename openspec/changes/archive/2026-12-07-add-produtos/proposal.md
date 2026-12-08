# Proposal

## Why

O painel já possui navegação e fluxos para acompanhar vendas, mas ainda não oferece a tela de produtos necessária para manter o catálogo e o saldo de estoque. Esta mudança entrega a listagem, o cadastro/edição em etapas e o ajuste de saldo conforme os protótipos e contratos documentados.

## What Changes

- Adicionar a tela protegida de Produtos com nome/descrição, categoria, coleção, preço, disponibilidade, estoque e ações de criar, editar, excluir e ajustar estoque.
- Implementar cadastro e edição em três etapas: dados; medidas e preço; disponibilidade e, somente na criação, estoque inicial.
- Implementar ajuste de estoque como substituição do saldo absoluto atual, com confirmação contextual e atualização da lista após sucesso.
- Integrar operações aos endpoints de produtos existentes, usando categorias e coleções para exibir nomes relacionados e estados de carregamento, vazio, erro e sucesso.
- Integrar a rota `/produtos` ao layout protegido existente e preservar a navegação e os padrões visuais/acessíveis do painel.
- Usar `CategoryId` incluído nos DTOs de leitura para preservar a categoria na edição; manter o estoque fora do `PUT` e tratar exclusões impedidas por vínculos.

## Capabilities

### New Capabilities

- `products`: listar e manter produtos e estoque no painel autenticado.

### Modified Capabilities

## Impact

- Nova feature `src/features/products/` e rota protegida `/produtos`.
- Uso de `GET/POST /api/products`, `GET/PUT/DELETE /api/products/{id}` e `PATCH /api/products/{id}/stock`, além de consultas a categorias e coleções.
- Sem novos endpoints ou dependências previstas. Os DTOs de leitura do backend foram alinhados para incluir `CategoryId`, habilitando a edição com a categoria correta.
- Os protótipos indicam dimensões em centímetros e peso em gramas; estes rótulos serão tratados como unidades da interface, sem conversão de valores.
