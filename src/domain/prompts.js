function asText(value, fallback = "") {
  return String(value ?? fallback).trim();
}

export function normalizePrompt(prompt = {}) {
  const title = asText(prompt.title);
  if (!title) {
    throw new Error("Prompt title is required.");
  }
  return {
    id: asText(prompt.id, title.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
    group: asText(prompt.group, "Launch"),
    title,
    description: asText(prompt.description),
    template: asText(prompt.template)
  };
}

export function groupPrompts(prompts = []) {
  const groups = new Map();
  for (const prompt of prompts.map(normalizePrompt)) {
    const group = groups.get(prompt.group) ?? { group: prompt.group, prompts: [] };
    group.prompts.push(prompt);
    groups.set(prompt.group, group);
  }
  return [...groups.values()].sort((a, b) => a.group.localeCompare(b.group));
}
