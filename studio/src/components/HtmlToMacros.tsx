import React, { useState } from "react";

function transformClassList(classAttr: string): string {
  if (!classAttr) return classAttr;
  const classes = classAttr.split(/\s+/).filter(Boolean);
  const set = new Set(classes);

  const flexCombo = ["flex", "items-center", "justify-center"];
  if (flexCombo.every(c => set.has(c))) {
    flexCombo.forEach(c => set.delete(c));
    set.add("flex-center");
  }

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

function transformHtml(html: string): string {
  return html.replace(/class=["']([^"']*)["']/g, (match, classAttr) => {
    const transformed = transformClassList(classAttr);
    return `class="${transformed}"`;
  });
}

export const HtmlToMacros: React.FC = () => {
  const [input, setInput] = useState<string>(
    `<div class="flex items-center justify-center h-screen">
  <h1 class="text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">
    PURECORE
  </h1>
</div>`
  );
  const [output, setOutput] = useState<string>("");

  const onConvert = () => {
    setOutput(transformHtml(input));
  };

  return (
    <div style={{ display: "flex", flex: 1, gap: "1rem", minHeight: 0 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#94a3b8", marginBottom: ".25rem" }}>
          HTML original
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
          onClick={onConvert}
          style={{
            marginTop: ".5rem",
            alignSelf: "flex-start",
            padding: ".35rem .9rem",
            borderRadius: ".5rem",
            border: "1px solid rgba(56,189,248,0.9)",
            background: "linear-gradient(to right, #0f172a, #020617)",
            color: "#e0f2fe",
            fontSize: ".8rem",
            cursor: "pointer"
          }}
        >
          Converter para macros suissa
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#818cf8", marginBottom: ".25rem" }}>
          HTML convertido
        </div>
        <textarea
          value={output}
          readOnly
          style={{
            flex: 1,
            background: "#020617",
            color: "#bbf7d0",
            fontFamily: "monospace",
            fontSize: ".8rem",
            borderRadius: ".75rem",
            border: "1px solid rgba(30,64,175,0.7)",
            padding: ".6rem"
          }}
        />
      </div>
    </div>
  );
};
