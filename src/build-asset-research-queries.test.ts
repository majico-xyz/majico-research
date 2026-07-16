import { describe, expect, it } from "vitest";
import {
  buildGitHubResearchQueries,
  buildWebResearchQueries,
} from "./build-asset-research-queries.js";

describe("buildWebResearchQueries investor-pack branch", () => {
  it("emits pitch deck and investor objection queries", () => {
    const queries = buildWebResearchQueries({
      productName: "HarnessCo",
      oneLiner: "Brand OS for indie founders",
      audience: "founders",
      nicheKeywords: ["branding", "saas"],
      assetKind: "investor-pack",
    });

    expect(queries.some((q) => /pitch deck examples/i.test(q))).toBe(true);
    expect(queries.some((q) => /TAM market size/i.test(q))).toBe(true);
    expect(
      queries.some((q) => /investor objections site:reddit.com/i.test(q))
    ).toBe(true);
    expect(queries.some((q) => /seed round deck structure/i.test(q))).toBe(
      true
    );
  });

  it("falls back to audience when the core phrase is too short", () => {
    const queries = buildWebResearchQueries({ audience: "founders" });
    expect(queries[0]).toBe("founders");
  });

  it("falls back to the default audience phrase when context is empty", () => {
    expect(buildWebResearchQueries({})[0]).toBe("saas branding");
  });

  it("adds blog-article and logo-specific queries", () => {
    const blog = buildWebResearchQueries({
      productName: "HarnessCo",
      assetKind: "blog-article",
    });
    expect(blog.some((q) => /^how /i.test(q))).toBe(true);

    const logo = buildWebResearchQueries({
      productName: "HarnessCo",
      assetKind: "logo",
    });
    expect(logo.some((q) => /brand identity examples/i.test(q))).toBe(true);
  });
});

describe("buildGitHubResearchQueries", () => {
  it("returns an empty list when the token head is too short", () => {
    expect(
      buildGitHubResearchQueries({ audience: "the and for with" })
    ).toEqual([]);
  });
});
