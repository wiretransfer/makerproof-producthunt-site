export function buildSeoPreview(product, launchKit = product.launch_kit) {
  const title = `${product.name} - ${launchKit?.primary_tagline ?? product.tagline}`.slice(0, 70);
  const description = (launchKit?.short_description ?? `${product.promise} Built for ${product.target_user}.`).slice(0, 155);
  return {
    title,
    description,
    slug: product.id,
    share_image_prompt: `A clean product launch card for ${product.name}, showing ${product.promise}`
  };
}
