import { DEFAULTS, buildMessages, endpoint, parseCompletion, renderMarkdown } from "./lib/core.js";
import { extractPage } from "./lib/extract.js";

const $ = (s) => document.querySelector(s);
let lastMarkdown = "";

function show(html, cls = "") {
  $("#out").innerHTML = cls ? `<p class="${cls}">${html}</p>` : html;
}

async function summarize() {
  const settings = { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
  if (!settings.apiKey) {
    show('Add your API key in <a href="options.html" target="_blank">Settings</a> first.', "error");
    return;
  }
  $("#go").disabled = true;
  show("Reading page…", "muted");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result: page }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: extractPage });
    if (!page?.text || page.text.length < 200) throw new Error("Not enough readable text on this page.");
    show(page.usedSelection ? "Summarizing your selection…" : "Summarizing…", "muted");
    const res = await fetch(endpoint(settings.baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${settings.apiKey}` },
      body: JSON.stringify({
        model: settings.model,
        temperature: 0.3,
        messages: buildMessages(page, $("#mode").value, settings.language, settings.maxChars),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok && !data?.error) throw new Error(`API request failed (${res.status})`);
    lastMarkdown = parseCompletion(data);
    show(renderMarkdown(lastMarkdown));
    $("#copy").hidden = false;
  } catch (e) {
    const div = document.createElement("p");
    div.textContent = e.message;
    show(div.innerHTML, "error");
  } finally {
    $("#go").disabled = false;
  }
}

$("#go").addEventListener("click", summarize);
$("#copy").addEventListener("click", () => navigator.clipboard.writeText(lastMarkdown));
chrome.storage.local.get("mode").then(({ mode }) => mode && ($("#mode").value = mode));
$("#mode").addEventListener("change", (e) => chrome.storage.local.set({ mode: e.target.value }));
