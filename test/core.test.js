import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanText, truncateMiddle, buildMessages, endpoint, originPattern, parseCompletion, renderMarkdown } from "../lib/core.js";

test("cleanText removes boilerplate", () => {
  assert.equal(cleanText("Share\n  Hello   world \n\nAccept all cookies\nok\nIt works."), "Hello world\nIt works.");
});

test("truncateMiddle keeps head and tail", () => {
  const t = "A".repeat(500) + "B".repeat(500);
  const out = truncateMiddle(t, 200);
  assert.ok(out.length <= 200 + 30);
  assert.ok(out.startsWith("AAA") && out.endsWith("BBB") && out.includes("truncated"));
});

test("buildMessages respects mode and language", () => {
  const m = buildMessages({ title: "T", url: "https://x.test", text: "Body text here" }, "tldr", "Bangla", 1000);
  assert.match(m[0].content, /TL;DR/);
  assert.match(m[0].content, /Answer in Bangla/);
  assert.match(m[1].content, /^Title: T\nURL: https:\/\/x.test/);
});

test("endpoints and permissions", () => {
  assert.equal(endpoint("https://openrouter.ai/api/v1/"), "https://openrouter.ai/api/v1/chat/completions");
  assert.equal(originPattern("http://localhost:11434/v1"), "http://localhost/*");
});

test("parseCompletion", () => {
  assert.equal(parseCompletion({ choices: [{ message: { content: " Hi " } }] }), "Hi");
  assert.throws(() => parseCompletion({ error: { message: "Invalid key" } }), /Invalid key/);
});

test("renderMarkdown escapes HTML", () => {
  const html = renderMarkdown("## Points\n- **Bold** <script>x</script>\n- [link](https://a.test)\nDone");
  assert.equal(html, '<h4>Points</h4><ul><li><strong>Bold</strong> &lt;script&gt;x&lt;/script&gt;</li><li><a href="https://a.test" target="_blank" rel="noopener">link</a></li></ul><p>Done</p>');
});

test("renderMarkdown escapes quotes in link URLs", () => {
  const html = renderMarkdown('[x](https://a.test/"onmouseover="y)');
  assert.ok(!html.includes('"onmouseover="'));
});
