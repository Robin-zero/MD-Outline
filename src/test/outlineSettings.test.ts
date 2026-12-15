import * as assert from "assert";
import {
  DEFAULT_TOGGLE_SHORTCUT,
  appendPreviewSettingsMarker,
  formatRecordedShortcut,
  matchesToggleShortcut,
  parseToggleShortcut,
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
  assert.strictEqual(shouldStartCollapsed(null, true), false);
  assert.strictEqual(shouldStartCollapsed(null, false), true);
  assert.strictEqual(shouldStartCollapsed("1", true), true);
  assert.strictEqual(shouldStartCollapsed("0", false), false);

  let renderedDocument: string | undefined;
  const markdown = {
    renderer: {
      render: (_tokens: unknown[], _options: unknown, _environment: unknown) =>
        "<h1>Heading</h1>",
    },
  };
  appendPreviewSettingsMarker(markdown, (document) => {
    renderedDocument = document as string | undefined;
    return { defaultExpanded: false, toggleShortcut: "Ctrl+Shift+K\"&" };
  });
  assert.strictEqual(
    markdown.renderer.render([], {}, { currentDocument: "file:///notes.md" }),
    '<h1>Heading</h1><span id="__md-outline-settings" hidden data-default-expanded="false" data-toggle-shortcut="Ctrl+Shift+K&quot;&amp;"></span>',
  );
  assert.strictEqual(renderedDocument, "file:///notes.md");
}

run();
console.log("outlineSettings.test passed");
