import { describe, expect, it } from "vitest";
import { workloadSchema } from "@/lib/domain/workload";

const validLine = {
  id: "line-1",
  providerId: "openai",
  modelId: "gpt-6-luna",
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 300,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.4,
  batchEligibleShare: 0.2,
};

describe("workloadSchema", () => {
  it("accepts a complete workload line", () => {
    expect(workloadSchema.safeParse({ lines: [validLine] }).success).toBe(true);
  });

  it("rejects negative request counts", () => {
    const result = workloadSchema.safeParse({
      lines: [{ ...validLine, requestsPerMonth: -1 }],
    });

    expect(result.success).toBe(false);
  });

  it("rejects shares outside the inclusive zero-to-one range", () => {
    const result = workloadSchema.safeParse({
      lines: [{ ...validLine, repeatedPrefixShare: 1.01 }],
    });

    expect(result.success).toBe(false);
  });

  it("rejects empty workloads", () => {
    expect(workloadSchema.safeParse({ lines: [] }).success).toBe(false);
  });
});
