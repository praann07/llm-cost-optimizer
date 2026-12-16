import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/server/report-store", () => ({
  getPublicReport: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

import { calculateWorkloadCost } from "@/lib/domain/cost-engine";
import { createPublicReport } from "@/lib/domain/public-report";
import { GET as getPublicReportJson } from "@/app/api/reports/[id]/route";
import OpenGraphImage from "@/app/r/[id]/opengraph-image";
import { generateMetadata } from "@/app/r/[id]/page";
import { getPublicReport } from "@/lib/server/report-store";

const id = "d".repeat(64);
const report = createPublicReport(
  calculateWorkloadCost({
    lines: [
      {
        id: "local-line",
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

describe("shared report metadata and image", () => {
  it("serves only the allowlisted public JSON projection", async () => {
    vi.mocked(getPublicReport).mockResolvedValue(report);
    const response = await getPublicReportJson(
      new Request(`https://meterline.example/api/reports/${id}`),
      { params: Promise.resolve({ id }) },
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual(report);
    expect(payload).not.toHaveProperty("email");
    expect(payload).not.toHaveProperty("company");
    expect(payload.lines[0]).not.toHaveProperty("lineId");
  });

  it("adds public Open Graph and Twitter card metadata from the saved savings", async () => {
    vi.stubEnv("APP_URL", "https://meterline.example");
    vi.mocked(getPublicReport).mockResolvedValue(report);

    const metadata = await generateMetadata({
      params: Promise.resolve({ id }),
    });

    expect(metadata.openGraph).toMatchObject({
      type: "website",
      url: `https://meterline.example/r/${id}`,
    });
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: `https://meterline.example/r/${id}/opengraph-image`,
        width: 1200,
        height: 630,
      }),
    ]);
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [`https://meterline.example/r/${id}/opengraph-image`],
    });
    expect(metadata.title).toContain("$");
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("renders a dynamic PNG containing the calculated savings figure", async () => {
    vi.mocked(getPublicReport).mockResolvedValue(report);

    const response = await OpenGraphImage({
      params: Promise.resolve({ id }),
    });

    expect(response.headers.get("content-type")).toContain("image/png");
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(1_000);
  });
});
