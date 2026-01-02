# gencss

Biblioteca opinativa de utilitários CSS e geração de estilos.

O **gencss** (anteriormente `suissa-ops`) é uma ferramenta desenhada para impor consistência e agilidade no desenvolvimento frontend. Diferente de frameworks agnósticos, o gencss é **opinativo**: ele fornece um sistema de design pré-definido (mas configurável) de macros para layout, espaçamento, tipografia e componentes visuais de alto impacto.

Seu objetivo é reduzir a carga cognitiva de estilização, oferecendo atalhos semânticos e visuais poderosos.

## Funcionalidades Principais

- **Macros CSS Otimizadas**:

  - **Layout**: `flex-center`, `flex-col-center`, `grid-cards`, etc.
  - **Espaçamento**: `py-section`, `p-center`, `mx-auto-hard`.
  - **UI Kit**: `card-glass`, `card-shadow-strong`.
  - **Botões**: `btn-base`, `btn-suissa`, `btn-glow`, `btn-outline-clean`.
  - **Tipografia**: `text-gradient-*`.

- **Ecossistema Completo**:
  - **CLI**: Gerador de CSS baseado em presets JSON.
  - **Plugins**: Integração nativa com Vite e Tailwind.
  - **Parser**: Conversor de HTML/Classes legadas para macros gencss.
  - **Studio**: Interface visual para edição de presets e inspeção de estilos.

## CLI

A interface de linha de comando é o coração do gencss.

```bash
npx gencss generate
# ou customizando entrada e saída:
npx gencss generate --preset presets/suissa-ops.json --out src/styles/suissa-ops.css
```

## Integração

### Tailwind CSS

Adicione o plugin no seu `tailwind.config.cjs` para injetar as macros como utilitários:

```js
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [require("./tailwind/suissa-ops.tailwind.cjs")],
};
```

### Vite

Para projetos Vite, utilize o plugin para garantir o hot-reload e injeção correta:

No `vite.config.js`:

```js
import { defineConfig } from "vite";
import { suissaOpsPlugin } from "./vite/vite-plugin-suissa-ops";

export default defineConfig({
  plugins: [suissaOpsPlugin({ css: "/suissa-ops.css" })],
});
```

## Ferramentas Extras

### Parser HTML → Macros

Ferramenta de migração que analisa seu HTML e converte classes utilitárias comuns em macros do gencss:

```bash
node parser/html-to-suissa.js --in entrada.html --out saida.html
# ou via pipe:
cat entrada.html | node parser/html-to-suissa.js > saida.html
```

_Exemplo: Converte `flex items-center justify-center` automaticamente para `flex-center`._

### Style Inspector & Studio

O **gencss** inclui ferramentas visuais para depuração e criação:

- **Inspector**: `inspector/suissa-style-inspector.js` (Injete no console ou use bookmarklet, atalho **ALT+X**).
- **Studio Webs**: GUI completa para editar `presets`, lint de macros e preview em tempo real.

Para rodar o studio:

```bash
cd studio
npm install
npm run dev
```

### Extensão de Navegador

Localizada em `extension/`, permite inspecionar páginas externas usando o motor do gencss. Carregue em modo desenvolvedor no Chrome/Edge.

### Profiles

O gerador suporta múltiplos perfis de estilo para diferentes contextos (CRM, E-commerce, Landing Pages):

```bash
npx gencss generate --profile crm
npx gencss generate --profile ecommerce
npx gencss generate --profile landing
```

Arquivos de definição em `presets/profiles/`.

## Detalhes Técnicos e Arquitetura

[Acompanhe o Histórico de Mudanças](./CHANGELOG.md)

### Como funciona

O `gencss` opera gerando CSS estático a partir de definições JSON estruturadas. Diferente de processadores que compilam SASS/LESS em tempo de execução ou builds complexos, o gencss aposta na simplicidade e previsibilidade:

1.  **Input**: Um arquivo JSON (ex: `presets/suissa-ops.json`) define tokens e composições de classes.
2.  **Processamento**: O script `generator/generateOps.js` lê este preset, itera sobre as chaves e constrói regras CSS puras.
3.  **Output**: Um arquivo CSS único, performático e atomicamente otimizado para o design system definido.

Essa abordagem desacopla a definição visual da implementação técnica, permitindo que o `studio` (interface React) manipule o JSON e o CSS seja regenerado instantaneamente, garantindo uma fonte única de verdade para o design system.
