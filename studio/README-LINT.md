# AST Lint no Studio

O Studio agora tem **dois modos** de lint AST:

## 1) AST Lint (Browser)
- Roda no próprio navegador
- Parseia TSX/JSX via `@babel/parser` + `@babel/traverse`
- Só suporta `className="..."` (string literal)

## 2) AST Lint (CLI/Server)
- O Studio chama `POST /__suissa/lint`
- Em desenvolvimento, o Vite faz proxy para o lint-server local

### Como rodar
Em um terminal:
```bash
cd studio
npm install
npm run lint:server
```

Em outro terminal:
```bash
npm run dev
```

No Studio, selecione o modo `cli/server`.
