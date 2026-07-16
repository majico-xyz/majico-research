/**
 * Multi-source research query builder for asset generation skills.
 * Reddit via SearXNG site: dork; GitHub/npm/HN via market scan queries.
 */

export type AssetResearchContext = {
  productName?: string | null;
  oneLiner?: string | null;
  audience?: string | null;
  nicheKeywords?: string[] | null;
  primaryKeyword?: string | null;
  assetKind?: string | null;
  /** Brand story / positioning excerpt to steer research queries. */
  brandPositioning?: string | null;
};

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "your",
  "our",
]);

function corePhrase(ctx: AssetResearchContext): string {
  const kw = (ctx.nicheKeywords ?? [])
    .filter(Boolean)
    .slice(0, 4)
    .join(" ")
    .trim();
  const parts = [
    ctx.primaryKeyword?.trim(),
    ctx.brandPositioning?.trim(),
    ctx.oneLiner?.trim(),
    kw,
    ctx.productName?.trim(),
  ].filter(Boolean);
  const joined = parts.join(" ").replace(/\s+/g, " ").trim();
  if (joined.length >= 4) return joined.slice(0, 120);
  return (ctx.audience?.trim() ?? "saas branding").slice(0, 80);
}

function tokenHead(text: string, max = 5): string {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+]+/i)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    .slice(0, max)
    .join(" ");
}

/**
 * SearXNG / web queries including Reddit pain-point mining.
 */
export function buildWebResearchQueries(ctx: AssetResearchContext): string[] {
  const core = corePhrase(ctx);
  const head = tokenHead(core);
  const audience = ctx.audience?.trim();
  const asset = ctx.assetKind?.trim();

  const queries: string[] = [
    core,
    `${head} market positioning`,
    `${head} competitors alternatives`,
  ];

  if (audience) {
    queries.push(`${head} for ${audience}`);
    queries.push(`${head} ${audience} pain points`);
  }

  queries.push(`${head} site:reddit.com`);
  queries.push(`${head} frustrated site:reddit.com`);
  queries.push(`${head} "looking for" site:reddit.com`);
  queries.push(`${head} site:news.ycombinator.com`);

  if (asset === "landing-page" || asset === "gtm") {
    queries.push(`${head} landing page examples`);
    queries.push(`${head} conversion agency`);
  }
  if (asset === "investor-pack") {
    queries.push(`${head} pitch deck examples`);
    queries.push(`${head} startup funding narrative`);
    queries.push(`${head} TAM market size`);
    queries.push(`${head} investor objections site:reddit.com`);
    queries.push(`${head} seed round deck structure`);
    queries.push(`${head} funded open source design system deck`);
  }
  if (asset === "blog-article") {
    queries.push(`how ${head}`);
    queries.push(`${head} best practices`);
  }
  if (asset === "logo" || asset === "guidelines") {
    queries.push(`${head} brand identity examples`);
  }

  return queries.filter((q, i, arr) => q.length > 4 && arr.indexOf(q) === i);
}

/**
 * GitHub repository search queries (same shape as market density scan).
 */
export function buildGitHubResearchQueries(
  ctx: AssetResearchContext
): string[] {
  const core = corePhrase(ctx);
  const head = tokenHead(core, 4);
  if (!head) return [];
  const out = [head, `${head} in:name`, `${head} in:description`];
  return out.filter((q, i, arr) => q.length >= 4 && arr.indexOf(q) === i);
}
