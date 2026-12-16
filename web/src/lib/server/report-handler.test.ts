import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createReportPostHandler } from "@/lib/server/report-handler";

const environment = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
};

const workload = {
  lines: [
    {
      id: "private-line-id",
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
};

function makeRequest(value: unknown): Request {
  return new Request("https://meterline.test/api/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.10",
    },
    body: JSON.stringify(value),
  });
}

describe("POST /api/reports handler", () => {
  it("recalculates and saves an allowlisted report only after the explicit request", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    const fetcher = vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
      const url = new URL(String(input));
      calls.push({ url: url.toString(), init });
      if (url.pathname.endsWith("/consume_api_rate_limit")) {
        return Response.json(true);
      }
      if (url.pathname === "/rest/v1/reports") {
        return new Response(null, { status: 201 });
      }
      return new Response(null, { status: 404 });
    });
    const id = "a".repeat(64);
    const handler = createReportPostHandler({
      env: environment,
      fetcher,
      now: () => new Date("2026-12-16T12:00:00.000Z"),
      createPublicId: () => id,
    });

    const response = await handler(makeRequest({ workload }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toEqual({ id, href: `/r/${id}` });
    expect(calls).toHaveLength(2);
    const rateLimitArgs = JSON.parse(String(calls[0].init?.body)) as Record<
      string,
      unknown
    >;
    expect(rateLimitArgs).toMatchObject({
      p_route: "reports",
      p_limit: 10,
      p_window_seconds: 600,
    });
    expect(rateLimitArgs.p_subject_hash).toMatch(/^[0-9a-f]{64}$/);

    const saved = JSON.parse(String(calls[1].init?.body)) as {
      public_id: string;
      public_payload: Record<string, unknown>;
    };
    expect(saved.public_id).toBe(id);
    expect(saved.public_payload).not.toHaveProperty("email");
    expect(saved.public_payload).not.toHaveProperty("company");
    expect(JSON.stringify(saved.public_payload)).not.toContain("private-line-id");
    expect(saved.public_payload).toHaveProperty("totals");
  });

  it("rejects extra contact fields and invalid workloads before persistence", async () => {
    const fetcher = vi.fn();
    const handler = createReportPostHandler({
      env: environment,
      fetcher,
    });

    const contactResponse = await handler(
      makeRequest({ workload, email: "private@example.test" }),
    );
    const invalidWorkloadResponse = await handler(
      makeRequest({
        workload: {
          lines: [{ ...workload.lines[0], requestsPerMonth: -1 }],
        },
      }),
    );

    expect(contactResponse.status).toBe(400);
    expect(invalidWorkloadResponse.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("blocks report creation when the shared rate limit is exhausted", async () => {
    const fetcher = vi.fn(async () => Response.json(false));
    const handler = createReportPostHandler({
      env: environment,
      fetcher,
    });

    const response = await handler(makeRequest({ workload }));

    expect(response.status).toBe(429);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("creates a 256-bit hex share ID when no test ID generator is supplied", async () => {
    const fetcher = vi.fn(async (input: URL | RequestInfo) => {
      const url = new URL(String(input));
      return url.pathname.endsWith("/consume_api_rate_limit")
        ? Response.json(true)
        : new Response(null, { status: 201 });
    });
    const handler = createReportPostHandler({
      env: environment,
      fetcher,
    });

    const response = await handler(makeRequest({ workload }));
    const body = (await response.json()) as { id: string; href: string };

    expect(response.status).toBe(201);
    expect(body.id).toMatch(/^[0-9a-f]{64}$/);
    expect(body.href).toBe(`/r/${body.id}`);
  });
});
