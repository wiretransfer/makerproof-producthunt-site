function fit(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * ratio));
  canvas.height = Math.max(1, Math.floor(rect.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function tone(gate) {
  if (gate === "ready") return "#2f7d5f";
  if (gate === "watch") return "#b76b25";
  return "#c2413f";
}

function card(ctx, x, y, width, height, label, value, color) {
  ctx.fillStyle = "#fffdf8";
  ctx.strokeStyle = "rgba(31, 41, 51, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#667780";
  ctx.font = "700 12px Inter, system-ui, sans-serif";
  ctx.fillText(label, x + 16, y + 28);
  ctx.fillStyle = color;
  ctx.font = "900 34px Inter, system-ui, sans-serif";
  ctx.fillText(value, x + 16, y + 70);
}

export function drawLaunchBoard(canvas, product) {
  const { ctx, width, height } = fit(canvas);
  const readiness = product?.readiness ?? { score: 0, gate: "not-ready", dimensions: {} };
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f7f2e8";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(31, 41, 51, 0.08)";
  for (let x = 28; x < width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, height - 24);
    ctx.stroke();
  }
  for (let y = 32; y < height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(width - 24, y);
    ctx.stroke();
  }

  const color = tone(readiness.gate);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(width - 110, 102, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#1f2933";
  ctx.font = "900 28px Inter, system-ui, sans-serif";
  ctx.fillText(product?.name ?? "Launch", 34, 54);
  ctx.font = "600 15px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#667780";
  ctx.fillText(product?.target_user ?? "target user", 34, 82);

  card(ctx, 34, 120, 158, 104, "Readiness", String(readiness.score), color);
  card(ctx, 210, 120, 158, 104, "Waitlist", String(product?.metrics?.waitlist ?? 0), "#1f6f73");
  card(ctx, 386, 120, 158, 104, "Beta users", String(product?.metrics?.beta_users ?? 0), "#5b67a5");

  const dimensions = Object.entries(readiness.dimensions ?? {});
  dimensions.forEach(([label, value], index) => {
    const x = 34 + (index % 3) * 176;
    const y = 260 + Math.floor(index / 3) * 62;
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(x, y, 158, 42);
    ctx.fillStyle = "#667780";
    ctx.font = "700 11px Inter, system-ui, sans-serif";
    ctx.fillText(label.toUpperCase(), x + 10, y + 17);
    ctx.fillStyle = value >= 70 ? "#2f7d5f" : value >= 50 ? "#b76b25" : "#c2413f";
    ctx.font = "900 18px Inter, system-ui, sans-serif";
    ctx.fillText(String(value), x + 118, y + 27);
  });
}
