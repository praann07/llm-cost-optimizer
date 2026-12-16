import "server-only";
import { createHmac } from "node:crypto";
import { getSupabaseOrigin as parseSupabaseOrigin } from "@/lib/server/supabase-url";

export type SupabaseServiceConfig = {
  url: string;
  serviceRoleKey: string;
};

export class ApiGuardUnavailableError extends Error {
  constructor() {
    super("API guard is unavailable.");
    this.name = "ApiGuardUnavailableError";
  }
}

export function getSupabaseOrigin(config: SupabaseServiceConfig): URL {
  try {
    return parseSupabaseOrigin(config.url);
  } catch {
    throw new ApiGuardUnavailableError();
  }
}

function getRpcUrl(config: SupabaseServiceConfig, functionName: string): string {
  if (!/^[a-z0-9_]+$/.test(functionName)) {
    throw new ApiGuardUnavailableError();
  }
  return new URL(
    `/rest/v1/rpc/${functionName}`,
    getSupabaseOrigin(config),
  ).toString();
}

async function callRpc(
  config: SupabaseServiceConfig,
  functionName: string,
  parameters: Record<string, string | number>,
  fetcher: typeof fetch,
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetcher(getRpcUrl(config, functionName), {
      method: "POST",
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parameters),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    throw new ApiGuardUnavailableError();
  }
  if (!response.ok) {
    throw new ApiGuardUnavailableError();
  }
  try {
    return await response.json();
  } catch {
    throw new ApiGuardUnavailableError();
  }
}

export function hashApiSubject(ipAddress: string, key: string): string {
  return createHmac("sha256", key).update(ipAddress).digest("hex");
}

export async function consumeApiRateLimit(
  config: SupabaseServiceConfig,
  route: string,
  subjectHash: string,
  limit: number,
  windowSeconds: number,
  fetcher: typeof fetch,
): Promise<boolean> {
  if (
    !/^[a-z0-9_-]{1,50}$/.test(route) ||
    !/^[0-9a-f]{64}$/.test(subjectHash) ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    !Number.isInteger(windowSeconds) ||
    windowSeconds < 1
  ) {
    throw new ApiGuardUnavailableError();
  }
  const result = await callRpc(
    config,
    "consume_api_rate_limit",
    {
      p_route: route,
      p_subject_hash: subjectHash,
      p_window_seconds: windowSeconds,
      p_limit: limit,
    },
    fetcher,
  );
  if (typeof result !== "boolean") {
    throw new ApiGuardUnavailableError();
  }
  return result;
}

export function consumeIntakeRateLimit(
  config: SupabaseServiceConfig,
  subjectHash: string,
  fetcher: typeof fetch,
): Promise<boolean> {
  return consumeApiRateLimit(config, "intake", subjectHash, 5, 600, fetcher);
}

export async function reserveIntakeSpend(
  config: SupabaseServiceConfig,
  amountUsd: number,
  fetcher: typeof fetch,
): Promise<string | null> {
  const result = await callRpc(
    config,
    "reserve_daily_llm_spend",
    { p_amount_usd: amountUsd },
    fetcher,
  );
  if (result === null) {
    return null;
  }
  if (
    typeof result !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      result,
    )
  ) {
    throw new ApiGuardUnavailableError();
  }
  return result;
}

export async function settleIntakeSpend(
  config: SupabaseServiceConfig,
  reservationId: string,
  actualUsd: number,
  fetcher: typeof fetch,
): Promise<boolean> {
  const result = await callRpc(
    config,
    "settle_daily_llm_spend",
    {
      p_reservation_id: reservationId,
      p_actual_usd: actualUsd,
    },
    fetcher,
  );
  if (typeof result !== "boolean") {
    throw new ApiGuardUnavailableError();
  }
  return result;
}
