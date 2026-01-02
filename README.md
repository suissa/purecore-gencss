# suissa-ops

Pacote de utilitários pessoais do Suissa:

- `suissa-ops.css` com macros de:
  - flex (`flex-center`, `flex-col-center`, etc.)
  - spacing (`py-section`, `p-center`, `mx-auto-hard`, etc.)
  - cards (`card-glass`, `card-shadow-strong`, etc.)
  - botões (`btn-base`, `btn-suissa`, `btn-glow`, `btn-outline-clean`)
  - texto com gradiente (`text-gradient-*`)

Inclui:

- **Preset JSON** em `presets/suissa-ops.json`
- **CLI** em `bin/suissa-ops.js`
- **Gerador** em `generator/generateOps.js`
- **Plugin Vite** em `vite/vite-plugin-suissa-ops.js`
- **Plugin Tailwind** em `tailwind/suissa-ops.tailwind.cjs`

## CLI

```bash
npx suissa-ops generate
# ou
suissa-ops generate --preset presets/suissa-ops.json --out src/styles/suissa-ops.css
```

## Tailwind

No `tailwind.config.cjs`:

```js
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [
    require("./tailwind/suissa-ops.tailwind.cjs")
  ]
};
```

## Vite

No `vite.config.js`:

```js
import { defineConfig } from "vite";
import { suissaOpsPlugin } from "./vite/vite-plugin-suissa-ops";

export default defineConfig({
  plugins: [suissaOpsPlugin({ css: "/suissa-ops.css" })]
});
```


## Ferramentas extras

### Parser HTML → Macros

```bash
node parser/html-to-suissa.js --in entrada.html --out saida.html
# ou:
cat entrada.html | node parser/html-to-suissa.js > saida.html
```

Ele converte combinações conhecidas de Tailwind em macros `suissa-ops`
(por exemplo, `flex items-center justify-center` → `flex-center`,
`bg-gradient-to-r ... text-transparent bg-clip-text` → `text-gradient ...`).

### Suissa Style Inspector

Arquivo: `inspector/suissa-style-inspector.js`

Use colando no console da página ou via bookmarklet.
Atalho: **ALT+X** para ligar/desligar modo de inspeção.

### Studio Web (Vite + React)

Pasta: `studio/`

```bash
cd studio
npm install
npm run dev
```

Você terá uma interface para:

- editar visualmente o `suissa-ops.json`
- baixar a versão editada
- testar conversão de HTML → macros em tempo real


### Profiles de macros

Agora é possível gerar CSS por perfil:

- `presets/profiles/crm.json`
- `presets/profiles/ecommerce.json`
- `presets/profiles/landing.json`

Uso:

```bash
node generator/generateOps.js --profile crm
node generator/generateOps.js --profile ecommerce
node generator/generateOps.js --profile landing
```

### Extensão de navegador

Pasta: `extension/`

Contém:

- `manifest.json` (MV3)
- `content-script.js` (injeta o Suissa Style Inspector)

Para usar:

1. Abra `chrome://extensions` (ou equivalente)
2. Ative "Modo do desenvolvedor"
3. "Carregar sem compactação" e selecione a pasta `extension/`.

### Aba de Lint no Studio

No `studio/`, a aba **"Lint de Macros"** permite colar HTML/JSX
e encontrar usos problemáticos de macros, como:

- `flex-center` + `items-start`
- `text-gradient-from-*` sem `text-gradient`
- `btn-suissa` sem `btn-base`
