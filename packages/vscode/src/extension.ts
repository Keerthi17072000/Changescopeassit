import * as vscode from 'vscode';
import { ChangeScopePanel } from './panel.js';

// Called once, the first time the user opens the ChangeScope view or runs a ChangeScope command.
export function activate(context: vscode.ExtensionContext): void {
  const panel = new ChangeScopePanel(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(ChangeScopePanel.viewId, panel),
    vscode.commands.registerCommand('changescope.analyze', () => panel.analyze()),
  );
}

export function deactivate(): void {}
