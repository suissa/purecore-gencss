import React, { useMemo, useState } from "react";
import * as babelParser from "@babel/parser";
import traverse from "@babel/traverse";

type Rule =
  | { id: string; description: string; check: "conflict"; target: string; conflicts: string[] }
  | { id: string; description: string; check: "requires"; target: string; requires: string[] }
  | { id: string; description: string; check: "requires-base"; base: string; patterns: string[] }
  | { id: string; description: string; check: "gradient-complete" }
  | { id: string; description: string; check: "one-of"; ["requires-one-of"]: string[] };

type Issue = { id: string; message: string; details?: any; loc?: { line?: number; column?: number } };

function runLintOnClasses(classString: string, rules: Rule[]): Issue[] {
  const classes = classString.split(/\s+/).filter(Boolean);
  const set = new Set(classes);
  const issues: Issue[] = [];

  for (const rule of rules) {
    switch (rule.check) {
      case "conflict": {
        if (set.has(rule.target)) {
          const conflicts = rule.conflicts.filter(c => set.has(c));
          if (conflicts.length) {
            issues.push({ id: rule.id, message: rule.description, details: { target: rule.target, conflicts } });
          }
        }
        break;
      }
      case "requires": {
        if (set.has(rule.target)) {
          const missing = rule.requires.filter(r => !set.has(r));
          if (missing.length) {
            issues.push({ id: rule.id, message: rule.description, details: { target: rule.target, missing } });
          }
        }
        break;
      }
      case "requires-base": {
        const hasPattern = rule.patterns.some(p => classes.some(c => c.startsWith(p)));
        const hasBase = set.has(rule.base);
        if (hasPattern && !hasBase) issues.push({ id: rule.id, message: rule.description });
        break;
      }
      case "gradient-complete": {
        const from = classes.some(c => c.startsWith("text-gradient-from-"));
        const to = classes.some(c => c.startsWith("text-gradient-to-"));
        if (set.has("text-gradient") && (!from || !to)) {
          issues.push({ id: rule.id, message: rule.description });
        }
        if ((from || to) && !set.has("text-gradient")) {
          issues.push({ id: "gradient-missing-base", message: "text-gradient-from/to-* requer text-gradient" });
        }
        break;
      }
      case "one-of": {
        const list = (rule as any)["requires-one-of"] as string[];
        const ok = list.some(r => set.has(r));
        if (!ok) issues.push({ id: rule.id, message: rule.description, details: { requiresOneOf: list } });
        break;
      }
    }
  }

  return issues;
}

function extractClassNamesFromTSX(code: string): { className: string; loc?: { line: number; column: number } }[] {
  const ast = babelParser.parse(code, {
    sourceType: "module",
    plugins: ["jsx", "typescript"]
  });

  const found: { className: string; loc?: { line: number; column: number } }[] = [];

  traverse(ast as any, {
    JSXOpeningElement(path: any) {
      const attrs = path.node.attributes || [];
      const classAttr = attrs.find(
        (a: any) => a.type === "JSXAttribute" && a.name && a.name.name === "className"
      );
      if (!classAttr || !classAttr.value) return;

      // Só suporta className="..."
      if (classAttr.value.type === "StringLiteral") {
        found.push({
          className: classAttr.value.value || "",
          loc: classAttr.loc?.start ? { line: classAttr.loc.start.line, column: classAttr.loc.start.column } : undefined
        });
      }
    }
  });

  return found;
}

async function loadRules(profile: string): Promise<Rule[]> {
  const base = await fetch(`/rules/base.json`).then(r => r.json());
  if (!profile || profile === "base") return base.rules as Rule[];
  const prof = await fetch(`/rules/${profile}.json`).then(r => r.json());
  const merged = [...(base.rules as Rule[]), ...((prof.rules || []) as Rule[])];
  return merged;
}

