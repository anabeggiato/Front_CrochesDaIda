# Design

## Context

Veja `proposal.md` para a motivação e `specs/overview/spec.md` para o comportamento esperado. A rota protegida `/visao-geral` já existe, mas atualmente renderiza a tela provisória `App`; já existem o layout protegido e o cliente `apiFetch`, que injeta JWT e trata `401`. O projeto não possui ainda a feature `overview` nem contratos de domínio para o resumo no frontend. `docs/ESCOPO_TELAS_FRONTEND.md` documenta `GET /api/sales/summary?startDate=AAAA-MM-DD&endDate=AAAA-MM-DD`, totais e agrupamentos. A imagem fornecida para esta mudança é a referência visual da tela.

## Goals / Non-Goals

**Goals:**

- Implementar a visão geral dentro dos limites da arquitetura por feature e do design system documentado.
- Manter o backend como fonte dos totais e usar a consulta remota com cache e estados visíveis.
- Cobrir os adaptadores, a tela e seus estados com testes colocalizados, sem serviço de produção.

**Non-Goals:**

- Alterar endpoints, contratos, agregações ou autenticação do backend.
- Criar relatórios, exportações, filtros por canal, paginação ou detalhamento de vendas.
- Reproduzir os valores e nomes de canal ilustrativos da imagem como dados reais.

## Decisions

- **Manter a feature em `src/features/overview/`.** Separar `api`, `types`, `hooks` e componentes/página conforme a necessidade, sem criar camadas vazias. Isso deixa regra de resumo junto à feature e mantém `src/api/client.ts` como infraestrutura. Alternativa considerada: colocar o resumo na feature de vendas; preferimos `overview` porque apresenta uma leitura agregada com navegação e apresentação próprias.
- **Consultar via `apiFetch` e TanStack Query.** A chave de cache inclui as duas datas; mudanças válidas no intervalo consultam o novo resumo. A tela não duplica dados remotos em Redux. Reutilizar o comportamento existente de autenticação/401 em vez de adicionar tratamento de token na feature.
- **Usar somente o contrato documentado.** Mapear o DTO retornado pelo resumo (`StartDate`, `EndDate`, `SaleCount`, `DiscountAmount`, `TotalAmount`, `ByChannel`, `ByDay`, com convenção de casing adaptada à resposta real). Confirmar a forma efetiva e os formatos monetários/datas no contrato disponível durante a implementação; não fabricar campos, valores ou endpoints. Não sendo possível confirmar a resposta no projeto frontend, registrar a lacuna e alinhar o DTO com o backend antes de fechar a integração.
- **Usar mês atual até hoje como período inicial.** Os controles de data continuam editáveis e enviam datas inclusivas em `AAAA-MM-DD`, interpretadas no fuso de São Paulo; intervalo inicial posterior ao final não dispara consulta. Essa escolha fornece um primeiro recorte útil sem supor que todo o histórico deve ser carregado. Alternativa considerada: exigir escolha manual antes da consulta, o que deixaria a tela sem resumo ao abrir.
- **Apresentar três cartões, gráfico diário e tabela por canal.** São as representações recomendadas por `docs/design.md` e `docs/ESCOPO_TELAS_FRONTEND.md`; gráfico deve ser construído com recursos já disponíveis ou CSS/SVG simples, sem adicionar dependência de charting. Usar formatação BRL e datas de São Paulo; canais e dias sem movimento não devem ser inventados.
- **Seguir a composição da imagem fornecida.** Em desktop, manter sidebar branca fixa de 220px, conteúdo sobre fundo `--bg`, título “Visão geral” com subtítulo indicando vendas concluídas e período aplicado, dois controles de data no topo à direita, três cartões em uma linha e, abaixo, gráfico “Faturamento por dia” à esquerda e tabela “Por canal” à direita. A tabela mostra Canal, Vendas e Total. A sidebar destaca “Visão geral” com `--tint` e mantém navegação e sessão/Sair no rodapé. Em telas estreitas, controles e cartões quebram em colunas e os painéis empilham sem rolagem horizontal da página.
- **Reutilizar tokens e padrões responsivos.** Fundo claro, cartões brancos, tipografia, cores, bordas e espaçamento vêm de `docs/design.md`; preservar foco visível, rótulos de data, nomes acessíveis e alvos de toque. Estados de carregamento, erro com nova tentativa e vazio seguem as mensagens gerais documentadas.
- **Trocar a tela provisória sem alterar o fluxo de rota.** A rota protegida existente deve passar a renderizar a página de overview; manter `ProtectedLayout`, navegação e guardas. Alternativa considerada: introduzir uma nova rota para dashboard, desnecessária porque o caminho `/visao-geral` já está definido.

## Risks / Trade-offs

- [A imagem usa valores e canais de exemplo] → Tratar esses textos como placeholders visuais; exibir apenas dados retornados pela API e não fixar Instagram, Feira, WhatsApp ou sete barras.
- [Contrato OpenAPI não está publicado e o DTO ainda não existe no frontend] → Não inferir nomes/formas além do escopo; validar o payload real com backend/documentação ao implementar antes de tipar o adaptador.
- [Série diária pode ter muitos pontos em períodos extensos] → Manter o intervalo escolhido pelo usuário e tornar o gráfico legível e responsivo; não agregar ou descartar pontos sem regra do servidor.
- [A resposta pode conter arrays vazios com contadores zerados] → Considerar vazio pelo total de vendas e ainda manter o período visível, sem renderizar dados de demonstração.

## Migration Plan

Não há migração de dados ou API. Substituir a tela provisória da rota existente; rollback consiste em restaurar a composição anterior da rota/tela. A funcionalidade depende de backend acessível e sessão válida.
