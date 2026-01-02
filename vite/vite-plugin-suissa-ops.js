export function suissaOpsPlugin(options = {}) {
  const cssFile = options.css || "/suissa-ops.css";

  return {
    name: "vite-plugin-suissa-ops",

    transformIndexHtml(html) {
      return html.replace(
        "</head>",
        `  <link rel="stylesheet" href="${cssFile}"></head>`
      );
    }
  };
}
