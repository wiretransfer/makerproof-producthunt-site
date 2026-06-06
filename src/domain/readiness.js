function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function ratio(value, target) {
  return clamp((Number(value ?? 0) / Math.max(Number(target ?? 1), 1)) * 100);
}

function average(values) {
  const safe = values.filter((value) => Number.isFinite(value));
  if (!safe.length) {
    return 0;
  }
  return safe.reduce((sum, value) => sum + value, 0) / safe.length;
}

export function gradeForScore(score) {
  if (score >= 88) return "A";
  if (score >= 76) return "B";
  if (score >= 62) return "C";
  if (score >= 48) return "D";
  return "F";
}

function booleanScore(record) {
  const values = Object.values(record ?? {});
  if (!values.length) {
    return 0;
  }
  return (values.filter(Boolean).length / values.length) * 100;
}

function positioning(product) {
  return average([
    product.name ? 100 : 0,
    product.tagline && product.tagline.length <= 72 ? 100 : product.tagline ? 68 : 0,
    product.target_user ? 100 : 0,
    product.pain ? 100 : 0,
    product.promise ? 100 : 0
  ]);
}

function proof(product) {
  const proofScore = average((product.proof ?? []).map((item) => item.strength * 20));
  const positiveSignals = (product.signals ?? []).filter((signal) => signal.status === "closed" && signal.severity <= 2);
  return clamp(average([proofScore, ratio(positiveSignals.length, 2), ratio(product.metrics.beta_users, 80)]));
}

function audience(product) {
  return average([
    ratio(product.metrics.waitlist, 800),
    ratio(product.channels.length, 4),
    ratio(product.metrics.weekly_active_users, 250)
  ]);
}

function traction(product) {
  return average([
    ratio(product.metrics.beta_users, 120),
    ratio(product.metrics.retention_rate, 0.35),
    ratio(product.metrics.revenue, 2500)
  ]);
}

function operations(product) {
  const openCritical = (product.signals ?? []).filter((signal) => signal.status !== "closed" && signal.severity >= 5);
  return clamp(
    average([
      product.launch_date ? 100 : 0,
      product.cta ? 100 : 0,
      product.pricing ? 85 : 40,
      ratio(product.channels.length, 4)
    ]) - openCritical.length * 18
  );
}

export function calculateReadiness(product) {
  const dimensions = {
    positioning: Math.round(positioning(product)),
    proof: Math.round(proof(product)),
    assets: Math.round(booleanScore(product.assets)),
    audience: Math.round(audience(product)),
    traction: Math.round(traction(product)),
    operations: Math.round(operations(product))
  };
  const score = Math.round(
    dimensions.positioning * 0.2 +
      dimensions.proof * 0.18 +
      dimensions.assets * 0.16 +
      dimensions.audience * 0.16 +
      dimensions.traction * 0.14 +
      dimensions.operations * 0.16
  );

  const blockers = [];
  if (dimensions.positioning < 70) blockers.push("Sharpen product positioning before launch.");
  if (dimensions.assets < 70) blockers.push("Finish missing visual launch assets.");
  if (dimensions.proof < 60) blockers.push("Add stronger customer proof.");
  if ((product.signals ?? []).some((signal) => signal.status !== "closed" && signal.severity >= 5)) {
    blockers.push("Close critical open launch risks.");
  }

  const gate = score >= 78 && blockers.length === 0 ? "ready" : score >= 62 ? "watch" : "not-ready";
  return {
    score,
    grade: gradeForScore(score),
    gate,
    dimensions,
    blockers,
    top_risks: [...(product.signals ?? [])]
      .filter((signal) => signal.status !== "closed")
      .sort((a, b) => b.severity - a.severity)
      .slice(0, 3)
  };
}
