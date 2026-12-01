# ChangeScope

Change-risk intelligence for TypeScript/JavaScript projects, inside VS Code.
Status: **Phase 1 (project foundation)**. The panel and command exist; analysis starts in Phase 2.

## Run it

Requires Node 20+ and pnpm 10 (`corepack enable` gives you pnpm).

```bash
pnpm install
pnpm test          # unit tests (Vitest), no VS Code needed
pnpm typecheck     # strict TypeScript across all packages
```

Open this folder in VS Code and press **F5** ("Run ChangeScope extension"). A second VS Code window opens (the *Extension Development Host*) with a ChangeScope icon in the activity bar. Click it, then **Analyze Changes**.

`pnpm test:vscode` runs the same check headlessly: it downloads VS Code, loads the extension and asserts it activates.

## Layout

```
changescope/
├─ package.json            workspace root scripts; shared dev tools (TypeScript, Vitest)
├─ pnpm-workspace.yaml     which folders are packages; lets esbuild run its install script
├─ tsconfig.base.json      strict compiler settings every package extends
├─ vitest.config.ts        where unit tests live
├─ .vscode/launch.json     the F5 config that starts the Extension Development Host
├─ .vscode/tasks.json      builds the extension before F5 launches it
└─ packages/
   ├─ core/                the engine: pure TypeScript, never imports `vscode`
   │  ├─ src/index.ts      the package's public API (everything else is internal)
   │  ├─ src/git/parseNameStatus.ts   parses `git diff --name-status -z` output
   │  └─ test/parseNameStatus.test.ts
   └─ vscode/              the extension: a thin shell over core
      ├─ package.json      the extension manifest: commands, views, activation
      ├─ esbuild.mjs       bundles src/ into dist/ as one CommonJS file
      ├─ src/extension.ts  activate(): registers the panel and the command
      ├─ src/panel.ts      the webview view: HTML, CSP, message handling
      ├─ src/test/         tests that run inside a real VS Code
      └─ media/            webview script, styles (VS Code theme colours), icon
```

## Why it is built this way

- **Core never imports `vscode`.** It can be unit tested in milliseconds and reused by the CLI, evaluation harness and a future MCP server.
- **Core ships TypeScript source** (`"exports": "./src/index.ts"`). Vitest and esbuild both read TS directly, so there is no build step between packages.
- **esbuild bundles the extension.** VS Code loads extensions with `require()`, and a packaged extension has no `node_modules`, so everything (including core) goes into `dist/extension.js`. `vscode` is marked external because VS Code provides it at runtime.
- **The webview is untrusted.** It runs in a sandboxed iframe; the extension accepts only known message shapes and the page has a strict Content Security Policy (no remote scripts, one script tagged with a random nonce).
- **Theme colours, not Tailwind.** The panel uses VS Code's `--vscode-*` CSS variables so it matches any theme.

## Strict TypeScript flags worth knowing

- `noUncheckedIndexedAccess`: `arr[i]` has type `T | undefined`, because the index might be out of range. You handle it or assert with `!`.
- `exactOptionalPropertyTypes`: `{ oldPath?: string }` means "absent", not "may be set to `undefined`".
- `verbatimModuleSyntax`: type-only imports must say `import type`, so the compiler never has to guess what to erase.
