const fs = require("fs");
const path = require("path");

function loadPreset() {
  const presetPath = path.resolve(process.cwd(), "presets/suissa-ops.json");

  if (!fs.existsSync(presetPath)) {
    console.warn("[suissa-ops] presets/suissa-ops.json não encontrado, plugin não registrou utilitários.");
    return {};
  }

  const preset = JSON.parse(fs.readFileSync(presetPath, "utf-8"));
  const utilities = {};

  for (const group in preset) {
    const entries = preset[group];

    for (const className in entries) {
      const rules = entries[className];
      const selector = `.${className}`;
      utilities[selector] = utilities[selector] || {};

      rules.forEach(rule => {
        const [prop, value] = rule.split(":");
        if (!prop || value === undefined) return;
        utilities[selector][prop.trim()] = value.trim();
      });
    }
  }

  return utilities;
}

module.exports = function suissaOpsTailwindPlugin({ addUtilities }) {
  const utilities = loadPreset();
  addUtilities(utilities);
};
