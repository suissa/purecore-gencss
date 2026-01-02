#!/usr/bin/env node
/**
 * Suissa Ops Lint Server (local)
 * - expõe POST /__suissa/lint { profile, code }
 * - roda o mesmo lint AST (Node) e retorna issues JSON
 */
const http = require("http");
const url = require("url");
const { parse } = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const fs = require("fs");
const path = require("path");

function loadJSON(p) {
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function loadRules(profile = "base") {
  const rulesDir = path.resolve(__dirname, "../public/rules");
  const base = loadJSON(path.join(rulesDir, "base.json")).rules;

  if (!profile || profile === "base") return base;

  const profPath = path.join(rulesDir, `${profile}.json`);
  const prof = loadJSON(profPath);
  return [...base, ...(prof.rules || [])];
}

function runLintOnClasses(classString, rules) {
  const classes = classString.split(/\s+/).filter(Boolean);
  const set = new Set(classes);
  const issues = [];

  for (const rule of rules) {
    switch (rule.check) {
      case "conflict": {
        if (set.has(rule.target)) {
          const conflicts = rule.conflicts.filter(c => set.has(c));
          if (conflicts.length) issues.push({ id: rule.id, message: rule.description, details: { target: rule.target, conflicts } });
        }
        break;
      }
      case "requires": {
        if (set.has(rule.target)) {
          const missing = rule.requires.filter(r => !set.has(r));
          if (missing.length) issues.push({ id: rule.id, message: rule.description, details: { target: rule.target, missing } });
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
        if (set.has("text-gradient") && (!from || !to)) issues.push({ id: rule.id, message: rule.description });
        break;
      }
      case "one-of": {
        const list = rule["requires-one-of"] || [];
        const ok = list.some(r => set.has(r));
        if (!ok) issues.push({ id: rule.id, message: rule.description, details: { requiresOneOf: list } });
        break;
      }
    }
  }
  return issues;
}

function extractClassNamesFromTSX(code) {
  const ast = parse(code, { sourceType: "module", plugins: ["jsx", "typescript"] });
  const found = [];
  traverse(ast, {
    JSXOpeningElement(p) {
      const attrs = p.node.attributes || [];
      const classAttr = attrs.find(a => a.type === "JSXAttribute" && a.name && a.name.name === "className");
      if (!classAttr || !classAttr.value) return;
      if (classAttr.value.type === "StringLiteral") {
        found.push({ className: classAttr.value.value || "", loc: classAttr.loc?.start || null });
      }
    }
  });
  return found;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => (data += chunk));
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch (e) { reject(e); }
    });
  });
}

const PORT = Number(process.env.SUISSA_LINT_PORT || 3999);

const server = http.createServer(async (req, res) => {
  const u = url.parse(req.url, true);
  if (req.method === "POST" && u.pathname === "/__suissa/lint") {
    try {
      const body = await readBody(req);
      const profile = body.profile || "base";
      const code = body.code || "";
      const rules = loadRules(profile);

      const nodes = extractClassNamesFromTSX(code);
      const all = [];
      for (const n of nodes) {
        const local = runLintOnClasses(n.className, rules);
        for (const i of local) {
          if (n.loc) i.loc = { line: n.loc.line, column: n.loc.column };
          all.push(i);
        }
      }

      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify({ issues: all }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify({ error: String(e?.message || e) }));
    }
    return;
  }

  // Basic health
  if (req.method === "GET" && u.pathname === "/__suissa/health") {
    res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify({ ok: true, port: PORT }));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`[suissa-ops] Lint server on http://localhost:${PORT}`);
  console.log(`[suissa-ops] POST /__suissa/lint  (profile, code)`);
});
