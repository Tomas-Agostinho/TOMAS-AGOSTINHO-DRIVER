# Atualização do motorista

## Motorista 2.0.12 · código 19

- Navegação preservada no modo de percurso, seguindo a rota até à localização enviada pelo cliente.
- Pesquisa territorial e mapa continuam disponíveis como apoio, sem substituir o fluxo principal da rota.
- Dependências de segurança atualizadas e auditoria concluída sem vulnerabilidades conhecidas.

- A opção Localização/Aguardar localização abre uma lista numerada por cliente,
  com pedido, endereço, estado e distância aproximada em linha reta.
  Tocar na linha apenas mostra o mapa. Pode voltar à lista e comparar clientes
  sem iniciar nem trocar o rastreamento ativo.
- Iniciar rota no aplicativo ativa o GPS interno para o cliente escolhido.
  Google Maps é um botão opcional. Requer o servidor atualizado com o endpoint
  POST /api/driver/assignments/:id/start.
- O botão Encomenda entregue fecha e remove o GPS na entrega gratuita.
  Nas entregas pagas, aguarda a aprovação da taxa pelo administrador.
  Essa parte exige a publicação do patch do servidor e painel.
  O fluxo de entrega foi incorporado ao servidor no PR 20.
- Os bancos BAI, BIC, BFA, BPC, BCI, Yetu e Millennium Atlântico usam imagens reais
  das marcas em placas menores (58 x 34) com efeito de relevo 3D, incluindo os seletores de banco.
- A imagem de abertura, login, ícone e splash nativo usa o motorista com o rosto
  de Tomás da fotografia enviada. A edição foi gerada com a ferramenta integrada
  de imagem, mantendo uniforme, mota, capacete e composição. Prompt aplicado:
  trocar apenas o rosto do motorista pela identidade da fotografia, preservando
  os demais elementos e o fundo transparente.
- A foto individual dos motoristas continua independente do logotipo da marca.

- O GPS pequeno não apresenta balões, controlos ou textos sobrepostos. Os créditos
  do mapa ficam acessíveis no link abaixo. Maximizar abre o mapa do motorista;
  a lista de clientes abre apenas no botão de localizações.
- Emergência envia um alerta direto à plataforma, mesmo sem rota. Após obter
  permissão GPS, envia posições com o aplicativo aberto e internet. O motorista
  e o administrador podem encerrar o SOS, removendo coordenadas e percurso.
  Requer publicar a atualização do servidor e painel:
  https://github.com/Tomas-Agostinho/Loja-virtual-tomas-servidor/pull/21
  Não foi implementado rastreamento em segundo plano.
- Limpar atividade recente e Limpar reciclagem apenas ocultam os itens por conta.
  Ganhos, pagamentos, comprovativos e registos de entregas permanecem intactos.

Testes: node tests/profilePhoto.test.cjs, node tests/locationInbox.test.cjs e
node tests/cleanup-map.test.cjs. Exportação Android passou; npm audit: zero vulnerabilidades.
Validar no telemóvel com conta real e rota atribuída. Para alterar o ícone e
splash nativo num aplicativo instalado, é preciso gerar e instalar novo APK/AAB.
Não foi publicado nem gerado um APK/AAB nesta entrega.
