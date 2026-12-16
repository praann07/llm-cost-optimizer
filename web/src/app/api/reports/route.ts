import { createReportPostHandler } from "@/lib/server/report-handler";

export const runtime = "nodejs";
export const POST = createReportPostHandler();
