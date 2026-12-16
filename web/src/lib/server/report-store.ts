import "server-only";
import { z } from "zod";
import {
  publicReportIdSchema,
  publicReportSchema,
  type PublicReport,
} from "@/lib/domain/public-report";
import {
  type SupabaseServiceConfig,
} from "@/lib/server/supabase-intake-guard";
import { getSupabaseOrigin } from "@/lib/server/supabase-url";

export class ReportStoreUnavailableError extends Error {
  constructor() {
    super("Report storage is unavailable.");
    this.name = "ReportStoreUnavailableError";
  }
}

const publicReportRowSchema = z.strictObject({
  public_payload: publicReportSchema,
});

function getReportsUrl(config: SupabaseServiceConfig): URL {
  try {
    return new URL("/rest/v1/reports", getSupabaseOrigin(config.url));
  } catch {
    throw new ReportStoreUnavailableError();
  }
}

function getHeaders(config: SupabaseServiceConfig): HeadersInit {
  return {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
    "Content-Type": "application/json",
  };
}

export async function insertPublicReport(
  config: SupabaseServiceConfig,
  id: string,
  report: PublicReport,
  fetcher: typeof fetch,
): Promise<void> {
  if (!publicReportIdSchema.safeParse(id).success) {
    throw new ReportStoreUnavailableError();
  }
  const parsedReport = publicReportSchema.safeParse(report);
  if (!parsedReport.success) {
    throw new ReportStoreUnavailableError();
  }

  let response: Response;
  try {
    response = await fetcher(getReportsUrl(config), {
      method: "POST",
      headers: {
        ...getHeaders(config),
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        public_id: id,
        public_payload: parsedReport.data,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    throw new ReportStoreUnavailableError();
  }
  if (!response.ok) {
    throw new ReportStoreUnavailableError();
  }
}

export async function readPublicReport(
  config: SupabaseServiceConfig,
  id: string,
  fetcher: typeof fetch,
): Promise<PublicReport | null> {
  if (!publicReportIdSchema.safeParse(id).success) {
    return null;
  }
  const reportsUrl = getReportsUrl(config);
  reportsUrl.search = new URLSearchParams({
    public_id: `eq.${id}`,
    select: "public_payload",
    limit: "1",
  }).toString();

  let response: Response;
  try {
    response = await fetcher(reportsUrl, {
      method: "GET",
      headers: getHeaders(config),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    throw new ReportStoreUnavailableError();
  }
  if (!response.ok) {
    throw new ReportStoreUnavailableError();
  }

  let rows: unknown;
  try {
    rows = await response.json();
  } catch {
    throw new ReportStoreUnavailableError();
  }
  if (!Array.isArray(rows)) {
    throw new ReportStoreUnavailableError();
  }
  if (rows.length === 0) {
    return null;
  }
  if (rows.length !== 1 || typeof rows[0] !== "object" || rows[0] === null) {
    throw new ReportStoreUnavailableError();
  }
  const parsed = publicReportRowSchema.safeParse(rows[0]);
  if (!parsed.success) {
    throw new ReportStoreUnavailableError();
  }
  return parsed.data.public_payload;
}

export async function getPublicReport(id: string): Promise<PublicReport | null> {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    throw new ReportStoreUnavailableError();
  }
  return readPublicReport({ url, serviceRoleKey }, id, fetch);
}
