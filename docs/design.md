# design.md — Crochês da Ida (painel administrativo)

Guia de design e desenvolvimento do frontend. Fonte funcional: `ESCOPO_TELAS_FRONTEND.md`. Protótipo visual: https://claude.ai/artifact/JEsw3bCcbAPc42r6ZyHNtg (19 artboards, valores `[0,00]` são placeholders).

## 1. Princípios

- **Minimalista, claro e acolhedor**: fundo `#f4f4f4`, cartões brancos, muito respiro.
- **Popups para entrada de dados**: formulários pequenos em popup de uma etapa; formulários grandes (venda, produto) em popup com **etapas**.
- **Sem vidro e sem sombras fortes**: sem `backdrop-filter`. Sombra só nos popups, bem suave.
- **O servidor é a fonte final** dos valores monetários; o cliente apenas antecipa cálculos.
- **Não prometer o que a API não faz** (ver seção 8).
- **Acesso protegido**: o painel começa no login e todas as telas de negócio exigem sessão (seção 4A).

## 2. Tokens de design

### Cores

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f4f4f4` | Fundo do app, campos somente leitura |
| `--surface` | `#ffffff` | Cartões, tabelas, popups, sidebar |
| `--primary` | `#944b9b` | Botão principal, barra de etapa ativa, links de ação |
| `--primary-dark` | `#4f1964` | Títulos de destaque, valores-chave, item de menu ativo |
| `--accent` | `#c26fe0` | Preenchimentos decorativos (barras de gráfico). **Não usar como cor de texto sobre branco** (contraste baixo) |
| `--tint` | `#f3e6f8` | Fundo de item ativo, pílulas, trilhas de barra |
| `--border` | `#ece6ef` / `#ddd3e2` | Cartões / campos |
| `--text` | `#2a1633` | Texto principal |
| `--text-muted` | `#6b5a73` | Texto auxiliar, hints |
| `--danger` | `#a63d2f` | Ações destrutivas (cancelar venda, excluir) |
| `--danger-bg` | `#fdf0f0` | Alertas de erro |
| `--scrim` | `rgba(79,25,100,.3)` | Fundo atrás do popup (sem blur) |

Contraste: texto `#944b9b` sobre branco ≈ 5:1 (ok). Não colocar texto branco sobre `#c26fe0`.

### Tipografia

Inter (400, 600, 700). Título de página 26px/700; título de popup/cartão 16px/700; corpo 14px; rótulo de campo 12px/600; hint 12px; indicador numérico 28px/700 em `--primary-dark`.

### Forma e espaço

- Raios: campos e botões 12–14px; cartões 22px; popups 28px; pílulas 999px.
- Espaçamento em múltiplos de 4: gaps 10/14/16/22/24; padding de cartão 22px; padding de página 32px 40px.
- Alvos de toque ≥ 44px de altura (botões, campos, links de ação).
- Sidebar fixa de 220px, branca, item ativo com `--tint`.

## 3. Componentes

| Componente | Regra |
|---|---|
| Botão primário | `--primary`, texto branco, raio 14. Um por popup/página |
| Botão secundário | Branco, borda `#ddd3e2`, texto `--primary-dark` |
| Botão destrutivo | Fundo `--danger`, texto branco. Sempre com confirmação |
| Link de ação (tabela) | Texto `--primary` 600, sem fundo: Ver, Editar, Excluir, Ajustar estoque |
| Campo | Rótulo acima, borda 1px, raio 12, hint abaixo com a regra de validação |
| Campo somente leitura | Fundo `#f4f4f4` (preço unitário, total da linha, saldo atual) |
| Toggle | 44×26, ligado em `--primary`. Usado em Ativa/Ativo/Disponível |
| Pílula de status | `--tint` + texto `--primary-dark` (Concluída/Ativa/Disponível); cinza para Cancelada/Indisponível |
| Popup | Largura 480–860px, raio 28, cabeçalho com título, subtítulo e ✕ |
| Barra de etapas | Segmentos de 6px; concluídos/atual em `--primary`. Subtítulo "Etapa x de n · Nome" |
| Alerta de erro | `--danger-bg`, texto `#8a2a2a`, raio 14, no topo do corpo do popup |
| Resumo de valores | Caixa `#f4f4f4` raio 18, linhas rótulo/valor, total em destaque |

## 4. Navegação

Sidebar: Visão geral · Vendas · Produtos · Coleções · Categorias · Canais de venda. No rodapé da sidebar: aviso "Sessão expira em [mm] min" e botão **Sair**. Não há perfis nem gestão de usuários. Cabeçalho de página: título + subtítulo à esquerda, ação principal à direita.

## 4A. Autenticação

