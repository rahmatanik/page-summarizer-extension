// Injected into the page with chrome.scripting.executeScript — must be self-contained.
export function extractPage() {
  const pick = () => {
    const candidates = [document.querySelector("article"), document.querySelector("main"), document.querySelector('[role="main"]')].filter(Boolean);
    if (candidates.length) return candidates.sort((a, b) => b.innerText.length - a.innerText.length)[0];
    // fall back to the element with the most paragraph text
    let best = document.body, bestLen = 0;
    for (const el of document.querySelectorAll("div, section")) {
      const len = [...el.querySelectorAll(":scope > p")].reduce((s, p) => s + p.innerText.length, 0);
      if (len > bestLen) { best = el; bestLen = len; }
    }
    return best;
  };
  const root = pick().cloneNode(true);
  root.querySelectorAll("script, style, noscript, nav, footer, aside, form, iframe, svg, [aria-hidden='true']").forEach((n) => n.remove());
  const selection = String(window.getSelection?.() ?? "").trim();
  return {
    title: document.title,
    url: location.href,
    text: selection.length > 200 ? selection : root.innerText,
    usedSelection: selection.length > 200,
  };
}
