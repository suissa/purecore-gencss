#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

/**
 * Transforma uma string de classes Tailwind em classes usando macros suissa-ops.
 * - flex + items-center + justify-center -> flex-center
 * - bg-gradient-to-r + from-X + to-Y + text-transparent + bg-clip-text -> text-gradient + text-gradient-from-X + text-gradient-to-Y
 */
function transformClassList(classAttr) {
  if (!classAttr) return classAttr;
  const classes = classAttr.split(/\s+/).filter(Boolean);
  const set = new Set(classes);

  // flex-center
  const flexCombo = ["flex", "items-center", "justify-center"];
  if (flexCombo.every(c => set.has(c))) {
    flexCombo.forEach(c => set.delete(c));
    set.add("flex-center");
  }

  // text-gradient
  const hasGradient = set.has("bg-gradient-to-r") && set.has("bg-clip-text") && set.has("text-transparent");
  if (hasGradient) {
    set.delete("bg-gradient-to-r");
    set.delete("bg-clip-text");
    set.delete("text-transparent");

    let fromClass = [...set].find(c => c.startsWith("from-"));
    let toClass = [...set].find(c => c.startsWith("to-"));

    if (fromClass) {
      set.delete(fromClass);
      const colorToken = fromClass.replace(/^from-/, "").split("-")[0];
      set.add(`text-gradient-from-${colorToken}`);
    }
    if (toClass) {
      set.delete(toClass);
      const colorToken = toClass.replace(/^to-/, "").split("-")[0];
      set.add(`text-gradient-to-${colorToken}`);
    }

    set.add("text-gradient");
  }

  return [...set].join(" ");
}

/**
 * Parser simples via regex, sem dependências externas.
 * Ele não é um parser HTML perfeito, mas é suficiente para a maioria dos casos de classes.
 */
function transformHtml(html) {
  return html.replace(/class=["']([^"']*)["']/g, (match, classAttr) => {
    const transformed = transformClassList(classAttr);
    return `class="${transformed}"`;
  });
}

function main() {
  const args = process.argv.slice(2);
  const inIndex = args.indexOf("--in");
  const outIndex = args.indexOf("--out");

  let inputHtml = "";

  if (inIndex !== -1 && args[inIndex + 1]) {
    const inPath = path.resolve(process.cwd(), args[inIndex + 1]);
    if (!fs.existsSync(inPath)) {
      console.error("❌ Arquivo de entrada não encontrado:", inPath);
      process.exit(1);
    }
    inputHtml = fs.readFileSync(inPath, "utf-8");
  } else {
    // lê de stdin
    inputHtml = fs.readFileSync(0, "utf-8");
  }

  const output = transformHtml(inputHtml);

  if (outIndex !== -1 && args[outIndex + 1]) {
    const outPath = path.resolve(process.cwd(), args[outIndex + 1]);
    fs.writeFileSync(outPath, output, "utf-8");
    console.log("✔ HTML convertido salvo em:", outPath);
  } else {
    process.stdout.write(output);
  }
}

if (require.main === module) {
  main();
}

module.exports = { transformHtml, transformClassList };