**Telas** (sem sidebar, cartão centralizado sobre `--bg`): **Login**, **Login — sessão expirada ou inválida** e **Configuração inicial**.

| Item | Regra |
|---|---|
| Login | `POST /api/auth/login` com `{ username, password }`. Campos: Usuário e Senha. Não exibir `bootstrapKey` aqui |
| Sucesso | Guardar `accessToken` e `expiresAt` e abrir a Visão geral |
| Chamadas seguintes | Header `Authorization: Bearer <accessToken>` em todas as rotas de negócio |
| `401` | Credenciais inválidas ou sessão expirada: limpar o token local, voltar ao login com o alerta "Sessão expirada ou credenciais inválidas. Entre novamente." |
| Sair | Apenas local: apagar o token e voltar ao login. A API não tem refresh token nem logout com revogação |
| Duração | A sessão termina quando o token expira (padrão 60 min). Mostrar tempo restante na sidebar a partir de `expiresAt`; ao expirar, redirecionar ao login |
| Configuração inicial | `POST /api/auth/register` com `{ username, password, bootstrapKey }`. Rota separada e discreta (ex.: `/configuracao`), **sem link no login**; é uma etapa única de instalação, não cadastro público |
| Senha | 12 a 128 caracteres; mostrar a regra no hint e validar antes de enviar |
| Chave de instalação | Fornecida por quem instalou o sistema; removida do servidor após criar a conta |
| Limite | Login e cadastro: 10 requisições por minuto por IP. Tratar o erro de excesso com mensagem de "aguarde um minuto" (código HTTP a confirmar com a API) |
| Armazenamento | Token em armazenamento protegido; evitar expor em URL ou logs |

Rotas protegidas: sem token válido, qualquer tela leva ao login. Após novo login, voltar à tela solicitada, se possível.

## 5. Telas e artboards

| Artboard | Tela | Endpoints |
|---|---|---|
| Login | Usuário, senha, Entrar | `POST /api/auth/login` |
| Login — sessão expirada | Mesmo login com alerta de `401` | idem |
| Configuração inicial | Usuário, senha (12–128), chave de instalação | `POST /api/auth/register` |
| Visão geral | 3 cartões (`SaleCount`, `DiscountAmount`, `TotalAmount`), gráfico por dia, tabela por canal, filtro de datas | `GET /api/sales/summary` |
| Vendas — lista | Filtros período/canal/status, tabela, paginação 20/pág. | `GET /api/sales` |
| Nova venda 1/3 | Canal ativo, data/hora, desconto da venda, observações (0/750) | `GET /api/saleschannels` |
| Nova venda 2/3 | Linhas: produto, qtd, preço unit. (leitura), desconto, total líquido, estoque | `GET /api/products` |
| Nova venda 3/3 | Revisão e totais; erro 409 | `POST /api/sales` |
| Detalhe da venda | Dados, itens, totais, Editar, Cancelar | `GET /api/sales/{id}` |
| Editar venda | Canal, data/hora, desconto, observações (sem itens) | `PUT /api/sales/{id}` |
| Cancelar venda | Confirmação com data, canal e total | `PATCH /api/sales/{id}/cancel` |
| Produtos — lista | Nome, descrição, categoria, coleção, preço, situação, estoque + ações | `GET /api/products` |
| Produto 1/3 | Nome, descrição, categoria, coleção | `POST/PUT /api/products` |
| Produto 2/3 | Altura, largura, peso, preço | idem |
| Produto 3/3 | Disponível, estoque inicial (só criação) | idem |
| Ajustar estoque | Saldo atual (leitura) e novo saldo | `PATCH /api/products/{id}/stock` |
| Coleções | Lista + popup (nome, slug, descrição, ativa) | `/api/collections` |
| Categorias | Lista + popup de exclusão bloqueada | `/api/categories` |
| Canais | Lista + popup (nome, descrição, ativo) | `/api/saleschannels` |

Itens ainda sem artboard próprio (seguem os mesmos padrões): edição de coleção/categoria/canal, edição de produto (reusa as 3 etapas preenchidas), estados vazio/carregando/erro de conexão/404.

## 6. Campos e regras de validação

**Produto**: `Name` obrigatório (não só espaços); `Height`, `Width`, `Weight`, `Price` > 0 (unidades sugeridas: cm e g, **a confirmar com o negócio**); `CategoryId` e `CollectionId` obrigatórios (seletores por nome, UUID interno); `IsAvailable`; `StockQuantity` inteiro ≥ 0 apenas na criação. O `PUT` não aceita estoque.

