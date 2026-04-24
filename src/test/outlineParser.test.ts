import * as assert from "assert";
import { parseMarkdownHeadings } from "../outlineParser";

function run(): void {
  const markdown = [
    "# H1",
    "text",
    "## H2-A",
    "### H3-A",
    "## H2-B",
    "not heading",
    "#### H4"
  ].join("\n");

  const headings = parseMarkdownHeadings(markdown);
  assert.strictEqual(headings.length, 5);

  assert.deepStrictEqual(headings[0], {
    level: 1,
    title: "H1",
    line: 0
  });

  assert.deepStrictEqual(headings[1], {
    level: 2,
    title: "H2-A",
    line: 2
  });

  assert.deepStrictEqual(headings[4], {
    level: 4,
    title: "H4",
    line: 6
  });
}

run();
console.log("outlineParser.test passed");
