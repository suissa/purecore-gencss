import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import http from "http";
import type { Plugin } from "vite";

function suissaLintProxy(): Plugin {
  return {
    name: "suissaLintProxy",
    configureServer(server) {
      server.middlewares.use("/__suissa/lint", async (req, res) => {
        // Proxy para o lint-server local (porta 3999 por padrão).
        const port = Number(process.env.SUISSA_LINT_PORT || 3999);

        const chunks: Buffer[] = [];
        req.on("data", (c) => chunks.push(c));
        req.on("end", () => {
          const body = Buffer.concat(chunks);
          const upstream = http.request(
            {
              hostname: "localhost",
              port,
              path: "/__suissa/lint",
              method: "POST",
              headers: {
                "content-type": req.headers["content-type"] || "application/json"
              }
            },
            (up) => {
              res.statusCode = up.statusCode || 200;
              res.setHeader("content-type", up.headers["content-type"] || "application/json");
              up.pipe(res);
            }
          );

          upstream.on("error", (e) => {
            res.statusCode = 502;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ error: `Lint server não disponível em localhost:${port}. Rode: npm run lint:server` }));
          });

          upstream.write(body);
          upstream.end();
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [
      suissaLintProxy(),react()],
  server: {
    port: 9910
  }
});