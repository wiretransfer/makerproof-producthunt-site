export function slugify(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function createId(prefix, value, now = new Date()) {
  const base = slugify(value) || now.toISOString().replace(/[^0-9]/g, "").slice(0, 14);
  return `${prefix}-${base}`.slice(0, 96);
}
