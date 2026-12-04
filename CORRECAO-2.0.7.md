# Correção 2.0.7

A lista de localizações chamava validCoordinate sem importar a função de customerLocation.js. Quando havia pelo menos um destino com coordenadas, o aplicativo falhava ao renderizar a lista, mesmo com a caixa fechada. A importação foi corrigida.

O teste agora renderiza o aplicativo com três rotas: duas localizações válidas, uma inválida e a posição atual do motorista. Verifica a apresentação dos clientes e das distâncias. Os testes anteriores com lista vazia não exercitavam esse caminho.

Não é necessário alterar o servidor ou criar outro repositório. Extraia este ZIP numa pasta separada, encerre o terminal antigo com Ctrl+C e execute INICIAR-MOTORISTA.cmd na pasta driver-mobile. Leia o QR novo no Expo Go. O aplicativo continua separado do cliente, na porta 8082.
