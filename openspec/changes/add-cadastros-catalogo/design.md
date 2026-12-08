# Design

## Context

O painel já tem a rota protegida, navegação lateral, `Modal`, cliente HTTP centralizado com autenticação e TanStack Query. Produtos consome categorias e coleções por `GET /api/categories` e `GET /api/collections`; Vendas consome canais por `GET /api/saleschannels`.

A API oferece CRUD para as três entidades. Há duas lacunas relevantes para a integração: a exclusão de categoria com produto associado hoje retorna erro genérico `500`, sem identificar o vínculo; e a rota de atualização de coleção está declarada sem a barra inicial usada pelos demais endpoints. A consulta de coleção por ID também não inclui slug, então a edição deve partir do registro carregado pela lista, que contém esse campo.

## Goals / Non-Goals

**Goals:**

- Implementar três telas protegidas coerentes com a tabela e os popups já usados em Produtos.
- Manter contratos tipados de listagem, cadastro, edição e exclusão, com estados vazios, pendentes e recuperáveis.
- Preservar imediatamente as categorias e coleções exibidas em Produtos e os canais oferecidos em Vendas após alterações.
- Dar suporte ao estado de exclusão bloqueada por produto vinculado com resposta de API identificável e ação explícita de desativação.

**Non-Goals:**

- Criar filtros, busca, ordenação configurável ou paginação; as listas atuais retornam os cadastros completos.
- Alterar as regras de seleção de categorias e coleções nos formulários de produtos.
- Fazer exclusão lógica ou ativar/desativar categorias e coleções em lote.
- Reestruturar as telas existentes ou criar uma abstração genérica de CRUD para três formulários pequenos.

## Decisions

1. **Manter uma feature por cadastro.** Organizar componentes, tipos, adaptadores, hooks e página em `features/categories`, `features/collections` e `features/sales-channels`, com exports públicos por diretório. Isso acompanha a arquitetura existente e mantém contratos e validações específicos de cada entidade. Uma única feature genérica de cadastros foi considerada, mas acoplaria formulários diferentes e criaria abstração antes de haver mais consumidores.

2. **Reutilizar o modal acessível e seguir o padrão de Produtos.** Cada página coordena consulta, seleção do registro e popup de cadastro/edição ou confirmação; tabelas e formulários permanecem componentes próprios, com teste e `index.ts` na mesma pasta. Reutilizar `Modal` e os tokens/estilos existentes em vez de criar outra camada visual. As tabelas exibem nome, descrição, situação e ações, em cartão responsivo com rolagem horizontal quando necessário.

3. **Usar os contratos atuais e corrigir as duas lacunas de rota/erro no backend.** Adaptadores validam os DTOs retornados e enviados: categoria (`name`, `description`, `isActive`), coleção (inclui `slug`) e canal (`name`, `description`, `isActive`). As páginas de edição usam a linha já carregada, evitando `GET` por ID desnecessário e preservando o slug de coleção que falta no DTO de detalhe. Corrigir a declaração do `PUT /api/collections/{id}` para a rota canônica. Para categoria, detectar produto associado antes de apagar e retornar `409` com código/detalhe estável; manter outros erros de persistência como falhas genéricas. Isso permite que a UI mostre o modal “não foi possível excluir” apenas quando o conflito for conhecido, e não em qualquer `500`.

4. **Desativar categoria vinculada com o endpoint de atualização existente.** A ação do modal envia a categoria selecionada com seus dados atuais e `isActive: false` por `PUT /api/categories/{id}`. Não será criado um endpoint adicional. O estado inativo aparece na lista; a API atual ainda não impede que uma categoria inativa seja usada por produto, então a interface não afirmará essa restrição.

5. **Invalidar as consultas compartilhadas pelo consumidor.** Mutação de categoria invalida `productKeys.categories`; mutação de coleção invalida `productKeys.collections`; mutação de canal invalida `salesKeys.channels`. Não duplicar esses registros no Redux. Assim, Produtos atualiza seus rótulos e formulários e Vendas atualiza a lista e os seletores existentes; canal inativo deixa de ser oferecido a uma nova venda, mantendo o canal já selecionado ao editar uma venda existente conforme o fluxo atual.

6. **Não depender de texto de sucesso retornado pela exclusão.** As respostas de delete são inconsistentes e a exclusão de coleção usa a propriedade `nessage`. O frontend trata sucesso pelo status HTTP da operação e trata falhas pelo erro tipado do cliente; normalizar o DTO da resposta não é necessário para estas telas.

## Risks / Trade-offs

- **[Vínculo criado entre a checagem e o delete]** → A API deve manter a restrição do banco e tratar a violação concorrente como conflito conhecido quando possível; se a falha não puder ser classificada, o frontend mostra erro genérico recuperável, sem afirmar que há produto vinculado.
- **[Slug sugerido pode colidir ou não cumprir uma regra de publicação futura]** → Manter o slug editável e enviar o valor confirmado; a API atual não documenta unicidade nem algoritmo canônico, então não prometer validações além do contrato existente.
- **[Exclusão de coleção ou canal vinculado segue retornando erro genérico]** → A UI comunica que não foi possível excluir e mantém o registro. Mensagens específicas e opções de desativação nesses dois casos ficam fora dos protótipos e dependem de contrato futuro.
- **[Dados obsoletos em Produtos/Vendas após mutação]** → Usar as chaves de consulta existentes e cobrir invalidações com testes de hooks.

## Migration Plan

Não há migração de banco. Publicar a API com a rota canônica de atualização de coleção e a resposta `409` identificável para categoria vinculada antes de habilitar a ação contextual no frontend. O frontend pode ser publicado depois; em rollback, reverter as rotas/telas e manter a resposta de conflito, que é compatível com clientes que já tratam erros HTTP. Não alterar dados existentes.
