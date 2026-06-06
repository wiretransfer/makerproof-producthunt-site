const ESCAPES = new Map([
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
  ["'", "&#039;"]
]);

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (match) => ESCAPES.get(match));
}

export function lines(items = []) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}
