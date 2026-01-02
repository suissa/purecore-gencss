import React, { useState } from "react";
import presetJson from "../presets/suissa-ops.json";

type Preset = Record<string, Record<string, any>>;

export const PresetEditor: React.FC = () => {
  const [preset, setPreset] = useState<Preset>(presetJson as Preset);

  const handleChange = (group: string, key: string, value: string) => {
    try {
      const parsed = JSON.parse(value);
      setPreset(prev => ({
        ...prev,
        [group]: {
          ...prev[group],
          [key]: parsed
        }
      }));
    } catch {
      // ignore parse error, visual only
    }
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "suissa-ops.edited.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: "flex", flex: 1, gap: "1rem", minHeight: 0 }}>
      <div style={{ flex: 1, overflow: "auto", border: "1px solid rgba(51,65,85,0.9)", borderRadius: ".75rem", padding: ".75rem" }}>
        <div style={{ marginBottom: ".5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: ".9rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#94a3b8" }}>
            Grupos &amp; Macros
          </h2>
          <button
            onClick={downloadJson}
            style={{
              padding: ".3rem .7rem",
              borderRadius: ".5rem",
              border: "1px solid rgba(56,189,248,0.8)",
              background: "rgba(8,47,73,0.8)",
              color: "#e0f2fe",
              fontSize: ".75rem",
              cursor: "pointer"
            }}
          >
            Baixar JSON
          </button>
        </div>

        {Object.entries(preset).map(([group, entries]) => (
          <div key={group} style={{ marginBottom: "1rem" }}>
            <div style={{ fontSize: ".8rem", fontWeight: 600, color: "#38bdf8", marginBottom: ".25rem" }}>
              {group}
            </div>
            {Object.entries(entries).map(([key, value]) => (
              <div key={key} style={{ marginBottom: ".5rem" }}>
                <div style={{ fontSize: ".75rem", color: "#cbd5f5", marginBottom: ".15rem" }}>
                  .{key}
                </div>
                <textarea
                  defaultValue={JSON.stringify(value, null, 2)}
                  onChange={(e) => handleChange(group, key, e.target.value)}
                  style={{
                    width: "100%",
                    minHeight: "80px",
                    background: "#020617",
                    color: "#e5e7eb",
                    fontFamily: "monospace",
                    fontSize: ".75rem",
                    borderRadius: ".5rem",
                    border: "1px solid rgba(30,64,175,0.7)",
                    padding: ".4rem"
                  }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ width: "32%", border: "1px solid rgba(30,64,175,0.9)", borderRadius: ".75rem", padding: ".75rem" }}>
        <h3 style={{ fontSize: ".8rem", textTransform: "uppercase", letterSpacing: ".08em", color: "#818cf8", marginBottom: ".4rem" }}>
          Como funciona
        </h3>
        <p style={{ fontSize: ".8rem", color: "#cbd5f5", lineHeight: 1.5 }}>
          Cada entrada é um objeto JSON que representa uma macro CSS.
        </p>
        <p style={{ fontSize: ".8rem", color: "#9ca3af", marginTop: ".4rem" }}>
          Arrays simples viram:
          <br />
          <code>.classe &#123; regra; regra; &#125;</code>
        </p>
        <p style={{ fontSize: ".8rem", color: "#9ca3af", marginTop: ".4rem" }}>
          Objetos com <code>base</code>, <code>hover</code>, <code>dark</code>, etc. viram:
          <br />
          <code>.classe &#123; base... &#125;</code>
          <br />
          <code>.classe:hover &#123; hover... &#125;</code>
          <br />
          <code>.dark .classe &#123; dark... &#125;</code>
        </p>
      </div>
    </div>
  );
};
