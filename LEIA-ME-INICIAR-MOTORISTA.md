# Motorista 2.0.6 — abertura no Expo Go

O cliente e o motorista são dois projetos diferentes. Não extrair o ZIP do cliente por cima do motorista. O servidor é partilhado, mas os identificadores Android, iOS, Expo e EAS do motorista continuam próprios.

## Windows

1. Extraia o ZIP numa pasta nova, por exemplo C:\TOMAS-MOTORISTA.
2. Abra a pasta driver-mobile e execute INICIAR-MOTORISTA.cmd. O iniciador confirma o projeto, instala as dependências se necessário e abre o Expo Go com cache limpo na porta 8082.
3. Mantenha o computador e o telefone na mesma rede Wi-Fi. Abra o Expo Go e leia o QR novo da janela MOTORISTA, porta 8082. Mantenha esse terminal aberto. Não reutilize o QR antigo do cliente.

Alternativa no terminal, dentro de driver-mobile:

```powershell
npm ci
npm run start:clean
```

Se a porta 8082 já estiver ocupada, termine o terminal antigo do motorista com Ctrl+C e execute novamente. O cliente pode continuar na sua própria pasta e porta, normalmente 8081. Não é necessário criar outro repositório nem trocar o projectId do motorista.

## Correções

- O perfil do motorista carrega antes dos serviços de rotas, notificações e pagamentos. Uma falha nesses serviços não bloqueia a entrada no perfil.
- Pedidos de rede e leitura da resposta têm limite de 15 segundos. O carregamento apresenta o erro e permite Tentar novamente ou Voltar ao login.
- A restauração e a expiração da sessão são avaliadas juntas, evitando duas rotinas concorrentes.
- O iniciador usa QR direto e desativa apenas o anúncio experimental Bonjour, que falhou no ambiente de teste antes de o Expo Go receber o aplicativo. A conexão por Wi-Fi/QR continua disponível.
- A abertura visual termina após 2,3 segundos de execução do JavaScript. A espera anterior ao JavaScript, dentro do Expo Go, depende da ligação ao Metro no computador.
- Envios pendentes não bloqueiam o perfil; se um envio falhar, os restantes continuam guardados na fila.

Os testes locais verificaram abertura, login, carregamento, painel, timeout, sessão expirada e perfil independente dos outros serviços. A compilação Android passou e a auditoria continua com zero vulnerabilidades. Não foi possível reproduzir exatamente o bloqueio do telefone apenas pela imagem; não há confirmação de cancelamento da conta ou do aplicativo por atualização do cliente.

Se continuar preso no logotipo, envie o erro que aparece no terminal após ler o QR novo. Essa informação distingue falha de ligação ao computador, incompatibilidade do Expo Go e erro de execução. Não envie PIN ou palavra-passe.

Referência dos parâmetros Expo Go/porta/cache: https://docs.expo.dev/more/expo-cli/.
