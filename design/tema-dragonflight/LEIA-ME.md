# Tema visual "Dragonflight" (proposta)

Camada de estilo opcional para o Crônicas de Cinza, inspirada no vocabulário visual do
addon *Dragonflight UI Classic* para WoW: painéis escuros, bordas de 1px, cantos de 2–4px,
títulos em serifada caixa alta e um único acento dourado.

**Não altera lógica, layout, dimensões nem o funcionamento do jogo.** É um único arquivo
CSS carregado depois do `style.css`, apenas com cor, borda, raio, sombra, tipografia e
estados de interação.

## Como aplicar

Em `index.html`, logo abaixo da folha de estilo atual:

```html
<link rel="stylesheet" href="src/css/style.css?v=33" />
<link rel="stylesheet" href="src/css/tema-dragonflight.css?v=1" />
```

E copie `tema.css` para `src/css/tema-dragonflight.css`.

Nada mais precisa mudar. Sem o `<link>`, o jogo fica exatamente como está hoje.

## O que está coberto

| Área | Antes | Com o tema |
|---|---|---|
| HUD esquerdo | corações, vigor e XP com bordas de 2px e sombra dura | barras finas com trilho escuro, preenchimento em gradiente, rótulos em caixa alta |
| HUD direito | caixa de gemas e rótulos com moldura grossa | chips de 1px, números em monoespaçada, dourado só no valor |
| Alvo / chefe | barra com borda amarela e sombra projetada | nome em serifada, barra de 8–12px com borda dourada translúcida |
| Prompt, banner, controles | blocos de 2–3px e `kbd` com sombra | painéis de 1px, `kbd` discreto, banner com filete dourado |
| Menu e pausa | botões azul-arroxeados, deslocamento no hover | botão primário dourado, secundários escuros, sem deslocamento |
| Inventário, loja, diário | cards e abas com borda dupla | cards de 1px, abas com sublinhado dourado, chips de estado |
| Tutorial, diálogo, mapa, minimapa | molduras grossas | mesma geometria, moldura de 1px + realce interno |

## Capturas

![Menu de pausa com o tema](captura-menu.png)

![HUD em jogo com o tema](captura-jogo.png)

## Tokens

Os valores ficam em `tokens.json` e também em variáveis CSS no topo de `tema.css`, então dá
para ajustar sem tocar nas regras:

```css
--df-gold: #c8a24a;        /* acento único */
--df-gold-bright: #e3c477; /* títulos e estado ativo */
--df-panel-a: #16161a;     /* topo do painel */
--df-panel-b: #0e0e11;     /* base do painel */
--df-line: rgba(255,255,255,.09);
--df-radius: 4px;          /* 2px nos slots */
```

Tipografia: `Cinzel` para títulos (substituto livre de Friz Quadrata), `Inter` para a
interface e `JetBrains Mono` para números. As fontes vêm do Google Fonts via `@import`;
offline o CSS cai para `Palatino Linotype`, `Georgia` e `system-ui` sem quebrar o layout.

## Decisões de projeto

- **Um só acento.** Dourado aparece apenas em valor, título, foco e ação primária. Qualquer
  uso extra descaracteriza o estilo.
- **Sem sombra dura.** As sombras passam a ser difusas (`0 14px 40px`) e a hierarquia vem da
  borda de 1px + realce interno (`inset 0 1px 0`), como nos painéis do addon.
- **Cantos de 2–4px.** Nunca 12px+: o estilo é contido, não "arredondado".
- **Movimento curto.** 140ms com `cubic-bezier(.22,1,.36,1)` e `active: scale(.99)`.
- **A arte pixelada continua intacta.** O tema veste a interface; texturas, logo e modelos
  não são tocados.

## Como foi testado

Aplicado sobre o build 0.14.0, rodando via Wine/Proton: menu de pausa, HUD em jogo, hotbar,
minimapa e abertura de inventário. Para testar sem risco ao progresso salvo, dá para isolar
o `userData` no `electron/main.js` antes de criar a janela:

```js
app.setPath('userData', path.join(app.getPath('appData'), 'Cronicas de Cinza (tema)'));
```

## Licença e assets

- O CSS e os tokens deste diretório: MIT, podem ser incorporados ao projeto como quiserem.
- Nenhum asset da Blizzard, textura do WoW ou arquivo do addon foi copiado; só o vocabulário
  visual (paleta, proporções, tipografia).
- As capturas são do próprio jogo e estão aqui apenas para ilustrar a proposta.

## Se for aprovado

Sugestão de próximos passos, se fizer sentido:

1. Mover as variáveis para `:root` no `style.css` e deixar o tema como override opcional.
2. Um seletor "Interface: Clássica / Dragonflight" no menu, trocando o `<link>`.
3. Escala de UI para 125%/150% em telas grandes.