export const AstLint: React.FC = () => {
  const [profile, setProfile] = useState<"base" | "crm" | "ecommerce" | "landing">("base");
  const [mode, setMode] = useState<"browser" | "cli">("browser");
  const [input, setInput] = useState<string>(
`export function CTA() {
  return (
    <div className="flex flex-center items-start h-screen">
      <h1 className="text-gradient-from-purple text-gradient-to-pink">PURECORE</h1>
      <button className="btn-suissa">Comprar</button>
    </div>
  );
}`
  );
  const [issues, setIssues] = useState<Issue[]>([]);
  const [status, setStatus] = useState<string>("");

  const onRun = async () => {
    setStatus("Rodando...");
    setIssues([]);

    try {
      if (mode === "browser") {
        const rules = await loadRules(profile);
        const nodes = extractClassNamesFromTSX(input);
        const all: Issue[] = [];
        for (const n of nodes) {
          const local = runLintOnClasses(n.className, rules);
          local.forEach(i => (i.loc = n.loc));
          all.push(...local);
        }
        setIssues(all);
        setStatus(all.length ? `Encontrados ${all.length} problema(s).` : "Nenhum problema encontrado.");
      } else {
        // CLI mode: depende do server local (vite middleware ou server standalone)
        const res = await fetch(`/__suissa/lint`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile, code: input })
        });
        if (!res.ok) throw new Error(`Servidor lint retornou ${res.status}`);
        const data = await res.json();
        setIssues((data.issues || []) as Issue[]);
        setStatus(data.issues?.length ? `Encontrados ${data.issues.length} problema(s).` : "Nenhum problema encontrado.");
      }
    } catch (e: any) {
      setStatus(`Erro: ${e?.message || String(e)}`);
    }
  };

  const title = mode === "browser" ? "AST Lint (Browser)" : "AST Lint (CLI/Server)";

  return (
    <div style={{ display: "flex", flex: 1, gap: "1rem", minHeight: 0 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", gap: ".5rem", alignItems: "center", marginBottom: ".5rem" }}>
          <div style={{ fontSize: ".8rem", letterSpacing: ".08em", textTransform: "uppercase", color: "#60a5fa" }}>
            {title}
          </div>

          <select
            value={profile}
            onChange={(e) => setProfile(e.target.value as any)}
            style={{
              marginLeft: "auto",
              background: "#020617",
              color: "#e5e7eb",
              border: "1px solid rgba(59,130,246,0.5)",
              borderRadius: ".5rem",
              padding: ".25rem .5rem",
              fontSize: ".8rem"
            }}
          >
            <option value="base">base</option>
            <option value="crm">crm</option>
            <option value="ecommerce">ecommerce</option>
            <option value="landing">landing</option>
          </select>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as any)}
            style={{
              background: "#020617",
              color: "#e5e7eb",
              border: "1px solid rgba(249,115,22,0.6)",
              borderRadius: ".5rem",
              padding: ".25rem .5rem",
              fontSize: ".8rem"
            }}
          >
            <option value="browser">browser</option>
            <option value="cli">cli/server</option>
          </select>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{
            flex: 1,
            background: "#020617",
            color: "#e5e7eb",
            fontFamily: "monospace",
            fontSize: ".8rem",
            borderRadius: ".75rem",
            border: "1px solid rgba(30,64,175,0.7)",
            padding: ".6rem"
          }}
        />

        <div style={{ display: "flex", gap: ".5rem", alignItems: "center", marginTop: ".5rem" }}>
          <button
            onClick={onRun}
            style={{
              padding: ".35rem .9rem",
              borderRadius: ".5rem",
              border: "1px solid rgba(96,165,250,0.9)",
              background: "linear-gradient(to right, #0f172a, #020617)",
              color: "#dbeafe",
              fontSize: ".8rem",
              cursor: "pointer"
            }}
          >
            Rodar AST Lint
          </button>

          <div style={{ fontSize: ".8rem", color: "#a3a3a3" }}>{status}</div>
        </div>

        {mode === "cli" && (
          <div style={{ fontSize: ".75rem", color: "#fbbf24", marginTop: ".35rem" }}>
            Modo CLI precisa do servidor local do Studio (vite middleware ou `npm run lint:server`).
          </div>
        )}
      </div>

      <div style={{ width: "42%", border: "1px solid rgba(55,65,81,0.9)", borderRadius: ".75rem", padding: ".75rem", overflow: "auto" }}>
        <div style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#60a5fa", marginBottom: ".5rem" }}>
          Issues
        </div>

        {issues.length === 0 ? (
          <div style={{ fontSize: ".8rem", color: "#a3e635" }}>Nenhuma issue.</div>
        ) : (
          <ul style={{ listStyle: "none", paddingLeft: 0, fontSize: ".8rem", color: "#fee2e2" }}>
            {issues.map((i, idx) => (
              <li key={idx} style={{ marginBottom: ".6rem", borderBottom: "1px dashed rgba(75,85,99,0.8)", paddingBottom: ".5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: ".5rem" }}>
                  <div style={{ fontWeight: 700, color: "#60a5fa" }}>{i.id}</div>
                  <div style={{ color: "#a3a3a3" }}>
                    {i.loc?.line != null ? `L${i.loc.line}:${i.loc.column ?? 0}` : ""}
                  </div>
                </div>
                <div>{i.message}</div>
                {i.details ? (
                  <pre style={{ marginTop: ".25rem", background: "rgba(2,6,23,0.6)", padding: ".5rem", borderRadius: ".5rem", overflowX: "auto" }}>
{JSON.stringify(i.details, null, 2)}
                  </pre>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
