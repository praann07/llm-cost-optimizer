import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { calculateWorkloadCost } from "@/lib/domain/cost-engine";
import { createPublicReport } from "@/lib/domain/public-report";
import {
  readPublicReport,
  ReportStoreUnavailableError,
} from "@/lib/server/report-store";

const config = {
  url: "https://project.supabase.co",
  serviceRoleKey: "test-service-role-key",
};
const id = "b".repeat(64);
const publicPayload = createPublicReport(
  calculateWorkloadCost({
    lines: [
      {
        id: "local-only-line",
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 1_000,
        inputTokensPerRequest: 1_000,
        outputTokensPerRequest: 1_000,
        taskType: "chat",
        qualityRequirement: "must_stay_frontier",
        repeatedPrefixShare: 0,
        batchEligibleShare: 0,
      },
    ],
  }),
  "2026-12-16T12:00:00.000Z",
);

describe("public report storage", () => {
  it("reads only the allowlisted public payload by its unguessable ID", async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = [];
    const fetcher = vi.fn(
      async (input: URL | RequestInfo, init?: RequestInit) => {
        requests.push({ url: String(input), init });
        return Response.json([{ public_payload: publicPayload }]);
      },
    );

    const report = await readPublicReport(config, id, fetcher);

    expect(report).toEqual(publicPayload);
    expect(requests[0].url).toContain("public_id=eq.");
    expect(requests[0].url).toContain("select=public_payload");
    expect(new Headers(requests[0].init?.headers).get("Authorization")).toBe(
      `Bearer ${config.serviceRoleKey}`,
    );
  });

  it("returns no report for a missing ID and rejects malformed stored data", async () => {
    const missing = await readPublicReport(
      config,
      id,
      vi.fn(async () => Response.json([])),
    );
    expect(missing).toBeNull();

    await expect(
      readPublicReport(
        config,
        id,
        vi.fn(async () =>
          Response.json([{ public_payload: { email: "private@example.test" } }]),
        ),
      ),
    ).rejects.toBeInstanceOf(ReportStoreUnavailableError);
  });

  it("does not query Supabase for malformed public IDs", async () => {
    const fetcher = vi.fn();

    const report = await readPublicReport(config, "invalid", fetcher);

    expect(report).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
