export const DEFAULT_TOGGLE_SHORTCUT = "Escape";

export interface ShortcutModifiers {
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export interface ParsedShortcut extends ShortcutModifiers {
  key: string;
}

export type ShortcutConfigTarget = "global" | "workspace" | "workspaceFolder";

export interface ShortcutConfigValues {
  workspaceFolderValue?: unknown;
  workspaceValue?: unknown;
  globalValue?: unknown;
}

export function resolveShortcutConfigTarget(
  values: ShortcutConfigValues | undefined,
): ShortcutConfigTarget {
  if (values?.workspaceFolderValue !== undefined) {
    return "workspaceFolder";
  }
  if (values?.workspaceValue !== undefined) {
    return "workspace";
  }
  return "global";
}

export interface MarkdownRendererLike {
  renderer: {
    render: (...args: any[]) => string;
  };
}

export function appendPreviewSettingsMarker(
  markdown: MarkdownRendererLike,
  getSettings: (document: unknown) => {
    defaultExpanded: boolean;
    toggleShortcut: string;
  },
): void {
  const originalRender = markdown.renderer.render.bind(markdown.renderer);
  markdown.renderer.render = (
    tokens: unknown[],
    options: unknown,
    environment: { currentDocument?: unknown },
  ): string => {
    const html = originalRender(tokens, options, environment);
    const settings = getSettings(environment?.currentDocument);
    const shortcut = settings.toggleShortcut
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return `${html}<span id="__md-outline-settings" hidden data-default-expanded="${settings.defaultExpanded}" data-toggle-shortcut="${shortcut}"></span>`;
  };
}

export function normalizeShortcutKey(key: string): string {
  if (key === "Esc") {
    return "Escape";
  }
  if (key === " ") {
    return "Space";
  }
  return key.length === 1 ? key.toUpperCase() : key;
}

export function formatRecordedShortcut(
  key: string,
  modifiers: ShortcutModifiers,
): string | undefined {
  const normalizedKey = normalizeShortcutKey(key);
  if (["Control", "Alt", "Shift", "Meta", "Unidentified", "Dead", "Process"].includes(normalizedKey)) {
    return undefined;
  }

  const parts = [];
  if (modifiers.ctrlKey) {
    parts.push("Ctrl");
  }
  if (modifiers.altKey) {
    parts.push("Alt");
  }
  if (modifiers.shiftKey) {
    parts.push("Shift");
  }
  if (modifiers.metaKey) {
    parts.push("Meta");
  }
  parts.push(normalizedKey);
  return parts.join("+");
}

export function parseToggleShortcut(value: string): ParsedShortcut {
  const parts = value
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const key = normalizeShortcutKey(parts.pop() || DEFAULT_TOGGLE_SHORTCUT);

  return {
    key,
    ctrlKey: parts.includes("Ctrl"),
    altKey: parts.includes("Alt"),
    shiftKey: parts.includes("Shift"),
    metaKey: parts.includes("Meta"),
  };
}

export function matchesToggleShortcut(
  event: ShortcutModifiers & { key: string },
  shortcut: ParsedShortcut,
): boolean {
  return (
    normalizeShortcutKey(event.key) === shortcut.key &&
    event.ctrlKey === shortcut.ctrlKey &&
    event.altKey === shortcut.altKey &&
    event.shiftKey === shortcut.shiftKey &&
    event.metaKey === shortcut.metaKey
  );
}

export function shouldStartCollapsed(defaultExpanded: boolean): boolean {
  return !defaultExpanded;
}
