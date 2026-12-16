import { describe, expect, it } from "vitest";
import { findPriceDateIssues } from "./check-pricing-freshness.mjs";

function catalogWithPriceDate(checkedAt) {
  return {
    providers: [
      {
        id: "provider",
        models: [
          {
            id: "model",
            priceTiers: [{ label: "standard", checkedAt }],
          },
        ],
      },
    ],
  };
}

describe("findPriceDateIssues", () => {
  it("allows prices checked exactly seven days ago", () => {
    expect(
      findPriceDateIssues(
        catalogWithPriceDate("2026-12-09"),
        "2026-12-16",
      ),
    ).toEqual([]);
  });

  it("flags prices older than seven days", () => {
    expect(
      findPriceDateIssues(
        catalogWithPriceDate("2026-12-08"),
        "2026-12-16",
      ),
    ).toMatchObject([
      {
        providerId: "provider",
        modelId: "model",
        reason: "checked 8 days ago",
      },
    ]);
  });

  it("flags future or invalid price check dates", () => {
    const catalog = {
      providers: [
        {
          id: "provider",
          models: [
            {
              id: "future-model",
              priceTiers: [{ label: "standard", checkedAt: "2026-12-17" }],
            },
            {
              id: "invalid-model",
              priceTiers: [{ label: "standard", checkedAt: "not-a-date" }],
            },
            {
              id: "impossible-model",
              priceTiers: [{ label: "standard", checkedAt: "2026-02-31" }],
            },
          ],
        },
      ],
    };

    expect(findPriceDateIssues(catalog, "2026-12-16")).toMatchObject([
      { modelId: "future-model", reason: "check date is in the future" },
      { modelId: "invalid-model", reason: "invalid check date" },
      { modelId: "impossible-model", reason: "invalid check date" },
    ]);
  });
});
