import { z } from "zod";
import { publicReportIdSchema } from "@/lib/domain/public-report";

export const leadIntents = [
  "report",
  "price_alert",
  "meterline_review",
] as const;

export const leadSubmissionSchema = z.strictObject({
  reportId: publicReportIdSchema,
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z
    .enum(["under_50", "50_to_1000", "1000_to_10000", "over_10000"])
    .optional(),
  intent: z.enum(leadIntents),
  consent: z.literal(true),
});

export const leadSubmissionResponseSchema = z.strictObject({
  href: z.string().regex(/^\/r\/[0-9a-f]{64}$/),
  emailStatus: z.enum(["accepted", "unconfirmed"]),
});

export type LeadIntent = (typeof leadIntents)[number];
export type LeadSubmission = z.infer<typeof leadSubmissionSchema>;
