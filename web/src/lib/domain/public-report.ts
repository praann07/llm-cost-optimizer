import { z } from "zod";
import type {
  CostEngineLineResult,
  CostEngineResult,
} from "@/lib/domain/cost-engine";
import {
  qualityRequirements,
  taskTypes,
} from "@/lib/domain/workload";

const moneySchema = z.number().finite().nonnegative();

const leverSavingsSchema = z.strictObject({
  downgrade: moneySchema,
  caching: moneySchema,
  batch: moneySchema,
  routing: moneySchema,
  total: moneySchema,
});

const httpsUrlSchema = z.url().refine((value) => value.startsWith("https://"));

const modelSchema = z.strictObject({
  providerId: z.string().min(1).max(100),
  modelId: z.string().min(1).max(150),
  displayName: z.string().min(1).max(200),
  qualityTier: z.enum(["frontier", "mid", "small"]),
  evidenceUrl: httpsUrlSchema,
  priceSourceUrl: httpsUrlSchema,
  priceCheckedAt: z.iso.date(),
});

const stageSchema = z.strictObject({
  baseline: moneySchema,
  afterDowngrade: moneySchema,
  afterCaching: moneySchema,
  afterBatch: moneySchema,
  afterRouting: moneySchema,
});

const publicLineSchema = z.strictObject({
  taskType: z.enum(taskTypes),
  qualityRequirement: z.enum(qualityRequirements),
  baselineModel: modelSchema,
  selectedModel: modelSchema,
  topOptions: z
    .array(
      modelSchema.extend({
        monthlyCost: moneySchema,
      }),
    )
    .min(1)
    .max(3),
  stages: stageSchema,
  savings: leverSavingsSchema,
});

export const publicReportSchema = z.strictObject({
  schemaVersion: z.literal(1),
  createdAt: z.iso.datetime(),
  catalogVersion: z.number().int().positive(),
  catalogCheckedAt: z.iso.date(),
  totals: z.strictObject({
    baselineMonthlyCost: moneySchema,
    optimizedMonthlyCost: moneySchema,
    totalModeledSavings: moneySchema,
    annualizedModeledSavings: moneySchema,
    savingsByLever: leverSavingsSchema,
    committedCapacityMonthlyCost: moneySchema,
    committedCapacitySavings: moneySchema,
  }),
  assumptions: z.strictObject({
    leverOrder: z.array(z.string().min(1).max(100)).min(1).max(10),
    routingShareBasis: z.string().min(1).max(500),
    meterlineCommittedCapacityDiscount: z.number().min(0).max(1),
  }),
  lines: z.array(publicLineSchema).min(1).max(10),
});

export const publicReportIdSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/);

export const reportShareResponseSchema = z.strictObject({
  id: publicReportIdSchema,
  href: z.string().regex(/^\/r\/[0-9a-f]{64}$/),
});

export type PublicReport = z.infer<typeof publicReportSchema>;

type PublicModel = PublicReport["lines"][number]["baselineModel"];

function projectModel(
  model: CostEngineLineResult["baselineModel"],
): PublicModel {
  return {
    providerId: model.providerId,
    modelId: model.modelId,
    displayName: model.displayName,
    qualityTier: model.qualityTier,
    evidenceUrl: model.evidenceUrl,
    priceSourceUrl: model.priceSourceUrl,
    priceCheckedAt: model.priceCheckedAt,
  };
}

export function createPublicReport(
  result: CostEngineResult,
  createdAt: string,
): PublicReport {
  return publicReportSchema.parse({
    schemaVersion: 1,
    createdAt,
    catalogVersion: result.catalogVersion,
    catalogCheckedAt: result.catalogCheckedAt,
    totals: result.totals,
    assumptions: {
      leverOrder: result.assumptions.leverOrder,
      routingShareBasis: result.assumptions.routingShareBasis,
      meterlineCommittedCapacityDiscount:
        result.assumptions.meterlineCommittedCapacityDiscount,
    },
    lines: result.lines.map((line) => ({
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      baselineModel: projectModel(line.baselineModel),
      selectedModel: projectModel(line.selectedModel),
      topOptions: line.topOptions.map((option) => ({
        ...projectModel(option),
        monthlyCost: option.monthlyCost,
      })),
      stages: line.stages,
      savings: line.savings,
    })),
  });
}
