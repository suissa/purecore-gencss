
// Content script da extensão Suissa Style Inspector
// Ele injeta o inspector na página assim que carregado.

/**
 * Suissa Style Inspector
 * 
 * Uso:
 *   Cole este script no console da página ou injete como bookmarklet.
 *   Pressione ALT+X para ativar/desativar o modo de inspeção.
 *   Clique em qualquer elemento para ver:
 *   - tag
 *   - classes
 *   - macros suissa detectadas
 */

(function() {
  if (window.__suissaInspectorLoaded) {
    console.warn("[suissa-ops] Inspector já carregado.");
    return;
  }
  window.__suissaInspectorLoaded = true;

  const MACRO_PREFIXES = [
    "flex-center",
    "flex-col-center",
    "card-glass",
    "card-shadow-strong",
    "btn-base",
    "btn-suissa",
    "btn-glow",
    "btn-outline-clean",
    "text-gradient"
  ];

  let inspectMode = false;
  let overlay = null;
  let highlight = null;

  function createOverlay() {
    overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.bottom = "0";
    overlay.style.right = "0";
    overlay.style.width = "320px";
    overlay.style.maxHeight = "50vh";
    overlay.style.overflow = "auto";
    overlay.style.background = "rgba(0,0,0,0.9)";
    overlay.style.color = "#0df";
    overlay.style.fontFamily = "monospace";
    overlay.style.fontSize = "11px";
    overlay.style.padding = "8px";
    overlay.style.zIndex = "999999";
    overlay.style.borderTopLeftRadius = "8px";
    overlay.style.boxShadow = "0 0 12px rgba(0,0,0,0.6)";
    overlay.innerHTML = "<b>Suissa Style Inspector</b><br/><small>ALT+X para ligar/desligar</small>";
    document.body.appendChild(overlay);
  }

  function createHighlight() {
    highlight = document.createElement("div");
    highlight.style.position = "absolute";
    highlight.style.pointerEvents = "none";
    highlight.style.border = "2px solid #0df";
    highlight.style.zIndex = "999998";
    document.body.appendChild(highlight);
  }

  function updateOverlay(info) {
    if (!overlay) createOverlay();
    overlay.innerHTML = "<b>Suissa Style Inspector</b><br/><small>ALT+X para ligar/desligar</small><hr/>" + info;
  }

  function highlightElement(el) {
    if (!highlight) createHighlight();
    const rect = el.getBoundingClientRect();
    highlight.style.left = rect.left + window.scrollX + "px";
    highlight.style.top = rect.top + window.scrollY + "px";
    highlight.style.width = rect.width + "px";
    highlight.style.height = rect.height + "px";
  }

  function detectMacros(classList) {
    const classes = Array.from(classList);
    const macros = classes.filter(cls =>
      MACRO_PREFIXES.some(prefix => cls === prefix || cls.startsWith(prefix))
    );
    return macros;
  }

  function onClick(e) {
    if (!inspectMode) return;
    e.preventDefault();
    e.stopPropagation();

    const el = e.target;
    const tag = el.tagName.toLowerCase();
    const classes = Array.from(el.classList);
    const macros = detectMacros(el.classList);

    highlightElement(el);

    const info = [
      `<b>Tag:</b> ${tag}`,
      `<b>Classes:</b> ${classes.join(" ") || "(nenhuma)"}`,
      `<b>Macros suissa:</b> ${macros.join(" ") || "(nenhuma detectada)"}`
    ].join("<br/>");

    updateOverlay(info);
  }

  function keyHandler(e) {
    if (e.key === "x" && e.altKey) {
      inspectMode = !inspectMode;
      if (inspectMode) {
        updateOverlay("<b>Suissa Style Inspector</b><br/><small>Modo INSPECIONAR ligado. Clique em um elemento.</small>");
        document.addEventListener("click", onClick, true);
      } else {
        updateOverlay("<b>Suissa Style Inspector</b><br/><small>Modo INSPECIONAR desligado.</small>");
        document.removeEventListener("click", onClick, true);
        if (highlight) {
          highlight.style.width = "0";
          highlight.style.height = "0";
        }
      }
    }
  }

  window.addEventListener("keydown", keyHandler);

  console.log("[suissa-ops] Suissa Style Inspector carregado. Use ALT+X para ativar.");
})();


// Opcional: log simples
console.log("[suissa-ops extension] Content script carregado.");
