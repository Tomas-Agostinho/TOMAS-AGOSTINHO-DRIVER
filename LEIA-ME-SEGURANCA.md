# Aplicativo do motorista — correção de segurança

Esta versão mantém o código e o design do aplicativo e atualiza apenas a
árvore de dependências necessária para eliminar os alertas de segurança.

## Resultado verificado

- `npm audit`: 0 vulnerabilidades
- Compatibilidade Expo: dependências atualizadas para o Expo SDK 57
- Exportação Android: concluída com sucesso
- Design geral preservado; `app.json` aponta agora para a imagem personalizada
  do motorista no ícone e na abertura nativa.
- Foto do perfil: seleção por DocumentPicker, gravação permanente com URI nova,
  endereço normalizado e autenticação apenas para imagens do próprio servidor.
- A foto e o botão Editar foto permitem alterar a imagem. Caso a sincronização
  falhe, o aplicativo informa que a imagem foi guardada apenas no telefone.

Testes da correção: `node tests/profilePhoto.test.cjs`.
É necessário validar a seleção de fotografia num telemóvel e o envio com uma
conta real do motorista antes de publicar. Não foi gerado um APK/AAB neste pacote.

## Instalação

```bash
npm install
npm audit
npx expo start
```

As pastas `vendor/braces` e `vendor/node-forge` fazem parte da correção e não
devem ser removidas. Elas contêm correções de segurança dos respetivos projetos
upstream para vulnerabilidades ainda sem uma versão oficial publicada no npm.
