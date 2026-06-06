import { missingAssets } from "./assets.js";
import { calculateReadiness } from "./readiness.js";

export function recommendNextActions(product) {
  const readiness = calculateReadiness(product);
  const assetActions = missingAssets(product).map((asset) => `Create ${asset.label.toLowerCase()}.`);
  const proofAction = readiness.dimensions.proof < 70 ? ["Add one stronger customer quote or metric."] : [];
  const audienceAction = readiness.dimensions.audience < 70 ? ["Recruit more launch supporters before launch day."] : [];
  const riskActions = readiness.top_risks.map((risk) => `Resolve risk: ${risk.title}.`);
  return [...riskActions, ...assetActions, ...proofAction, ...audienceAction].slice(0, 8);
}
