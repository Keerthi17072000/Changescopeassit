// Bundles the extension into one CommonJS file, because VS Code loads extensions
// with require() and an installed .vsix has no node_modules of its own.
import * as esbuild from 'esbuild';

const options = {
  entryPoints: {
    extension: 'src/extension.ts',
    'test/runTest': 'src/test/runTest.ts',
    'test/suite': 'src/test/suite.ts',
  },
  outdir: 'dist',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  external: ['vscode'], // provided by VS Code at runtime
  sourcemap: true,
  logLevel: 'info',
};

if (process.argv.includes('--watch')) {
  await (await esbuild.context(options)).watch();
} else {
  await esbuild.build(options);
}
