# Spec Delta

## ADDED Requirements

### Requirement: Telas de autenticação seguem o design do painel
As telas de login e configuração inicial SHALL usar a identidade visual e os padrões responsivos e acessíveis definidos para o painel, com formulários identificados, foco perceptível e mensagens associadas aos campos ou ao estado da operação.

#### Scenario: Login em diferentes tamanhos de tela
- **WHEN** uma pessoa abre o login em viewport móvel ou desktop
- **THEN** o cartão e os campos permanecem legíveis e utilizáveis, respeitando as cores, tipografia, espaçamento e alvos de toque documentados

#### Scenario: Erro de validação acessível
- **WHEN** um campo obrigatório ou inválido é submetido
- **THEN** a mensagem correspondente é exibida junto ao campo e anunciada como erro

### Requirement: Formulários de autenticação comunicam o estado da operação
O login e a configuração inicial SHALL impedir submissões repetidas enquanto a requisição está pendente e informar falhas de credenciais, chave de instalação, limite de tentativas ou indisponibilidade sem indicar sucesso.

#### Scenario: Requisição pendente
- **WHEN** uma requisição de login ou configuração inicial está em andamento
- **THEN** a ação de envio fica desabilitada e seu rótulo comunica o processamento

#### Scenario: Limite de tentativas
- **WHEN** a API responde com limite de requisições excedido
- **THEN** o formulário informa que a pessoa deve aguardar um minuto antes de tentar novamente

#### Scenario: Falha de conexão
- **WHEN** a API não pode ser alcançada durante login ou configuração inicial
- **THEN** a tela informa a falha e mantém os campos disponíveis para nova tentativa

### Requirement: Login preserva o destino solicitado e distingue avisos
Após autenticação bem-sucedida, o sistema SHALL retornar a pessoa à rota protegida solicitada, quando houver, e SHALL apresentar avisos contextuais de sessão expirada ou configuração inicial concluída sem confundi-los com erros do formulário.

#### Scenario: Retorno à rota protegida
- **WHEN** uma pessoa tenta acessar uma rota protegida sem sessão e depois conclui o login
- **THEN** o sistema abre a rota originalmente solicitada

#### Scenario: Sessão expirada
- **WHEN** uma sessão expira e a pessoa retorna ao login
- **THEN** o login apresenta o aviso de sessão expirada definido no design

#### Scenario: Configuração inicial concluída
- **WHEN** a primeira conta é criada com sucesso
- **THEN** a pessoa é encaminhada ao login e recebe a confirmação para entrar com a conta criada
