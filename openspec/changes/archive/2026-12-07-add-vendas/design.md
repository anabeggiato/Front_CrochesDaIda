# Design

## Context

Veja `proposal.md` para a motivação e `specs/sales/spec.md` para os comportamentos esperados. O frontend tem a rota `/vendas` no menu, mas não possui a página ou a feature `sales`. O cliente central `apiFetch`, TanStack Query e o layout protegido já existem. A API registrada fornece listagem paginada, detalhe, criação, atualização de campos permitidos e cancelamento; produtos e canais são carregados pelos endpoints próprios. Não há rota registrada para editar itens de venda.

## Goals / Non-Goals

**Goals:**

- Implementar os fluxos da lista, detalhe, criação, edição permitida e cancelamento seguindo os artboards enviados e o design system documentado.
- Preservar os dados da operação durante validações, respostas `400`/`409` e mudanças entre etapas.
- Manter autenticação, dados remotos, validações, cache e componentes alinhados às responsabilidades já adotadas pelo frontend.

**Non-Goals:**

- Adicionar ou alterar endpoints, persistência, regras de cálculo ou DTOs do backend.
- Editar ou excluir itens de uma venda depois do registro.
- Criar manutenção de canais/produtos, relatórios ou operações de estoque fora do efeito automático de criar/cancelar venda.
- Usar produtos ou canais fixos de exemplo da imagem como opções reais.

## Decisions

- **Organizar o trabalho em `src/features/sales/`.** Manter adaptadores, schemas, tipos, hooks, páginas e componentes de vendas junto à feature; importar apenas APIs públicas das features de produtos/canais se forem criadas no futuro. Alternativa considerada: colocar consultas de venda em infraestrutura compartilhada; rejeitada porque regras e DTOs são específicos de vendas.
- **Usar a lista como contexto dos diálogos.** A página `/vendas` coordena filtros, paginação e abertura de detalhe, criação e edição/cancelamento em diálogos sobre a lista, conforme as imagens. Um seletor local de modo/identificador mantém a navegação simples e permite voltar ao contexto da lista. Os diálogos terão rótulos, foco acessível, fechamento por `Esc` e botões explícitos de fechar/voltar.
- **Separar dados remotos do estado de interface.** TanStack Query carrega vendas, detalhe, canais e produtos; filtros/página e etapa/modal ficam na página ou URL conforme o comportamento navegável. Usar chaves de consulta que incluam filtros e página. Não duplicar respostas no Redux.
- **Usar formulários em três etapas para criar venda.** Manter um único conjunto de valores tipados no fluxo pai e validar somente os campos da etapa atual ao avançar. Etapa 1 carrega canais ativos e cabeçalho; etapa 2 carrega produtos disponíveis e linhas; etapa 3 revisa valores. Alternativa considerada: desmontar e recriar um formulário por etapa; isso poderia perder dados e dificultaria retornar para corrigir erro `409`.
- **Tratar dinheiro em centavos no cliente.** Converter entradas com até duas casas para centavos para somar linha, subtotal e descontos sem erros de ponto flutuante; formatar como BRL. O preço unitário e o estoque vêm de `GET /api/products`, são somente leitura, e o payload de criação não envia preço. Depois de criar, usar os valores da resposta do servidor.
- **Converter data/hora local para ISO 8601 com offset de São Paulo.** O campo local representa horário de `America/Sao_Paulo`; uma função isolada converte a data/hora selecionada com o offset correto para envio. A lista e os detalhes formatam `DateTimeOffset` nesse mesmo fuso. Alternativa considerada: usar `toISOString()` diretamente; isso converteria o horário do navegador para UTC e poderia representar outro instante quando o navegador está em fuso diferente.
- **Preservar exatamente as operações de API.** Listar com `GET /api/sales` (`page`, `pageSize=20`, filtros); carregar detalhe com `GET /api/sales/{id}`; criar com `POST /api/sales`; editar com `PUT /api/sales/{id}` enviando somente canal, data, desconto geral e observações; cancelar com `PATCH /api/sales/{id}/cancel`. Exibir erros de acordo com status, manter formulário após `400`/`409` e não repetir mutações automaticamente.
- **Atualizar consultas após as mutações.** Criar, editar ou cancelar invalida lista e detalhes de vendas; criar e cancelar também invalida produtos, pois alteram estoque. A edição não invalida produtos porque não altera itens nem estoque.
- **Aplicar paginação e filtros suportados pelo backend.** Iniciar em página 1, usar 20 itens, enviar datas inclusivas no formato `AAAA-MM-DD`, UUID do canal e status `Completed`/`Cancelled`; filtros válidos redefinem página para 1. Não buscar itens em `/api/sales` para a tabela, pois esse DTO não os contém.
- **Tratar o cancelamento como confirmação em duas ações.** O detalhe abre a confirmação com data, canal e total; confirmar chama o endpoint. Após sucesso, atualizar a situação e estoque, deixando a venda somente para leitura. Alternativa considerada: cancelar diretamente no detalhe; rejeitada porque a operação devolve estoque e é irreversível pela interface.
- **Seguir os artboards sem hardcode de placeholders.** Reproduzir a tabela e filtros da lista, o modal de detalhe, formulário de edição, confirmação de cancelamento e wizard de 3 etapas, usando tokens de cor, tipografia, raios e espaçamento existentes. Em telas menores, diálogos podem ocupar quase toda a viewport com conteúdo rolável e controles utilizáveis por toque.

## Risks / Trade-offs

- [Contrato OpenAPI não está publicado] → Os DTOs foram confirmados no código atual do backend irmão; manter fixtures alinhadas aos records reais e revisar o contrato quando OpenAPI for publicado.
- [O estoque conhecido pode mudar entre carregar produto e enviar a venda] → O servidor continua autoritativo; tratar `409`, manter o estado para correção e invalidar produtos depois de uma mutação bem-sucedida.
- [Data/hora informada pode estar fora do fuso do navegador] → Testar conversão com fusos distintos e datas próximas à meia-noite; nunca depender implicitamente do fuso local do sistema.
- [Venda cancelada não pode ser restaurada pela interface] → Confirmar com informações contextuais e deixar a consequência explícita antes do envio.
- [Filtros e paginação podem retornar resultados obsoletos depois de uma mutação] → Invalidar as chaves de lista/detalhe adequadas e retornar à primeira página se a venda atual deixar de corresponder ao filtro.

## Migration Plan

Não há migração de API ou dados. Registrar venda cria venda e itens numa transação do backend; cancelar a venda também restaura estoque numa transação. O rollback frontend consiste em remover a tela e voltar a redirecionar `/vendas` ao estado atual de rota não implementada.
