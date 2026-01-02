import React, { useState } from "react";

type LintIssue = {
  type: string;
  message: string;
  suggestion?: string;
};

function lintClasses(classAttr: string): LintIssue[] {
  const issues: LintIssue[] = [];
  if (!classAttr) return issues;

  const classes = classAttr.split(/\s+/).filter(Boolean);
  const set = new Set(classes);

  if (set.has("flex-center") && (set.has("items-start") || set.has("items-end"))) {
    issues.push({
      type: "flex-conflict",
      message: "Uso de flex-center junto com items-start/items-end.",
      suggestion: "Remover items-start/items-end ou não usar flex-center."
    });
  }

  const fromGradient = [...set].filter(c => c.startsWith("text-gradient-from-"));
  const toGradient = [...set].filter(c => c.startsWith("text-gradient-to-"));
  if (fromGradient.length && !set.has("text-gradient")) {
    issues.push({
      type: "missing-base-gradient",
      message: "Uso de text-gradient-from-* sem text-gradient.",
      suggestion: "Adicionar text-gradient na mesma tag."
    });
  }
  if (toGradient.length && !set.has("text-gradient")) {
    issues.push({
      type: "missing-base-gradient",
      message: "Uso de text-gradient-to-* sem text-gradient.",
      suggestion: "Adicionar text-gradient na mesma tag."
    });
  }
  if (set.has("text-gradient") && (!fromGradient.length || !toGradient.length)) {
    issues.push({
      type: "incomplete-gradient",
      message: "text-gradient usado sem text-gradient-from-* ou text-gradient-to-*.",
      suggestion: "Definir pelo menos um par from/to."
    });
  }

  if (set.has("btn-suissa") && !set.has("btn-base")) {
    issues.push({
      type: "missing-base-btn",
      message: "btn-suissa usado sem btn-base.",
      suggestion: "Adicionar btn-base para garantir padding, radius e alinhamento."
    });
  }

  return issues;
}

function lintHtml(html: string): LintIssue[] {
  const issues: LintIssue[] = [];
  const regex = /class=["']([^"']*)["']/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    const classAttr = match[1];
    const localIssues = lintClasses(classAttr);
    issues.push(...localIssues);
  }

  return issues;
}

export const MacroLint: React.FC = () => {
  const [input, setInput] = useState<string>(
    `<div class="flex flex-center items-start h-screen">
  <h1 class="text-gradient-from-purple text-gradient-to-pink">
    PURECORE
  </h1>
  <button class="btn-suissa">
    Comprar
  </button>
</div>`
  );
  const [issues, setIssues] = useState<LintIssue[]>([]);

  const onLint = () => {
    const all = lintHtml(input);
    setIssues(all);
  };

  return (
    <div style={{ display: "flex", flex: 1, gap: "1rem", minHeight: 0 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#f97316", marginBottom: ".25rem" }}>
          HTML / JSX para análise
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
        <button
          onClick={onLint}
          style={{
            marginTop: ".5rem",
            alignSelf: "flex-start",
            padding: ".35rem .9rem",
            borderRadius: ".5rem",
            border: "1px solid rgba(249,115,22,0.9)",
            background: "linear-gradient(to right, #0f172a, #020617)",
            color: "#fed7aa",
            fontSize: ".8rem",
            cursor: "pointer"
          }}
        >
          Rodar Lint de Macros
        </button>
      </div>

      <div style={{ width: "40%", border: "1px solid rgba(55,65,81,0.9)", borderRadius: ".75rem", padding: ".75rem", overflow: "auto" }}>
        <div style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#f97316", marginBottom: ".5rem" }}>
          Resultado
        </div>
        {issues.length === 0 ? (
          <div style={{ fontSize: ".8rem", color: "#a3e635" }}>
            Nenhum problema encontrado nas macros analisadas.
          </div>
        ) : (
          <ul style={{ listStyle: "none", paddingLeft: 0, fontSize: ".8rem", color: "#fee2e2" }}>
            {issues.map((issue, idx) => (
              <li key={idx} style={{ marginBottom: ".5rem", borderBottom: "1px dashed rgba(75,85,99,0.8)", paddingBottom: ".4rem" }}>
                <div style={{ fontWeight: 600, color: "#f97316" }}>{issue.type}</div>
                <div>{issue.message}</div>
                {issue.suggestion && (
                  <div style={{ color: "#facc15", marginTop: ".15rem" }}>
                    Sugestão: {issue.suggestion}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
