import * as vscode from "vscode";
import { HeadingItem, parseMarkdownHeadings } from "./outlineParser";

export class OutlineNode extends vscode.TreeItem {
  public readonly level: number;
  public readonly line: number;
  public readonly uri: vscode.Uri;
  public readonly children: OutlineNode[];

  public constructor(
    heading: HeadingItem,
    uri: vscode.Uri,
    children: OutlineNode[] = []
  ) {
    const collapsible =
      children.length > 0
        ? vscode.TreeItemCollapsibleState.Collapsed
        : vscode.TreeItemCollapsibleState.None;

    super(heading.title, collapsible);
    this.level = heading.level;
    this.line = heading.line;
    this.uri = uri;
    this.children = children;

    this.description = `H${heading.level}`;
    this.tooltip = `${heading.title} (line ${heading.line + 1})`;
    this.iconPath = new vscode.ThemeIcon(getLevelIcon(heading.level));
    this.command = {
      command: "markdownOutline.reveal",
      title: "Reveal Heading",
      arguments: [this]
    };
  }
}

function getLevelIcon(level: number): string {
  switch (level) {
    case 1:
      return "symbol-class";
    case 2:
      return "symbol-method";
    case 3:
      return "symbol-property";
    case 4:
      return "symbol-field";
    case 5:
      return "symbol-enum";
    default:
      return "symbol-constant";
  }
}

interface MutableNode {
  heading: HeadingItem;
  children: MutableNode[];
}

export class MarkdownOutlineProvider
  implements vscode.TreeDataProvider<OutlineNode>
{
  private readonly onDidChangeTreeDataEmitter =
    new vscode.EventEmitter<OutlineNode | undefined | void>();
  private roots: OutlineNode[] = [];
  private documentUri: vscode.Uri | undefined;

  public readonly onDidChangeTreeData = this.onDidChangeTreeDataEmitter.event;

  public getChildren(element?: OutlineNode): Thenable<OutlineNode[]> {
    if (!element) {
      return Promise.resolve(this.roots);
    }
    return Promise.resolve(element.children);
  }

  public getTreeItem(element: OutlineNode): vscode.TreeItem {
    return element;
  }

  public setDocument(document: vscode.TextDocument | undefined): void {
    if (!document || document.languageId !== "markdown") {
      this.documentUri = undefined;
      this.roots = [];
      this.refresh();
      return;
    }

    this.documentUri = document.uri;
    this.roots = this.buildTree(document.getText(), document.uri);
    this.refresh();
  }

  public onDocumentChanged(document: vscode.TextDocument): void {
    if (!this.documentUri || document.uri.toString() !== this.documentUri.toString()) {
      return;
    }

    if (document.languageId !== "markdown") {
      this.documentUri = undefined;
      this.roots = [];
      this.refresh();
      return;
    }

    this.roots = this.buildTree(document.getText(), document.uri);
    this.refresh();
  }

  public getCurrentDocumentUri(): vscode.Uri | undefined {
    return this.documentUri;
  }

  private refresh(): void {
    this.onDidChangeTreeDataEmitter.fire();
  }

  private buildTree(content: string, uri: vscode.Uri): OutlineNode[] {
    const headings = parseMarkdownHeadings(content);
    const roots: MutableNode[] = [];
    const stack: MutableNode[] = [];

    for (const heading of headings) {
      const node: MutableNode = {
        heading,
        children: []
      };

      while (
        stack.length > 0 &&
        stack[stack.length - 1].heading.level >= heading.level
      ) {
        stack.pop();
      }

      if (stack.length === 0) {
        roots.push(node);
      } else {
        stack[stack.length - 1].children.push(node);
      }

      stack.push(node);
    }

    const convert = (items: MutableNode[]): OutlineNode[] =>
      items.map((item) => new OutlineNode(item.heading, uri, convert(item.children)));

    return convert(roots);
  }
}
