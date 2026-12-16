import "server-only";
import { z } from "zod";
import { leadSubmissionSchema } from "@/lib/domain/lead";
import {
  getClientIp,
  readBoundedRequestBody,
} from "@/lib/server/api-request";
import {
  ApiGuardUnavailableError,
  consumeApiRateLimit,
  hashApiSubject,
  type SupabaseServiceConfig,
} from "@/lib/server/supabase-intake-guard";
import {
  findReportDatabaseId,
  insertLead,
  LeadStoreUnavailableError,
} from "@/lib/server/lead-store";
import { getAppUrl } from "@/lib/site-url";
import {
  EmailDeliveryError,
  sendReportEmail,
} from "@/lib/server/resend";

const MAX_REQUEST_BYTES = 16_384;
const LEADS_PER_WINDOW = 3;
const RATE_LIMIT_WINDOW_SECONDS = 600;

const resendKeySchema = z.string().regex(/^re_[A-Za-z0-9_-]{10,}$/);
const emailSchema = z.string().email();

type LeadHandlerDependencies = {
  env?: Readonly<Record<string, string | undefined>>;
  fetcher?: typeof fetch;
};

function jsonResponse(
  status: number,
  payload: Record<string, unknown>,
): Response {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function createLeadPostHandler(
  dependencies: LeadHandlerDependencies = {},
): (request: Request) => Promise<Response> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;

  return async (request: Request) => {
    const body = await readBoundedRequestBody(request, MAX_REQUEST_BYTES);
    if (body.tooLarge) {
      return jsonResponse(413, { code: "INVALID_INPUT" });
    }

    let rawInput: unknown;
    try {
      rawInput = JSON.parse(body.text);
    } catch {
      return jsonResponse(400, { code: "INVALID_INPUT" });
    }
    const input = leadSubmissionSchema.safeParse(rawInput);
    if (!input.success) {
      return jsonResponse(400, { code: "INVALID_INPUT" });
    }

    const url = env.SUPABASE_URL?.trim();
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const apiKey = env.RESEND_API_KEY?.trim();
    const from = env.RESEND_FROM_EMAIL?.trim();
    const appUrl = env.APP_URL?.trim();
    const parsedApiKey = resendKeySchema.safeParse(apiKey);
    const parsedFrom = emailSchema.safeParse(from);
    if (
      !url ||
      !serviceRoleKey ||
      !parsedApiKey.success ||
      !parsedFrom.success ||
      !appUrl
    ) {
      return jsonResponse(503, { code: "LEADS_UNAVAILABLE" });
    }

    let appOrigin: URL;
    try {
      appOrigin = getAppUrl({ ...env, APP_URL: appUrl });
    } catch {
      return jsonResponse(503, { code: "LEADS_UNAVAILABLE" });
    }

    const ipAddress = getClientIp(request);
    if (!ipAddress) {
      return jsonResponse(503, { code: "LEADS_UNAVAILABLE" });
    }

    const config: SupabaseServiceConfig = { url, serviceRoleKey };
    const subjectHash = hashApiSubject(ipAddress, serviceRoleKey);

    try {
      const allowed = await consumeApiRateLimit(
        config,
        "leads",
        subjectHash,
        LEADS_PER_WINDOW,
        RATE_LIMIT_WINDOW_SECONDS,
        fetcher,
      );
      if (!allowed) {
        return jsonResponse(429, { code: "RATE_LIMITED" });
      }

      const reportDatabaseId = await findReportDatabaseId(
        config,
        input.data.reportId,
        fetcher,
      );
      if (!reportDatabaseId) {
        return jsonResponse(404, { code: "REPORT_NOT_FOUND" });
      }

      await insertLead(config, reportDatabaseId, input.data, fetcher);

      const reportUrl = new URL(`/r/${input.data.reportId}`, appOrigin).toString();
      let emailStatus: "accepted" | "unconfirmed" = "accepted";
      try {
        await sendReportEmail(
          {
            apiKey: parsedApiKey.data,
            from: parsedFrom.data,
            to: input.data.email,
            reportUrl,
          },
          fetcher,
        );
      } catch (error) {
        if (!(error instanceof EmailDeliveryError)) {
          throw error;
        }
        emailStatus = "unconfirmed";
      }

      return jsonResponse(201, {
        href: `/r/${input.data.reportId}`,
        emailStatus,
      });
    } catch (error) {
      if (
        error instanceof ApiGuardUnavailableError ||
        error instanceof LeadStoreUnavailableError
      ) {
        return jsonResponse(503, { code: "LEADS_UNAVAILABLE" });
      }
      throw error;
    }
  };
}
