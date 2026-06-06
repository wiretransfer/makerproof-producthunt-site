const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(value, fallback = new Date("2026-06-05T00:00:00Z")) {
  const date = value ? new Date(`${value}T00:00:00Z`) : fallback;
  return Number.isNaN(date.valueOf()) ? fallback : date;
}

function addDays(date, days) {
  return new Date(date.valueOf() + days * DAY_MS);
}

function iso(date) {
  return date.toISOString().slice(0, 10);
}

export function buildLaunchSchedule(product) {
  const launchDate = parseDate(product.launch_date);
  return [
    { key: "story", label: "Lock story, tagline, and target user", due: addDays(launchDate, -21), owner: "maker" },
    { key: "assets", label: "Finish screenshots, demo, and proof points", due: addDays(launchDate, -14), owner: "design" },
    { key: "warmup", label: "Warm launch channels and early supporters", due: addDays(launchDate, -10), owner: "growth" },
    { key: "final-copy", label: "Finalize launch copy and founder comment", due: addDays(launchDate, -4), owner: "maker" },
    { key: "launch-day", label: "Launch, reply, collect feedback, and update proof", due: launchDate, owner: "team" }
  ].map((item) => ({
    ...item,
    due: iso(item.due)
  }));
}
