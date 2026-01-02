import React, { useState } from "react";
import { PresetEditor } from "./components/PresetEditor";
import { MacroLint } from "./components/MacroLint";
import { AstLint } from "./components/AstLint";
import { HtmlToMacros } from "./components/HtmlToMacros";

type Tab = "preset" | "html" | "lint" | "ast";

export const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>("preset");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          padding: "1rem 1.5rem",
          borderBottom: "1px solid rgba(148,163,184,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "radial-gradient(circle at top, #0f172a, #020617)"
        }}
      >
        <div>
          <div style={{ fontWeight: 700, letterSpacing: ".08em", fontSize: ".75rem", textTransform: "uppercase", color: "#38bdf8" }}>
            suissa-ops
          </div>
          <div style={{ fontSize: "1.1rem", fontWeight: 600 }}>
            Studio de Macros &amp; Presets
          </div>
        </div>

        <nav style={{ display: "flex", gap: ".5rem" }}>
          <button
            onClick={() => setTab("preset")}
            style={{
              padding: ".4rem .8rem",
              borderRadius: ".5rem",
              border: "1px solid rgba(148,163,184,0.6)",
              background: tab === "preset" ? "rgba(56,189,248,0.16)" : "transparent",
              color: "#e5e7eb",
              fontSize: ".8rem",
              cursor: "pointer"
            }}
          >
            Editor de Presets
          </button>

<button
  onClick={() => setTab("lint")}
  style={{
    padding: ".4rem .8rem",
    borderRadius: ".5rem",
    border: "1px solid rgba(52,211,153,0.6)",
    background: tab === "lint" ? "rgba(16,185,129,0.18)" : "transparent",
    color: "#e5e7eb",
    fontSize: ".8rem",
    cursor: "pointer"
  }}
>
  Lint de Macros
</button>

          
<button
  onClick={() => setTab("ast")}
  style={{
    padding: ".4rem .8rem",
    borderRadius: ".5rem",
    border: "1px solid rgba(96,165,250,0.6)",
    background: tab === "ast" ? "rgba(59,130,246,0.18)" : "transparent",
    color: "#e5e7eb",
    fontSize: ".8rem",
    cursor: "pointer"
  }}
>
  AST Lint
</button>

<button
            onClick={() => setTab("html")}
            style={{
              padding: ".4rem .8rem",
              borderRadius: ".5rem",
              border: "1px solid rgba(148,163,184,0.6)",
              background: tab === "html" ? "rgba(129,140,248,0.18)" : "transparent",
              color: "#e5e7eb",
              fontSize: ".8rem",
              cursor: "pointer"
            }}
          >
            HTML → Macros
          </button>
        </nav>
      </header>

      <main style={{ flex: 1, padding: "1rem 1.5rem", display: "flex", gap: "1rem" }}>
        {tab === "preset" ? <PresetEditor /> : tab === "html" ? <HtmlToMacros /> : tab === "lint" ? <MacroLint /> : <AstLint />}
      </main>

      <footer
        style={{
          padding: ".5rem 1.5rem",
          borderTop: "1px solid rgba(30,64,175,0.8)",
          fontSize: ".7rem",
          color: "#64748b",
          display: "flex",
          justifyContent: "space-between"
        }}
      >
        <span>suissa-ops studio · presets em JSON · Vite + React</span>
        <span>feito para uso próprio, sem dó</span>
      </footer>
    </div>
  );
};
