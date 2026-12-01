import * as vscode from 'vscode';

/** Messages the webview may send. Anything else is ignored: the webview is treated as untrusted input. */
type FromWebview = { type: 'analyze' };
/** Messages the extension sends to the webview. */
export type ToWebview = { type: 'status'; text: string };

function isFromWebview(msg: unknown): msg is FromWebview {
  return typeof msg === 'object' && msg !== null && (msg as { type?: unknown }).type === 'analyze';
}

export class ChangeScopePanel implements vscode.WebviewViewProvider {
  static readonly viewId = 'changescope.panel';
  private view: vscode.WebviewView | undefined;

  constructor(private readonly extensionUri: vscode.Uri) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    const media = vscode.Uri.joinPath(this.extensionUri, 'media');
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.html = this.html(view.webview, media);
    view.webview.onDidReceiveMessage((msg: unknown) => {
      if (isFromWebview(msg)) void this.analyze();
    });
  }

  async analyze(): Promise<ToWebview> {
    // Phase 1 placeholder: the engine is wired in Phase 2 (git change detection).
    const result: ToWebview = { type: 'status', text: 'Analysis engine not connected yet (arrives in Phase 2).' };
    await this.view?.webview.postMessage(result);
    return result;
  }

  private html(webview: vscode.Webview, media: vscode.Uri): string {
    const nonce = crypto.randomUUID().replace(/-/g, '');
    const script = webview.asWebviewUri(vscode.Uri.joinPath(media, 'panel.js'));
    const style = webview.asWebviewUri(vscode.Uri.joinPath(media, 'panel.css'));
    // CSP: no remote content, only our own stylesheet and the one script carrying this nonce.
    const csp = `default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="${csp}">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="${style}">
  <title>ChangeScope</title>
</head>
<body>
  <button id="analyze" type="button">Analyze Changes</button>
  <p id="status" role="status">No analysis yet.</p>
  <script nonce="${nonce}" src="${script}"></script>
</body>
</html>`;
  }
}
