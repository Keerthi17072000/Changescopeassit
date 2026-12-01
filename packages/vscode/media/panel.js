// Runs inside the webview (a sandboxed iframe). It can only talk to the extension via postMessage.
const vscode = acquireVsCodeApi();
const status = document.getElementById('status');

document.getElementById('analyze').addEventListener('click', () => {
  status.textContent = 'Analyzing…';
  vscode.postMessage({ type: 'analyze' });
});

window.addEventListener('message', (event) => {
  const msg = event.data;
  if (msg && msg.type === 'status') status.textContent = msg.text;
});
