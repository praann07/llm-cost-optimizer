import { z } from "zod";

export const taskTypes = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multi_step",
] as const;

export const qualityRequirements = [
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
] as const;

export const workloadLineSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    providerId: z.string().trim().min(1).max(100),
    modelId: z.string().trim().min(1).max(150),
    requestsPerMonth: z.int().nonnegative(),
    inputTokensPerRequest: z.int().nonnegative(),
    outputTokensPerRequest: z.int().nonnegative(),
    taskType: z.enum(taskTypes),
    qualityRequirement: z.enum(qualityRequirements),
    repeatedPrefixShare: z.number().min(0).max(1),
    batchEligibleShare: z.number().min(0).max(1),
  })
  .strict();

export const workloadSchema = z
  .object({
    lines: z.array(workloadLineSchema).min(1).max(10),
  })
  .strict();

export type TaskType = (typeof taskTypes)[number];
export type QualityRequirement = (typeof qualityRequirements)[number];
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;
