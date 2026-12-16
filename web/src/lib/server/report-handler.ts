import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { calculateWorkloadCost } from "@/lib/domain/cost-engine";
import {
  createPublicReport,
  publicReportIdSchema,
  reportShareResponseSchema,
} from "@/lib/domain/public-report";
import { workloadSchema } from "@/lib/domain/workload";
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
  insertPublicReport,
  ReportStoreUnavailableError,
} from "@/lib/server/report-store";

const MAX_REQUEST_BYTES = 16_384;
const REPORTS_PER_WINDOW = 10;
const RATE_LIMIT_WINDOW_SECONDS = 600;

const createReportRequestSchema = z.strictObject({
  workload: workloadSchema,
});

type ReportHandlerDependencies = {
  env?: Readonly<Record<string, string | undefined>>;
  fetcher?: typeof fetch;
  now?: () => Date;
  createPublicId?: () => string;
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

function createRandomPublicId(): string {
  return randomBytes(32).toString("hex");
}

export function createReportPostHandler(
  dependencies: ReportHandlerDependencies = {},
): (request: Request) => Promise<Response> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetcher ?? fetch;
  const now = dependencies.now ?? (() => new Date());
  const createId = dependencies.createPublicId ?? createRandomPublicId;

  return async (request: Request) => {
    const url = env.SUPABASE_URL?.trim();
    const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!url || !serviceRoleKey) {
      return jsonResponse(503, { code: "REPORTS_UNAVAILABLE" });
    }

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
    const input = createReportRequestSchema.safeParse(rawInput);
    if (!input.success) {
      return jsonResponse(400, { code: "INVALID_INPUT" });
    }

    const ipAddress = getClientIp(request);
    if (!ipAddress) {
      return jsonResponse(503, { code: "REPORTS_UNAVAILABLE" });
    }

    const config: SupabaseServiceConfig = { url, serviceRoleKey };
    const subjectHash = hashApiSubject(ipAddress, serviceRoleKey);

    try {
      const allowed = await consumeApiRateLimit(
        config,
        "reports",
        subjectHash,
        REPORTS_PER_WINDOW,
        RATE_LIMIT_WINDOW_SECONDS,
        fetcher,
      );
      if (!allowed) {
        return jsonResponse(429, { code: "RATE_LIMITED" });
      }

      let calculated;
      try {
        calculated = calculateWorkloadCost(input.data.workload);
      } catch (error) {
        if (!(error instanceof TypeError) && !(error instanceof RangeError)) {
          throw error;
        }
        return jsonResponse(400, { code: "INVALID_WORKLOAD" });
      }

      const id = createId();
      if (!publicReportIdSchema.safeParse(id).success) {
        throw new Error("The generated report ID does not meet the token format.");
      }
      const report = createPublicReport(calculated, now().toISOString());
      await insertPublicReport(config, id, report, fetcher);

      const response = reportShareResponseSchema.parse({
        id,
        href: `/r/${id}`,
      });
      return jsonResponse(201, response);
    } catch (error) {
      if (
        error instanceof ApiGuardUnavailableError ||
        error instanceof ReportStoreUnavailableError
      ) {
        return jsonResponse(503, { code: "REPORTS_UNAVAILABLE" });
      }
      throw error;
    }
  };
}
