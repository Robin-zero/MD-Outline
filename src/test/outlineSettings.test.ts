import * as assert from "assert";
import {
  DEFAULT_TOGGLE_SHORTCUT,
  appendPreviewSettingsMarker,
  formatRecordedShortcut,
  matchesToggleShortcut,
  parseToggleShortcut,
  resolveShortcutConfigTarget,
  shouldStartCollapsed,
} from "../outlineSettings";

function run(): void {
  assert.strictEqual(DEFAULT_TOGGLE_SHORTCUT, "Escape");
  assert.strictEqual(
    formatRecordedShortcut("k", {
      ctrlKey: true,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    }),
    "Ctrl+Shift+K",
  );
  assert.strictEqual(
    formatRecordedShortcut("Shift", {
      ctrlKey: false,
      altKey: false,
      shiftKey: true,
      metaKey: false,
    }),
    undefined,
  );
  assert.deepStrictEqual(parseToggleShortcut("Ctrl+Shift+K"), {
    key: "K",
    ctrlKey: true,
    altKey: false,
    shiftKey: true,
    metaKey: false,
  });
  assert.strictEqual(
    matchesToggleShortcut(
      {
        key: "k",
        ctrlKey: true,
        altKey: false,
        shiftKey: true,
        metaKey: false,
      },
      parseToggleShortcut("Ctrl+Shift+K"),
    ),
    true,
  );
  assert.strictEqual(
    matchesToggleShortcut(
      {
        key: "k",
        ctrlKey: false,
        altKey: false,
        shiftKey: true,
        metaKey: false,
      },
      parseToggleShortcut("Ctrl+Shift+K"),
    ),
    false,
  );
  assert.strictEqual(shouldStartCollapsed(true), false);
  assert.strictEqual(shouldStartCollapsed(false), true);
  assert.strictEqual(
    resolveShortcutConfigTarget({ globalValue: "Escape", workspaceValue: "Ctrl+X" }),
    "workspace",
  );
  assert.strictEqual(
    resolveShortcutConfigTarget({ globalValue: "Escape", workspaceFolderValue: "Ctrl+X" }),
    "workspaceFolder",
  );
  assert.strictEqual(resolveShortcutConfigTarget(undefined), "global");

  let renderedDocument: string | undefined;
  let settings = { defaultExpanded: false, toggleShortcut: "Ctrl+Shift+K\"&" };
  const markdown = {
    renderer: {
      render: (_tokens: unknown[], _options: unknown, _environment: unknown) =>
        "<h1>Heading</h1>",
    },
  };
  appendPreviewSettingsMarker(markdown, (document) => {
    renderedDocument = document as string | undefined;
    return settings;
  });
  assert.strictEqual(
    markdown.renderer.render([], {}, { currentDocument: "file:///notes.md" }),
    '<h1>Heading</h1><span id="__md-outline-settings" hidden data-default-expanded="false" data-toggle-shortcut="Ctrl+Shift+K&quot;&amp;"></span>',
  );
  assert.strictEqual(renderedDocument, "file:///notes.md");

  settings = { defaultExpanded: true, toggleShortcut: "Alt+M" };
  assert.match(
    markdown.renderer.render([], {}, { currentDocument: "file:///notes.md" }),
    /data-default-expanded="true" data-toggle-shortcut="Alt\+M"/,
  );
}

run();
console.log("outlineSettings.test passed");
