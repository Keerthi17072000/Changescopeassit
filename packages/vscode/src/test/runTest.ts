// Downloads a VS Code build, then starts it with this extension loaded and runs suite.ts inside it.
import * as path from 'node:path';
import { runTests } from '@vscode/test-electron';

async function main(): Promise<void> {
  const extensionDevelopmentPath = path.resolve(__dirname, '../..');
  const extensionTestsPath = path.resolve(__dirname, './suite.js');
  await runTests({ extensionDevelopmentPath, extensionTestsPath, launchArgs: ['--disable-extensions'] });
}

main().catch((err) => {
  console.error('VS Code host tests failed:', err);
  process.exit(1);
});
