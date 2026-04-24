import * as vscode from "vscode";
import { MarkdownOutlineProvider, OutlineNode } from "./outlineTree";

export function activate(context: vscode.ExtensionContext): void {
  const provider = new MarkdownOutlineProvider();

  const treeView = vscode.window.createTreeView("markdownOutline.view", {
    treeDataProvider: provider,
    showCollapseAll: true
  });

  const revealDisposable = vscode.commands.registerCommand(
    "markdownOutline.reveal",
    async (node: OutlineNode) => {
      if (!node) {
        return;
      }

      const document = await vscode.workspace.openTextDocument(node.uri);
      const editor = await vscode.window.showTextDocument(document, {
        preserveFocus: false,
        preview: false
      });

      const position = new vscode.Position(node.line, 0);
      const range = new vscode.Range(position, position);
      editor.selection = new vscode.Selection(position, position);
      editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
    }
  );

  const refreshFromActiveEditor = (): void => {
    provider.setDocument(vscode.window.activeTextEditor?.document);
  };

  const changeEditorDisposable = vscode.window.onDidChangeActiveTextEditor(() => {
    refreshFromActiveEditor();
  });

  const changeDocDisposable = vscode.workspace.onDidChangeTextDocument((event) => {
    provider.onDocumentChanged(event.document);
  });

  refreshFromActiveEditor();

  context.subscriptions.push(
    treeView,
    revealDisposable,
    changeEditorDisposable,
    changeDocDisposable
  );
}

export function deactivate(): void {
  // no-op
}
