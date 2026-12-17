// Pure helpers shared by the popup, options page and tests.

export const DEFAULTS = {
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  language: "English",
  maxChars: 24000,
};

export const MODES = {
  tldr: "Write a 2-3 sentence TL;DR.",
  bullets: "Summarize as 5-7 concise bullet points, most important first.",
  takeaways: "List the key takeaways and any concrete numbers, dates or action items as bullet points.",
  eli5: "Explain the main idea simply, as if to a smart 12-year-old, in one short paragraph.",
};

/** Collapse whitespace, drop boilerplate lines and very short fragments. */
export function cleanText(text) {
  const lines = String(text).split(/\n+/).map((l) => l.replace(/\s+/g, " ").trim());
  const junk = /^(share|tweet|subscribe|sign up|log in|cookie|accept all|advertisement|related posts?|read more)\b/i;
  return lines.filter((l) => l.length > 2 && !junk.test(l)).join("\n");
}

/** Keep the beginning and end of very long pages (intros and conclusions carry the most signal). */
export function truncateMiddle(text, maxChars) {
  if (text.length <= maxChars) return text;
  const head = Math.floor(maxChars * 0.7);
  const tail = maxChars - head - 20;
  return text.slice(0, head) + "\n\n[…truncated…]\n\n" + text.slice(-tail);
}

export function buildMessages({ title, url, text }, mode, language, maxChars) {
  const instruction = MODES[mode] ?? MODES.bullets;
  return [
    { role: "system", content: `You summarize web pages accurately. ${instruction} Answer in ${language}. Use Markdown. Do not invent facts that are not in the page.` },
    { role: "user", content: `Title: ${title}\nURL: ${url}\n\n${truncateMiddle(cleanText(text), maxChars)}` },
  ];
}

export function endpoint(baseUrl) {
  const base = baseUrl.replace(/\/+$/, "");
  return base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
}

export function originPattern(baseUrl) {
  const u = new URL(baseUrl);
  return `${u.protocol}//${u.hostname}/*`;
}

export function parseCompletion(json) {
  if (json?.error) throw new Error(json.error.message ?? "API error");
  const content = json?.choices?.[0]?.message?.content;
  if (Array.isArray(content)) return content.map((p) => p.text ?? "").join("");
  if (typeof content !== "string" || !content.trim()) throw new Error("Empty response from model");
  return content.trim();
}

/** Tiny, safe Markdown → HTML (escapes first; supports headings, bullets, bold, italic, code, links). */
export function renderMarkdown(md) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = [];
  let list = null;
  for (const line of md.split("\n")) {
    const bullet = /^\s*(?:[-*•]|\d+\.)\s+(.*)$/.exec(line);
    if (bullet) {
      if (!list) { list = []; }
      list.push(`<li>${inline(bullet[1])}</li>`);
      continue;
    }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) out.push(`<h${h[1].length + 2}>${inline(h[2])}</h${h[1].length + 2}>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`<ul>${list.join("")}</ul>`);
  return out.join("");
}
