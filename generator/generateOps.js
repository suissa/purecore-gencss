const fs = require("fs");
const path = require("path");

function loadPreset(profile) {
  if (profile) {
    const profilePath = path.resolve(
      process.cwd(),
      `presets/profiles/${profile}.json`
    );
    if (fs.existsSync(profilePath)) {
      console.log("[suissa-ops] Usando profile:", profile);
      return JSON.parse(fs.readFileSync(profilePath, "utf-8"));
    } else {
      console.warn(
        "[suissa-ops] Profile não encontrado, usando suissa-ops.json:",
        profilePath
      );
    }
  }
  const presetPath = path.resolve(process.cwd(), "presets/suissa-ops.json");
  return JSON.parse(fs.readFileSync(presetPath, "utf-8"));
}
function normalizeRules(rules) {
  // formato antigo
  if (Array.isArray(rules)) return rules;

  // formato novo (profile / rico)
  if (rules && Array.isArray(rules.apply)) return rules.apply;

  return [];
}

function objectToCSS(obj) {
  let css = "";

  for (const group in obj) {
    const entries = obj[group];

    for (const className in entries) {
      const rawRules = entries[className];
      const rules = normalizeRules(rawRules);

      css += `.${className} {\n`;
      rules.forEach((rule) => {
        css += `  ${rule};\n`;
      });
      css += `}\n\n`;
    }
  }

  return css;
}

function main() {
  const args = process.argv.slice(2);
  const profileIndex = args.indexOf("--profile");
  const profile = profileIndex !== -1 ? args[profileIndex + 1] : undefined;

  const preset = loadPreset(profile);
  const css = objectToCSS(preset);
  const outPath = path.resolve(
    process.cwd(),
    profile ? `suissa-ops.${profile}.css` : "suissa-ops.generated.css"
  );

  fs.writeFileSync(outPath, css, "utf-8");
  console.log("✔ CSS gerado em:", outPath);
}

if (require.main === module) {
  main();
}

module.exports = { objectToCSS, loadPreset };
