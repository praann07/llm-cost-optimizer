import "server-only";
import { z } from "zod";
import type { LeadSubmission } from "@/lib/domain/lead";
import {
  getSupabaseOrigin,
  type SupabaseServiceConfig,
} from "@/lib/server/supabase-intake-guard";

const uuidSchema = z.uuid();

const reportIdRowSchema = z.strictObject({
  id: uuidSchema,
});

export class LeadStoreUnavailableError extends Error {
  constructor() {
    super("Lead storage is unavailable.");
    this.name = "LeadStoreUnavailableError";
  }
}

function getHeaders(config: SupabaseServiceConfig): HeadersInit {
  return {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
    "Content-Type": "application/json",
  };
}

function getReportsUrl(config: SupabaseServiceConfig): URL {
  try {
    return new URL("/rest/v1/reports", getSupabaseOrigin(config));
  } catch {
    throw new LeadStoreUnavailableError();
  }
}

export async function findReportDatabaseId(
  config: SupabaseServiceConfig,
  publicId: string,
  fetcher: typeof fetch,
): Promise<string | null> {
  const url = getReportsUrl(config);
  url.search = new URLSearchParams({
    public_id: `eq.${publicId}`,
    select: "id",
    limit: "1",
  }).toString();

  let response: Response;
  try {
    response = await fetcher(url, {
      method: "GET",
      headers: getHeaders(config),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    throw new LeadStoreUnavailableError();
  }
  if (!response.ok) {
    throw new LeadStoreUnavailableError();
  }

  let rows: unknown;
  try {
    rows = await response.json();
  } catch {
    throw new LeadStoreUnavailableError();
  }
  if (!Array.isArray(rows)) {
    throw new LeadStoreUnavailableError();
  }
  if (rows.length === 0) {
    return null;
  }
  if (rows.length !== 1) {
    throw new LeadStoreUnavailableError();
  }
  const parsed = reportIdRowSchema.safeParse(rows[0]);
  if (!parsed.success) {
    throw new LeadStoreUnavailableError();
  }
  return parsed.data.id;
}

export async function insertLead(
  config: SupabaseServiceConfig,
  reportDatabaseId: string,
  lead: LeadSubmission,
  fetcher: typeof fetch,
): Promise<void> {
  if (!uuidSchema.safeParse(reportDatabaseId).success) {
    throw new LeadStoreUnavailableError();
  }

  let response: Response;
  try {
    response = await fetcher(
      new URL("/rest/v1/leads", getSupabaseOrigin(config)),
      {
        method: "POST",
        headers: {
          ...getHeaders(config),
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          report_id: reportDatabaseId,
          email: lead.email,
          company: lead.company || null,
          role: lead.role || null,
          spend_band: lead.spendBand ?? null,
          intent: lead.intent,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(3_000),
      },
    );
  } catch {
    throw new LeadStoreUnavailableError();
  }
  if (!response.ok) {
    throw new LeadStoreUnavailableError();
  }
}
