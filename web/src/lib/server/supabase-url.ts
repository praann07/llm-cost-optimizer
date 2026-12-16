import "server-only";

export class SupabaseUrlError extends Error {
  constructor() {
    super("Supabase URL is invalid.");
    this.name = "SupabaseUrlError";
  }
}

export function getSupabaseOrigin(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new SupabaseUrlError();
  }
  if (
    (url.protocol !== "https:" &&
      !(url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname))) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new SupabaseUrlError();
  }
  return new URL(url.origin);
}
