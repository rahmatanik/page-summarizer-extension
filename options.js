import { DEFAULTS, originPattern } from "./lib/core.js";

const form = document.getElementById("f");
const keys = Object.keys(DEFAULTS);

chrome.storage.local.get(keys).then((saved) => {
  for (const k of keys) form.elements[k].value = saved[k] ?? DEFAULTS[k];
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const values = Object.fromEntries(keys.map((k) => [k, form.elements[k].value.trim()]));
  values.maxChars = Number(values.maxChars) || DEFAULTS.maxChars;
  const status = document.getElementById("status");
  try {
    // Ask for access to the API host only (not every site).
    const granted = await chrome.permissions.request({ origins: [originPattern(values.baseUrl)] });
    if (!granted) throw new Error("Permission to reach the API host was not granted.");
    await chrome.storage.local.set(values);
    status.textContent = "Saved ✓";
  } catch (err) {
    status.textContent = err.message;
  }
});
