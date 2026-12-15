import * as vscode from "vscode";
import { appendPreviewSettingsMarker, MarkdownRendererLike } from "./outlineSettings";

const DEFAULT_EXPANDED_SETTING = "markdown-outline.defaultExpanded";

function extendMarkdownIt<Markdown extends MarkdownRendererLike>(
  markdown: Markdown,
): Markdown {
  appendPreviewSettingsMarker(markdown, () => ({
    defaultExpanded: vscode.workspace.getConfiguration().get(DEFAULT_EXPANDED_SETTING) !== false,
    language: vscode.env.language,
  }));
  return markdown;
}

export function activate(context: vscode.ExtensionContext): {
  extendMarkdownIt: typeof extendMarkdownIt;
} {
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(DEFAULT_EXPANDED_SETTING)) {
        void vscode.commands.executeCommand("markdown.preview.refresh");
      }
    }),
  );

  // VS Code 从 activate 的返回值读取 Markdown-it 扩展钩子。
  return { extendMarkdownIt };
}
