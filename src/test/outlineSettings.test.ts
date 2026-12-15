import * as assert from "assert";
import { appendPreviewSettingsMarker, MarkdownRendererLike } from "../outlineSettings";

const html = "<h1>Heading</h1>";
const markdown: MarkdownRendererLike = {
  renderer: {
    render() {
      assert.strictEqual(this, markdown.renderer);
      return html;
    },
  },
};
let defaultExpanded = false;
appendPreviewSettingsMarker(markdown, () => defaultExpanded);

const preview = { resourceProvider: {} };
assert.strictEqual(markdown.renderer.render([], {}), html);
assert.strictEqual(markdown.renderer.render([], {}, {}), html);
assert.strictEqual(
  markdown.renderer.render([], {}, preview),
  '<span id="__md-outline-settings" hidden data-default-expanded="false"></span>\n' + html,
);

defaultExpanded = true;
assert.match(markdown.renderer.render([], {}, preview), /data-default-expanded="true"/);
console.log("outlineSettings.test passed");
