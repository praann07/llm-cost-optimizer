import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { EmailDeliveryError, sendReportEmail } from "@/lib/server/resend";

describe("sendReportEmail", () => {
  it("sends only the report link to the submitted recipient", async () => {
    const fetcher = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect(init?.method).toBe("POST");
      return Response.json({ id: "resend-message-id" });
    });

    await sendReportEmail(
      {
        apiKey: "re_test_key",
        from: "reports@example.test",
        to: "person@example.test",
        reportUrl: "https://optimizer.example.test/r/example",
      },
      fetcher,
    );

    const body = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body)) as {
      to: string[];
      text: string;
    };
    expect(body.to).toEqual(["person@example.test"]);
    expect(body.text).toContain("https://optimizer.example.test/r/example");
  });

  it("reports provider rejection without pretending delivery succeeded", async () => {
    await expect(
      sendReportEmail(
        {
          apiKey: "re_test_key",
          from: "reports@example.test",
          to: "person@example.test",
          reportUrl: "https://optimizer.example.test/r/example",
        },
        async () => Response.json({ message: "rejected" }, { status: 422 }),
      ),
    ).rejects.toBeInstanceOf(EmailDeliveryError);
  });
});
