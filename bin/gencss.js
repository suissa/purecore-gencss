#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

function loadPreset(customPath) {
  const presetPath = customPath
    ? path.resolve(process.cwd(), customPath)
    : path.resolve(process.cwd(), "presets/suissa-ops.json");

  if (!fs.existsSync(presetPath)) {
    console.error("[suissa-ops] Preset não encontrado em:", presetPath);
    process.exit(1);
  }

  return JSON.parse(fs.readFileSync(presetPath, "utf-8"));
}

function objectToCSS(obj) {
  let css = "";

  for (const group in obj) {
    const entries = obj[group];

    for (const className in entries) {
      css += `.${className} {\n`;
      entries[className].forEach(rule => {
        css += `  ${rule};\n`;
      });
      css += `}\n\n`;
    }
  }

  return css;
}

function generateCSS(args) {
  const presetArgIndex = args.indexOf("--preset");
  const outArgIndex = args.indexOf("--out");

  const presetPath = presetArgIndex !== -1 ? args[presetArgIndex + 1] : undefined;
  const outPath =
    outArgIndex !== -1
      ? path.resolve(process.cwd(), args[outArgIndex + 1])
      : path.resolve(process.cwd(), "suissa-ops.generated.css");

  const preset = loadPreset(presetPath);
  const css = objectToCSS(preset);

  fs.writeFileSync(outPath, css, "utf-8");
  console.log("✔ suissa-ops CSS gerado em:", outPath);
}

function showHelp() {
  console.log(`
suissa-ops CLI

Uso:
  suissa-ops generate [--preset caminho/para/preset.json] [--out caminho/para/arquivo.css]

Exemplos:
  suissa-ops generate
  suissa-ops generate --preset presets/suissa-ops.json --out src/styles/suissa-ops.css
`);
}

function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    showHelp();
    return;
  }

  if (cmd === "generate") {
    return generateCSS(args.slice(1));
  }

  console.error("[suissa-ops] Comando desconhecido:", cmd);
  showHelp();
  process.exit(1);
}

main();
