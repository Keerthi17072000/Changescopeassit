// Runs inside a real VS Code. Kept dependency-free (no Mocha) until we have enough host tests to need a runner.
import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';
import type { ToWebview } from '../panel.js';

export async function run(): Promise<void> {
  const ext = vscode.extensions.getExtension('changescope-dev.changescope-vscode');
  assert.ok(ext, 'extension is installed in the test host');

  const commands = await vscode.commands.getCommands(true);
  assert.ok(commands.includes('changescope.analyze'), 'analyze command is contributed');

  const result = (await vscode.commands.executeCommand('changescope.analyze')) as ToWebview;
  assert.ok(ext.isActive, 'running the command activates the extension');
  assert.equal(result.type, 'status');

  console.log('VS Code host tests passed');
}
