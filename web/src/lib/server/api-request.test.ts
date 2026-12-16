import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getClientIp, readBoundedRequestBody } from "@/lib/server/api-request";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("API request helpers", () => {
  it("uses a loopback-only fallback in local development", () => {
    vi.stubEnv("NODE_ENV", "development");
    const localRequest = new Request("http://localhost:3000/api/reports", {
      method: "POST",
    });

    expect(getClientIp(localRequest)).toBe("127.0.0.1");
  });

  it("requires a forwarded client IP in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const localRequest = new Request("http://localhost:3000/api/reports", {
      method: "POST",
    });

    expect(getClientIp(localRequest)).toBeNull();
  });

  it("caps streamed bodies using actual bytes as well as Content-Length", async () => {
    const request = new Request("http://localhost:3000/api/reports", {
      method: "POST",
      body: "12345",
    });

    await expect(readBoundedRequestBody(request, 4)).resolves.toEqual({
      tooLarge: true,
      text: "",
    });
  });
});
