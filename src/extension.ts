import * as vscode from "vscode";
import {
  appendPreviewSettingsMarker,
  DEFAULT_TOGGLE_SHORTCUT,
  formatRecordedShortcut,
  ShortcutModifiers,
} from "./outlineSettings";

const SHORTCUT_SETTING = "markdown-outline.toggleShortcut";

interface MarkdownRenderEnvironment {
  currentDocument?: vscode.Uri;
}

type ShortcutRecorderMessage =
  | {
      type: "recordedShortcut";
      key: string;
      ctrlKey: boolean;
      altKey: boolean;
      shiftKey: boolean;
      metaKey: boolean;
    }
  | { type: "cancelRecorder" };

export function extendMarkdownIt(markdown: {
  renderer: { render: (...args: any[]) => string };
}): void {
  appendPreviewSettingsMarker(markdown, (document) => {
    const configuration = vscode.workspace.getConfiguration("markdown-outline", document as vscode.Uri | undefined);
    return {
      defaultExpanded: configuration.get<boolean>("defaultExpanded", true),
      toggleShortcut: configuration.get<string>("toggleShortcut", DEFAULT_TOGGLE_SHORTCUT),
    };
  });
}

function createRecorderHtml(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, "media", "shortcut-recorder.js"),
  );
  const nonce = Array.from({ length: 32 }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(
      Math.floor(Math.random() * 62),
    ),
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline';">
  <style>
    body { padding: 24px; color: var(--vscode-foreground); font-family: var(--vscode-font-family); }
    main { max-width: 560px; margin: 10vh auto; }
    h1 { font-size: 20px; font-weight: 500; }
    output { display: block; min-height: 1.5em; margin: 24px 0; font-size: 24px; }
    .actions { display: flex; gap: 8px; }
    button { padding: 6px 12px; color: var(--vscode-button-foreground); background: var(--vscode-button-background); border: 0; cursor: pointer; }
    button:disabled { opacity: 0.5; cursor: default; }
  </style>
  <title>Record outline shortcut</title>
</head>
<body tabindex="-1">
  <main>
    <h1>Record outline shortcut</h1>
    <p id="status" aria-live="polite">Press a key or a key combination.</p>
    <output id="shortcut">Waiting for a shortcut…</output>
    <div class="actions">
      <button id="save" type="button" disabled>Save shortcut</button>
      <button id="cancel" type="button">Cancel</button>
    </div>
  </main>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}

function registerShortcutRecorder(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("markdown-outline.recordToggleShortcut", () => {
      const panel = vscode.window.createWebviewPanel(
        "markdownOutline.shortcutRecorder",
        "Record Outline Shortcut",
        vscode.ViewColumn.Active,
        {
          enableScripts: true,
          localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, "media")],
        },
      );
      panel.webview.html = createRecorderHtml(panel.webview, context.extensionUri);

      panel.webview.onDidReceiveMessage(async (message: ShortcutRecorderMessage) => {
        if (message.type === "cancelRecorder") {
          panel.dispose();
          return;
        }
        if (message.type !== "recordedShortcut") {
          return;
        }

        const modifiers: ShortcutModifiers = {
          ctrlKey: message.ctrlKey,
          altKey: message.altKey,
          shiftKey: message.shiftKey,
          metaKey: message.metaKey,
        };
        const shortcut = formatRecordedShortcut(message.key, modifiers);

        if (!shortcut) {
          return;
        }

        await vscode.workspace
          .getConfiguration()
          .update(SHORTCUT_SETTING, shortcut, vscode.ConfigurationTarget.Global);
        await vscode.commands.executeCommand("markdown.preview.refresh");
        panel.dispose();
      }, undefined, context.subscriptions);

    }),
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("markdown-outline.resetToggleShortcut", async () => {
      await vscode.workspace
        .getConfiguration()
        .update(
          SHORTCUT_SETTING,
          DEFAULT_TOGGLE_SHORTCUT,
          vscode.ConfigurationTarget.Global,
        );
      await vscode.commands.executeCommand("markdown.preview.refresh");
    }),
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("markdown-outline")) {
        void vscode.commands.executeCommand("markdown.preview.refresh");
      }
    }),
  );
}

export function activate(context: vscode.ExtensionContext): void {
  registerShortcutRecorder(context);
}

export function deactivate(): void {
  // no-op
}
