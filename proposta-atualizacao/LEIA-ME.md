# Proposta: botão "Buscar atualização" no menu inicial

O jogo já usa `electron-updater` e verifica versão nova 2 segundos depois de abrir, mas não
tem nenhuma forma de o jogador **pedir a checagem**. Esta proposta adiciona um botão no menu
inicial e uma ponte IPC mínima para devolver o resultado na tela.

Tudo em 4 arquivos, sem dependência nova e sem tocar em gameplay, saves ou cenas.

## Arquivos

| Arquivo | Destino |
|---|---|
| `preload.js` | `electron/preload.js` |
| `atualizacao.js` | `src/js/ui/atualizacao.js` |
| este LEIA-ME | referência |

## Como aplicar

### 1. Copiar os dois arquivos

```
electron/preload.js      <- preload.js
src/js/ui/atualizacao.js <- atualizacao.js
```

### 2. `electron/main.js`

No topo, adicionar `ipcMain` ao require:

```js
const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
```

Na `BrowserWindow`, ligar o preload:

```js
webPreferences: {
  backgroundThrottling: false,
  preload: path.join(__dirname, 'preload.js')
}
```

Acima de `function createWindow()`, registrar o handler:

```js
// Busca manual do menu inicial: devolve o resultado para a tela, em vez de
// depender só da checagem automática de 2s.
function registrarBuscaDeAtualizacao() {
  ipcMain.handle('verificar-atualizacao', async () => {
    if (!autoUpdater) {
      return { estado: 'indisponivel', motivo: 'A busca de atualização só funciona no aplicativo instalado.' };
    }

    const atual = app.getVersion();
    try {
      const r = await autoUpdater.checkForUpdates();
      const nova = r && r.updateInfo && r.updateInfo.version;
      if (!nova || nova === atual) return { estado: 'atualizado', versao: atual };
      return { estado: 'disponivel', versao: nova, atual };
    } catch (e) {
      return { estado: 'erro', motivo: String((e && e.message) || e) };
    }
  });
}
```

E chamar antes de criar a janela:

```js
app.whenReady().then(() => {
  registrarBuscaDeAtualizacao();
  createWindow();
});
```

### 3. `index.html`

O botão entra depois de NOVO JOGO (assim ele não é empurrado pelos botões que o
`game.js` insere antes de `#btn-newgame`):

```html
<button id="btn-newgame" class="menu-btn" type="button">NOVO JOGO</button>
<button id="btn-atualizacao" class="menu-btn" type="button">BUSCAR ATUALIZAÇÃO</button>
```

A linha de status, logo depois do `</div>` de `#menu-main`:

```html
<p id="atualizacao-status" class="hint-text hidden" role="status" aria-live="polite"></p>
```

E o script, antes de `</body>`:

```html
<script src="src/js/ui/atualizacao.js?v=1"></script>
```

## O que o jogador vê

| Situação | Mensagem |
|---|---|
| Já está na última versão | "Você já está na versão mais recente (0.14.0)." |
| Existe versão nova | "Nova versão X disponível — confirme o aviso na tela para atualizar." |
| Rodando em dev (sem empacotar) | "A busca de atualização só funciona no aplicativo instalado." |
| Sem internet / GitHub fora | "Não foi possível verificar agora. Tente de novo em instantes." |

Enquanto consulta, o botão fica desabilitado com o texto "VERIFICANDO…".

## Decisão de UX para vocês

Hoje a checagem automática de 2s dispara um diálogo logo ao abrir o jogo, mesmo sem o
jogador pedir. Com o botão, existem duas opções:

1. **Manter as duas** (como está nesta proposta): o aviso automático continua e o botão serve
   para checar na hora. Simples, mas pode gerar aviso inesperado.
2. **Só o botão**: remover o `setTimeout(() => autoUpdater.checkForUpdates(), 2000)` do
   `setupAutoUpdate`. A atualização passa a ser sempre por ação do jogador.

A segunda costuma ser melhor para jogo single-player — recomendo, mas deixei a escolha.

## Detalhes técnicos

- O renderer roda com `contextIsolation` ligado, então a ponte é obrigatória: o
  `contextBridge` expõe **apenas** `verificar()`, sem acesso a `ipcRenderer` ou `require`.
- `autoUpdater.checkForUpdates()` resolve com `updateInfo`; quando não há versão nova, o
  `version` retornado é o atual. Por isso a comparação é feita com `app.getVersion()`.
- O download continua sob responsabilidade do fluxo existente (`update-available` →
  diálogo → `downloadUpdate` → `quitAndInstall`), então nada muda no mecanismo de update.
- Se o jogador clicar duas vezes, a segunda chamada só repete a consulta — o botão já fica
  desabilitado durante a primeira.

## Como foi testado

Aplicado sobre o build **0.14.0**, rodando via Wine/Proton: clique no botão no menu inicial
retornando "Você já está na versão mais recente (0.14.0)".

Para testar sem risco ao progresso salvo, dá para apontar o `userData` para outra pasta
antes de criar a janela (só no ambiente de teste, não precisa ir para o jogo):

```js
app.setPath('userData', path.join(app.getPath('appData'), 'Cronicas de Cinza (tema)'));
```

## Licença

MIT, igual ao resto da proposta. Sem dependência nova, sem alteração de assets.
