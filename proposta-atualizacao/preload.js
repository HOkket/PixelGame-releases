// Ponte segura entre a tela do jogo e o processo principal.
// O renderer roda com contextIsolation ligado (padrão do Electron), então não tem
// acesso ao Node: só a este objeto exposto pelo contextBridge.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pixelgameAtualizacao', {
  // Devolve { estado: 'atualizado' | 'disponivel' | 'indisponivel' | 'erro', versao?, atual?, motivo? }
  verificar: () => ipcRenderer.invoke('verificar-atualizacao')
});
