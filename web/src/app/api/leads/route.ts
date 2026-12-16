import { createLeadPostHandler } from "@/lib/server/lead-handler";

export const runtime = "nodejs";
export const POST = createLeadPostHandler();
