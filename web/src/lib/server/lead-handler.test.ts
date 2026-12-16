import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { createLeadPostHandler } from "@/lib/server/lead-handler";

const reportId = "d".repeat(64);
const reportDatabaseId = "11111111-1111-4111-8111-111111111111";

const environment = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
  RESEND_API_KEY: "re_test_key_123456789",
  RESEND_FROM_EMAIL: "reports@example.test",
  APP_URL: "https://optimizer.example.test",
};

const payload = {
  reportId,
  email: "person@example.test",
  company: "Example Co",
  role: "Engineer",
  spendBand: "1000_to_10000",
  intent: "meterline_review",
  consent: true,
};

function request(body: unknown = payload) {
  return new Request("http://localhost:3000/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.12",
    },
    body: JSON.stringify(body),
  });
}

describe("createLeadPostHandler", () => {
  it("stores contact details separately and returns the report email outcome", async () => {
    const requests: Array<{ url: string; body: string }> = [];
    const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body = String(init?.body ?? "");
      requests.push({ url, body });
      if (url.endsWith("/consume_api_rate_limit")) {
        return Response.json(true);
      }
      if (url.includes("/rest/v1/reports?")) {
        return Response.json([{ id: reportDatabaseId }]);
      }
      if (url.endsWith("/rest/v1/leads")) {
        return new Response(null, { status: 201 });
      }
      if (url === "https://api.resend.com/emails") {
        return Response.json({ id: "email-id" });
      }
      throw new Error(`Unexpected request: ${url}`);
    });
    const handler = createLeadPostHandler({ env: environment, fetcher });

    const response = await handler(request());
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toEqual({
      href: `/r/${reportId}`,
      emailStatus: "accepted",
    });
    const storedLead = JSON.parse(
      requests.find(({ url }) => url.endsWith("/rest/v1/leads"))?.body ?? "{}",
    ) as Record<string, unknown>;
    expect(storedLead).toMatchObject({
      report_id: reportDatabaseId,
      email: "person@example.test",
      company: "Example Co",
      role: "Engineer",
      spend_band: "1000_to_10000",
      intent: "meterline_review",
    });
    expect(JSON.stringify(result)).not.toContain("person@example.test");
    const email = JSON.parse(
      requests.find(({ url }) => url === "https://api.resend.com/emails")?.body ??
        "{}",
    ) as { to: string[]; text: string };
    expect(email.to).toEqual(["person@example.test"]);
    expect(email.text).toContain(
      `https://optimizer.example.test/r/${reportId}`,
    );
  });

  it("returns an explicit unconfirmed outcome when email acceptance cannot be verified", async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/consume_api_rate_limit")) {
        return Response.json(true);
      }
      if (url.includes("/rest/v1/reports?")) {
        return Response.json([{ id: reportDatabaseId }]);
      }
      if (url.endsWith("/rest/v1/leads")) {
        return new Response(null, { status: 201 });
      }
      return Response.json({ message: "rejected" }, { status: 422 });
    });
    const handler = createLeadPostHandler({ env: environment, fetcher });

    const response = await handler(request());
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      href: `/r/${reportId}`,
      emailStatus: "unconfirmed",
    });
  });

  it("does not save or email without explicit consent", async () => {
    const fetcher = vi.fn();
    const handler = createLeadPostHandler({ env: environment, fetcher });

    const response = await handler(request({ ...payload, consent: false }));

    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("rate-limits lead submissions by a hashed client IP", async () => {
    const fetcher = vi.fn(async () => Response.json(false));
    const handler = createLeadPostHandler({ env: environment, fetcher });

    const response = await handler(request());

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ code: "RATE_LIMITED" });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("rejects unknown report IDs before storing contact data or sending email", async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/consume_api_rate_limit")) {
        return Response.json(true);
      }
      return Response.json([]);
    });
    const handler = createLeadPostHandler({ env: environment, fetcher });

    const response = await handler(request());

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ code: "REPORT_NOT_FOUND" });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("fails closed when the email service is not configured", async () => {
    const fetcher = vi.fn();
    const handler = createLeadPostHandler({
      env: { ...environment, RESEND_API_KEY: "" },
      fetcher,
    });

    const response = await handler(request());

    expect(response.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
