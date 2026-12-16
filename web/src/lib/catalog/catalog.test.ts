import { describe, expect, it } from "vitest";
import { modelCatalog } from "@/lib/catalog/catalog";

const officialPriceHosts: Record<string, string> = {
  openai: "developers.openai.com",
  anthropic: "platform.claude.com",
  google: "ai.google.dev",
  mistral: "docs.mistral.ai",
  deepseek: "api-docs.deepseek.com",
  fireworks: "docs.fireworks.ai",
};

describe("modelCatalog", () => {
  it("contains the required provider set", () => {
    expect(modelCatalog.providers.map((provider) => provider.id).sort()).toEqual(
      Object.keys(officialPriceHosts).sort(),
    );
  });

  it("records an official dated source for every price row", () => {
    for (const provider of modelCatalog.providers) {
      for (const model of provider.models) {
        for (const price of model.priceTiers) {
          expect(new URL(price.sourceUrl).protocol).toBe("https:");
          expect(new URL(price.sourceUrl).hostname).toBe(
            officialPriceHosts[provider.id],
          );
          expect(price.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }
      }
    }
  });

  it("provides all three model tiers except where the official catalog has a gap", () => {
    const expectedTiers = ["frontier", "mid", "small"];

    for (const provider of modelCatalog.providers) {
      const tiers = new Set(
        provider.models.map((model) => model.qualityTier).filter(Boolean),
      );

      if (provider.id === "deepseek") {
        expect(provider.models).toHaveLength(2);
        expect([...tiers].sort()).toEqual(["frontier", "mid"]);
      } else {
        expect([...tiers].sort()).toEqual(expectedTiers);
      }
    }
  });

  it("does not claim Fireworks batch savings while new jobs are paused", () => {
    const fireworks = modelCatalog.providers.find(
      (provider) => provider.id === "fireworks",
    );

    expect(
      fireworks?.models.every(
        (model) =>
          model.batch.status === "paused" &&
          model.batch.discountMultiplier === null,
      ),
    ).toBe(true);
  });

  it("does not infer Mistral cache prices where the official table has none", () => {
    const mistral = modelCatalog.providers.find(
      (provider) => provider.id === "mistral",
    );

    expect(
      mistral?.models
        .filter((model) => model.id !== "mistral-large-4-0")
        .every((model) =>
          model.priceTiers.every(
            (price) => price.cachedInputUsdPerMillion === null,
          ),
        ),
    ).toBe(true);
  });
});
