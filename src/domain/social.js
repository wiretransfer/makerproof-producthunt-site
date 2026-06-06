export function buildSocialPosts(product, launchKit = product.launch_kit) {
  const tagline = launchKit?.primary_tagline ?? product.tagline;
  const hook = launchKit?.launch_post ?? `${product.name} is launching: ${tagline}`;
  return [
    {
      channel: "Twitter/X",
      content: `Launching ${product.name}: ${tagline}\n\nBuilt for ${product.target_user} who need ${product.promise}\n\n${product.cta}`
    },
    {
      channel: "LinkedIn",
      content: `${hook}\n\nThe problem: ${product.pain}\n\nThe promise: ${product.promise}`
    },
    {
      channel: "Founder Community",
      content: `I built ${product.name} because ${product.pain}\n\nWould value feedback from other makers preparing launches.`
    },
    {
      channel: "Email",
      content: `Subject: ${product.name} is almost live\n\n${tagline}\n\n${product.promise}\n\n${product.cta}`
    }
  ];
}
