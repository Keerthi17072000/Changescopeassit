import { defineConfig } from 'vitest/config';

// Unit tests only. Tests that need a real VS Code live in packages/vscode/src/test and run via `pnpm test:vscode`.
export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.ts'],
  },
});
