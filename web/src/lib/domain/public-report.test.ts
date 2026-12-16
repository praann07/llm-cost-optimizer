import { describe, expect, it } from "vitest";
import { calculateWorkloadCost } from "@/lib/domain/cost-engine";
import {
  createPublicReport,
  publicReportSchema,
} from "@/lib/domain/public-report";
import type { WorkloadLine } from "@/lib/domain/workload";

const workload: WorkloadLine = {
  id: "private-line-identifier",
  providerId: "openai",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 1_000,
  taskType: "chat",
  qualityRequirement: "must_stay_frontier",
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
};

describe("createPublicReport", () => {
  it("projects only share-safe calculation fields", () => {
    const report = createPublicReport(
      calculateWorkloadCost({ lines: [workload] }),
      "2026-12-16T12:00:00.000Z",
    );
    const serialized = JSON.stringify(report);

    expect(report.schemaVersion).toBe(1);
    expect(report.lines).toHaveLength(1);
    expect(report.lines[0]).not.toHaveProperty("lineId");
    expect(serialized).not.toContain("private-line-identifier");
    expect(serialized).not.toMatch(/email|company|role/i);
    expect(report.totals.baselineMonthlyCost).toBeGreaterThan(0);
    expect(report.lines[0].topOptions).toHaveLength(3);
  });

  it("rejects unexpected public fields and invalid model source metadata", () => {
    const report = createPublicReport(
      calculateWorkloadCost({ lines: [workload] }),
      "2026-12-16T12:00:00.000Z",
    );

    expect(
      publicReportSchema.safeParse({ ...report, company: "private" }).success,
    ).toBe(false);
    expect(
      publicReportSchema.safeParse({
        ...report,
        lines: [
          {
            ...report.lines[0],
            baselineModel: {
              ...report.lines[0].baselineModel,
              priceSourceUrl: "not-a-url",
            },
          },
        ],
      }).success,
    ).toBe(false);
  });
});
