import { publicReportIdSchema } from "@/lib/domain/public-report";
import {
  getPublicReport,
  ReportStoreUnavailableError,
} from "@/lib/server/report-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  if (!publicReportIdSchema.safeParse(id).success) {
    return Response.json(
      { code: "REPORT_NOT_FOUND" },
      {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  try {
    const report = await getPublicReport(id);
    if (!report) {
      return Response.json(
        { code: "REPORT_NOT_FOUND" },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }
    return Response.json(report, {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof ReportStoreUnavailableError) {
      return Response.json(
        { code: "REPORTS_UNAVAILABLE" },
        {
          status: 503,
          headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }
    throw error;
  }
}