**Coleção**: `Name` obrigatório, `Slug` (sugerir a partir do nome e confirmar), `Description`, `IsActive`. **Categoria**: `Name`, `Description`, `IsActive`. **Canal**: `Name`, `Description` (anulável), `IsActive`.

**Venda**: `SalesChannelId` (mostrar apenas ativos), `SaleDate` (ISO 8601 com offset de São Paulo), `DiscountAmount` ≥ 0, 2 casas, ≤ subtotal; `Notes` ≤ 750 caracteres. Linhas: `ProductId` (só disponíveis), `Quantity` > 0 inteiro, `DiscountAmount` ≥ 0, 2 casas, ≤ preço × quantidade. **Nunca enviar preço unitário.**

### Cálculos exibidos (antecipação no cliente)

```
total líquido da linha = preço unitário × quantidade − desconto do item
subtotal               = soma dos totais líquidos das linhas
total                  = subtotal − desconto da venda
desconto concedido     = desconto da venda + soma dos descontos dos itens
```

Mostrar na revisão, em linhas separadas: subtotal, descontos nos itens, desconto da venda e total. Após salvar, usar os valores devolvidos pelo servidor.

## 7. Estados e mensagens

- **Todas as telas**: carregando (esqueleto), lista vazia (texto + ação), erro de conexão (com "Tentar novamente"), não encontrado, sucesso (aviso curto).
- **Visão geral vazia**: "Nenhuma venda no período. Registre uma venda ou amplie as datas."
- **401** (qualquer chamada): limpar sessão e ir ao login com aviso. Nunca repetir a chamada automaticamente.
- **400**: destacar o campo e mostrar a regra violada. **404**: "Registro não encontrado" e recarregar a lista.
- **409 em venda**: manter o popup aberto, mostrar o alerta ("Estoque insuficiente para [produto]" / "Produto indisponível") e permitir corrigir. Cancelamento repetido: "Esta venda já está cancelada".
- **Exclusão com vínculo** (produto, coleção, categoria, canal): popup com mensagem clara e oferta de **desativar** em vez de excluir. Não depender de `message`/`nessage` para confirmar sucesso: usar o status HTTP.
- Confirmação obrigatória antes de excluir cadastros e cancelar venda.
- Após venda ou cancelamento, **recarregar produtos** (estoque mudou).

## 8. Limites da API (não desenhar além disso)

- Sem edição de itens de venda; Editar venda altera só canal, data, desconto geral e observações.
- Sem histórico/ajuste incremental de estoque: o campo é o novo saldo absoluto, e o popup deve dizer isso.
- Listas de produtos, coleções, categorias e canais não têm filtro nem paginação: renderizar a lista completa e fazer busca/filtro no cliente se necessário.
- Lista e detalhe de produto não trazem `CategoryId` nem nomes relacionados: resolver nomes cruzando com `GET /api/categories` e `GET /api/collections`. Para **editar** produto, o `CategoryId` não vem na leitura; alinhar o DTO antes de fechar a edição.
- `GET /api/collections/{id}` não traz `Slug`: abrir a edição a partir do registro da listagem.
- A API de venda não verifica se o canal está ativo nem se a coleção existe: validar no cliente (só canais ativos; só coleções carregadas do cadastro).
- Sem refresh token, logout com revogação, perfis/permissões ou gestão de usuários. Só há um usuário inicial criado na instalação.
- Fora do escopo: upload de imagens, exportação, integrações.

## 9. Desenvolvimento

- **Formatação**: moeda em BRL (`Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})`); datas exibidas em `America/Sao_Paulo`; envio em ISO 8601 com offset.
- **Status**: `Completed` → "Concluída", `Cancelled` → "Cancelada".
- **Estrutura sugerida**: `api/` (clientes por recurso), `components/` (Button, Field, Toggle, Pill, Modal, Stepper, Alert, Table, SummaryBox), `features/` (sales, products, collections, categories, channels, overview).
- **Popups em etapas**: estado do formulário mantido no pai; "Continuar" valida só os campos da etapa; envio na última etapa.
- **Dinheiro**: tratar valores em centavos (inteiros) no cliente para evitar erros de ponto flutuante; limitar a 2 casas.
- **Acessibilidade**: `<button>`, `<label>` e `<input>` reais; foco preso no popup e Esc fecha; `aria-label` em ícones; não usar cor como único sinal de status.
- **Cliente HTTP**: um único wrapper injeta o header `Authorization` e trata `401` em um só lugar (limpa a sessão e redireciona). Agendar o redirecionamento por `expiresAt`.
- **Segurança**: servir o painel por HTTPS; não persistir a senha; a `bootstrapKey` nunca vai para o código do frontend.
- **Pendência**: o contrato OpenAPI ainda não foi encontrado; publicá-lo antes de fechar os contratos.
