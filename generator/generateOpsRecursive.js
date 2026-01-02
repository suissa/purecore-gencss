const fs = require("fs");
const path = require("path");

/*
  Variantes suportadas automaticamente:
  hover:       .class:hover
  focus:       .class:focus
  active:      .class:active
  dark:        .dark .class
  group-hover: .group:hover .class
*/

const VARIANT_HANDLERS = {
  "hover": (cls) => `${cls}:hover`,
  "focus": (cls) => `${cls}:focus`,
  "active": (cls) => `${cls}:active`,
  "dark": (cls) => `.dark ${cls}`,
  "group-hover": (cls) => `.group:hover ${cls}`
};

function rulesToCSS(rules) {
  return rules.map(r => `  ${r};`).join("\n");
}

function generateClassCSS(className, block) {
  let css = "";

  if (Array.isArray(block.base)) {
    css += `.${className} {\n${rulesToCSS(block.base)}\n}\n\n`;
  }

  for (const variant in block) {
    if (variant === "base") continue;

    const rules = block[variant];
    const selectorFn = VARIANT_HANDLERS[variant];

    if (!selectorFn) {
      console.warn("⚠ Variante desconhecida:", variant);
      continue;
    }

    const variantSelector = selectorFn(`.${className}`);
    css += `${variantSelector} {\n${rulesToCSS(rules)}\n}\n\n`;
  }

  return css;
}

function generateFromPreset(preset) {
  let css = "";

  for (const group in preset) {
    const entries = preset[group];

    for (const className in entries) {
      const block = entries[className];

      if (Array.isArray(block)) {
        css += `.${className} {\n${rulesToCSS(block)}\n}\n\n`;
      } else if (block && typeof block === "object") {
        css += generateClassCSS(className, block);
      }
    }
  }

  return css;
}

function main() {
  const presetPath = path.resolve("presets/suissa-ops.json");
  const outPath = path.resolve("suissa-ops.recursive.css");

  if (!fs.existsSync(presetPath)) {
    console.error("❌ Preset não encontrado:", presetPath);
    process.exit(1);
  }

  const preset = JSON.parse(fs.readFileSync(presetPath, "utf-8"));
  const css = generateFromPreset(preset);

  fs.writeFileSync(outPath, css, "utf-8");
  console.log("✔ Arquivo gerado:", outPath);
}

if (require.main === module) {
  main();
}

module.exports = { generateFromPreset };
