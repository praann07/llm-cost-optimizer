import { z } from "zod";
import catalogData from "./catalog.json";

const priceTierSchema = z
  .object({
    label: z.string().min(1),
    minInputTokens: z.number().int().nonnegative(),
    maxInputTokens: z.number().int().positive().nullable(),
    inputUsdPerMillion: z.number().nonnegative(),
    cachedInputUsdPerMillion: z.number().nonnegative().nullable(),
    outputUsdPerMillion: z.number().nonnegative(),
    sourceUrl: z.url(),
    checkedAt: z.iso.date(),
  })
  .strict()
  .superRefine((tier, context) => {
    if (
      tier.maxInputTokens !== null &&
      tier.maxInputTokens < tier.minInputTokens
    ) {
      context.addIssue({
        code: "custom",
        message: "Price tier maximum must not be lower than its minimum.",
        path: ["maxInputTokens"],
      });
    }
  });

const cacheSchema = z
  .object({
    mode: z.enum([
      "automatic",
      "explicit",
      "automatic-and-explicit",
      "unsupported",
    ]),
    minimumPrefixTokens: z.number().int().positive().nullable(),
    sourceUrl: z.url(),
    checkedAt: z.iso.date(),
    writeMultipliers: z
      .array(
        z
          .object({
            ttl: z.string().min(1),
            multiplier: z.number().positive(),
          })
          .strict(),
      )
      .max(4),
    note: z.string().min(1),
  })
  .strict();

const batchSchema = z
  .object({
    status: z.enum(["supported", "paused", "not-documented"]),
    discountMultiplier: z.number().positive().nullable(),
    completionWindowHours: z.number().positive().nullable(),
    cacheInteraction: z.enum([
      "documented",
      "not-assumed",
      "not-applicable",
    ]),
    sourceUrl: z.url(),
    checkedAt: z.iso.date(),
    note: z.string().min(1),
  })
  .strict()
  .superRefine((batch, context) => {
    if (
      batch.status === "supported" &&
      batch.discountMultiplier === null
    ) {
      context.addIssue({
        code: "custom",
        message: "A supported batch rule requires a verified price multiplier.",
        path: ["discountMultiplier"],
      });
    }
    if (
      batch.status !== "supported" &&
      batch.discountMultiplier !== null
    ) {
      context.addIssue({
        code: "custom",
        message: "Unavailable batch processing cannot carry a discount.",
        path: ["discountMultiplier"],
      });
    }
  });

const modelSchema = z
  .object({
    id: z.string().min(1),
    displayName: z.string().min(1),
    qualityTier: z.enum(["frontier", "mid", "small"]).nullable(),
    qualityEvidenceUrl: z.url(),
    qualityNote: z.string().min(1),
    priceTiers: z.array(priceTierSchema).min(1),
    cache: cacheSchema,
    batch: batchSchema,
  })
  .strict()
  .superRefine((model, context) => {
    const tiers = [...model.priceTiers].sort(
      (left, right) => left.minInputTokens - right.minInputTokens,
    );

    if (tiers[0].minInputTokens !== 0 || tiers.at(-1)?.maxInputTokens !== null) {
      context.addIssue({
        code: "custom",
        message: "Price tiers must cover token counts from zero through open-ended.",
        path: ["priceTiers"],
      });
    }

    for (let index = 1; index < tiers.length; index += 1) {
      const previous = tiers[index - 1];
      const current = tiers[index];
      if (
        previous.maxInputTokens === null ||
        previous.maxInputTokens + 1 !== current.minInputTokens
      ) {
        context.addIssue({
          code: "custom",
          message: "Price tiers must be contiguous and non-overlapping.",
          path: ["priceTiers", index],
        });
      }
    }
  });

const providerSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    models: z.array(modelSchema).min(1),
  })
  .strict();

export const modelCatalogSchema = z
  .object({
    schemaVersion: z.number().int().positive(),
    checkedAt: z.iso.date(),
    providers: z.array(providerSchema).min(1),
  })
  .strict()
  .superRefine((catalog, context) => {
    const providerIds = catalog.providers.map((provider) => provider.id);
    if (new Set(providerIds).size !== providerIds.length) {
      context.addIssue({
        code: "custom",
        message: "Provider IDs must be unique.",
        path: ["providers"],
      });
    }

    for (const provider of catalog.providers) {
      const modelIds = provider.models.map((model) => model.id);
      if (new Set(modelIds).size !== modelIds.length) {
        context.addIssue({
          code: "custom",
          message: `Model IDs must be unique for provider ${provider.id}.`,
          path: ["providers"],
        });
      }
    }
  });

export const modelCatalog = modelCatalogSchema.parse(catalogData);

export type ModelCatalog = typeof modelCatalog;
export type CatalogProvider = ModelCatalog["providers"][number];
export type CatalogModel = CatalogProvider["models"][number];
export type CatalogPriceTier = CatalogModel["priceTiers"][number];
