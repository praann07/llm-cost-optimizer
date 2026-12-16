import "server-only";
import { isIP } from "node:net";

export async function readBoundedRequestBody(
  request: Request,
  maxBytes: number,
): Promise<{ tooLarge: boolean; text: string }> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { tooLarge: true, text: "" };
  }
  if (!request.body) {
    return { tooLarge: false, text: "" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        void reader.cancel();
        return { tooLarge: true, text: "" };
      }
      chunks.push(value);
    }
  } catch {
    return { tooLarge: false, text: "" };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { tooLarge: false, text: new TextDecoder().decode(bytes) };
}

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim();
  const candidate = ip || request.headers.get("x-real-ip")?.trim() || "";
  if (isIP(candidate)) {
    return candidate;
  }
  if (process.env.NODE_ENV !== "production") {
    const hostname = new URL(request.url).hostname;
    if (["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname)) {
      return "127.0.0.1";
    }
  }
  return null;
}
