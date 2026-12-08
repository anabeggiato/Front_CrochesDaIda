# Tasks

## 1. Login e avisos de sessão

- [x] 1.1 Refinar `LoginPage` e `LoginForm` conforme os tokens de `docs/design.md`, preservando os avisos contextuais e o destino pós-login; verificar a tela em viewport móvel e desktop.
- [x] 1.2 Melhorar associação de rótulos, foco visível e vínculo entre campos e mensagens de validação no login; verificar com consultas por role/label e assertions de acessibilidade nos testes do formulário.
- [x] 1.3 Ampliar os testes colocalizados do login para validação, estado pendente, credenciais inválidas, limite de tentativas, falha de conexão, retorno ao destino solicitado e avisos de sessão expirada; verificar com os testes `LoginForm` e `LoginPage`.

## 2. Configuração inicial da conta

- [x] 2.1 Refinar `InitialSetupPage` e `InitialSetupForm` para corresponder ao mesmo padrão visual e responsivo do login, mantendo a rota discreta e a chave de instalação restrita a essa tela; verificar ambas as resoluções e a ausência de link de cadastro no login.
- [x] 2.2 Melhorar associação acessível de rótulos, regras de senha, erros de campo e feedback de operação na configuração inicial; verificar que os erros são anunciados e que usuário, senha e chave preservam seus autocomplete apropriados.
- [x] 2.3 Ampliar os testes colocalizados da configuração para validação de senha de 12–128 caracteres, envio pendente, chave inválida, limite de tentativas, falha de conexão, conta já criada e sucesso com encaminhamento ao login; verificar com os testes `InitialSetupForm` e `InitialSetupPage`.

## 3. Integração

- [x] 3.1 Conferir os fluxos completos de entrada protegida, login, expiração de sessão e configuração concluída; verificar que as rotas e contratos existentes permanecem inalterados e que os cenários da delta spec estão cobertos.
- [x] 3.2 Executar os comandos documentados de lint, typecheck, testes e build e resolver falhas introduzidas pela mudança; verificar que cada comando termina com sucesso.
