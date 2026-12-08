# Design

## Context

Veja `proposal.md` e `specs/products/spec.md`. A aplicação já tem layout protegido e a sidebar já contém o link `/produtos`, mas o roteador ainda não declara essa página. A consulta de produtos existente está acoplada à feature de vendas; a API agora inclui `CategoryId` nos DTOs de lista e detalhe para que o frontend preserve a categoria exigida pelo `PUT`. Produtos devem seguir arquitetura por feature, consultas/mutações remotas com TanStack Query, formulários com React Hook Form/Zod, cliente HTTP central e testes colocalizados.

## Goals / Non-Goals

**Goals:**

- Manter listagem e operações de produtos em uma feature própria, com contratos tipados e validação dos payloads documentados.
- Seguir os protótipos anexados: tabela de catálogo, popup de três etapas e popup de ajuste de saldo.
- Manter os dados de produtos usados em Vendas consistentes depois de criar, editar, excluir ou ajustar estoque.

**Non-Goals:**

- Criar funcionalidades de busca/paginação de servidor, histórico de movimentação ou ajustes incrementais de estoque.
- Adicionar imagens, catálogo público, endpoints ou dependências de interface.
- Alterar o layout global além de ligar a rota ao item de navegação já presente.

## Decisions

- **Criar `src/features/products/` com API, tipos, hooks, página e componentes conforme necessidade.** A responsabilidade de catálogo e estoque pertence a Produtos; a feature de Vendas pode manter seus próprios seletores e regras. Os serviços usam `apiFetch` existente. Alternativa: expandir a feature de vendas que hoje consulta produtos apenas para compor uma venda; isso misturaria a manutenção de catálogo ao fluxo de vendas.
- **Consultar produtos, categorias e coleções e combinar os nomes por ID no cliente.** As listas são completas e sem paginação; os DTOs de produto não fornecem os nomes relacionados. Validar as formas reais dos payloads descritos pelos contratos/documentação durante a integração, sem valores fictícios. Se a resposta de produtos trouxer IDs técnicos e os cadastros auxiliares estiverem indisponíveis, mostrar erro recuperável em vez de associar nomes incorretos.
- **Usar `CategoryId` retornado nas leituras para edição.** A API inclui o identificador nos DTOs de lista e detalhe; preencher o seletor pelo ID e mostrar o nome obtido dos cadastros auxiliares. Nunca inferir a categoria pelo nome.
- **Manter o wizard no componente de diálogo e validar por etapa.** Estado do formulário permanece no pai durante a navegação entre os três passos; React Hook Form e Zod validam somente os campos do passo ativo ao continuar e o formulário completo ao enviar. A criação inclui estoque inicial (zero por padrão); a edição reutiliza as etapas mas não envia nem altera estoque. Categorias e coleções são opções por nome, com IDs como valores internos.
- **Tratar preço com a convenção do DTO existente e unidades sem conversão.** O tipo de produto em uso nas vendas espera `price` numérico em reais com precisão de centavos; a feature deve validar valores finitos/positivos e serializar no contrato confirmado. Altura/largura são exibidas em cm e peso em g conforme os protótipos; não converter esses valores. Se a API efetiva divergir, registrar/alinha-la antes de concluir o adaptador.
- **Usar operações específicas e invalidação cruzada de cache.** Ajuste chama somente `PATCH /api/products/{id}/stock` com novo saldo absoluto; `PUT` nunca inclui estoque. Após qualquer mutação bem-sucedida, invalidar a consulta da lista de Produtos e a chave `salesKeys.products`, pois Vendas consulta os mesmos registros com outro cache. Alternativa: unificar as chaves agora; isso exigiria acoplar features ou uma migração transversal desnecessária para esta entrega.
- **Preservar confirmação e tratamento de erro do servidor.** Exclusão exige confirmação e falha vinculada mantém o registro visível, oferecendo orientação para desativar disponibilidade. Não interpretar corpo textual de erro como sucesso; respeitar status HTTP e não expor detalhe interno. Todas as chamadas continuam protegidas pelo cliente central e seu tratamento de `401`.
- **Registrar `/produtos` no roteador existente e usar o layout atual.** A sidebar já declara o item e o `ProtectedLayout` atende a navegação, sessão e logout; basta renderizar a nova página na rota protegida, sem alterar os demais caminhos.
- **Colocalizar testes com adaptadores, regras, hooks e componentes.** Cobrir parsing dos DTOs, validação por etapa, criação/edição, bloqueio seguro quando faltar categoria, ajuste absoluto, exclusão confirmada, estados de API, invalidação observável e navegação protegida. Os testes usam mocks e não exigem backend real.

## Risks / Trade-offs

- [Ambiente pode continuar servindo uma versão anterior do backend sem `CategoryId`] → Validar o DTO no adaptador e comunicar erro de contrato em vez de enviar um `PUT` com categoria presumida.
- [O `POST` valida categoria, mas pode não validar a existência da coleção] → Usar somente opções carregadas da API e apresentar erros do servidor sem afirmar que a validação cliente garante persistência.
- [A exclusão pode falhar com erro genérico de vínculo] → Manter o produto e apresentar orientação clara para torná-lo indisponível, sem depender de texto não padronizado.
- [A feature de vendas tem cache de produtos separado] → Invalidar explicitamente as duas chaves após mutações desta feature.

## Migration Plan

Não há migração de dados nem dependência nova. A API publica `CategoryId` nos DTOs de leitura; implantar o backend atualizado antes de depender da edição no frontend. A página passa a ocupar a rota `/produtos` já listada na sidebar. Rollback consiste em remover a rota e a feature adicionadas.
