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
let language = "zh-cn";
appendPreviewSettingsMarker(markdown, () => ({ defaultExpanded, language }));

const preview = { resourceProvider: {} };
assert.strictEqual(markdown.renderer.render([], {}), html);
assert.strictEqual(markdown.renderer.render([], {}, {}), html);
assert.strictEqual(
  markdown.renderer.render([], {}, preview),
  '<span id="__md-outline-settings" hidden data-default-expanded="false" data-ui-language="zh"></span>\n' + html,
);

defaultExpanded = true;
for (const languageCode of ["zh-tw", "zh-hans", "ZH"]) {
  language = languageCode;
  assert.match(markdown.renderer.render([], {}, preview), /data-ui-language="zh"/);
}
for (const languageCode of ["en", "en-us", "ja", ""]) {
  language = languageCode;
  assert.match(
    markdown.renderer.render([], {}, preview),
    /data-default-expanded="true" data-ui-language="en"/,
  );
}
console.log("outlineSettings.test passed");
