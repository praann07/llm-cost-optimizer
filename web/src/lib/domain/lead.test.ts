import { describe, expect, it } from "vitest";
import { leadSubmissionSchema } from "@/lib/domain/lead";

const validLead = {
  reportId: "a".repeat(64),
  email: "  Alex@Example.com ",
  intent: "report",
  consent: true,
};

describe("leadSubmissionSchema", () => {
  it("normalizes the email and accepts optional bounded lead fields", () => {
    const parsed = leadSubmissionSchema.parse({
      ...validLead,
      company: "Example Co",
      role: "Engineer",
      spendBand: "1000_to_10000",
    });

    expect(parsed.email).toBe("alex@example.com");
    expect(parsed.spendBand).toBe("1000_to_10000");
  });

  it("requires explicit consent and rejects unknown fields", () => {
    expect(
      leadSubmissionSchema.safeParse({
        ...validLead,
        consent: false,
      }).success,
    ).toBe(false);
    expect(
      leadSubmissionSchema.safeParse({
        ...validLead,
        trackingId: "unexpected",
      }).success,
    ).toBe(false);
  });
});
