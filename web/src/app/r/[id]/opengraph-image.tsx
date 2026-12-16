import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { publicReportIdSchema } from "@/lib/domain/public-report";
import { getPublicReport } from "@/lib/server/report-store";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export const alt = "Meterline LLM cost estimate and modeled monthly savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type OpenGraphImageProps = {
  params: Promise<{ id: string }>;
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default async function OpenGraphImage({
  params,
}: OpenGraphImageProps) {
  const { id } = await params;
  if (!publicReportIdSchema.safeParse(id).success) {
    notFound();
  }
  const report = await getPublicReport(id);
  if (!report) {
    notFound();
  }

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "flex-start",
          background: "#f4f3ee",
          color: "#193b32",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div
            style={{
              color: "#49675d",
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "5px",
            }}
          >
            METERLINE · LLM COST OPTIMIZER
          </div>
          <div style={{ color: "#193b32", fontSize: 56, fontWeight: 700 }}>
            A clearer view of your LLM spend
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ color: "#49675d", fontSize: 28 }}>
            POTENTIAL MODELED MONTHLY SAVINGS
          </div>
          <div style={{ color: "#193b32", fontSize: 88, fontWeight: 700 }}>
            {currency.format(report.totals.totalModeledSavings)}
          </div>
          <div style={{ color: "#49675d", fontSize: 26 }}>
            Estimate only · assumptions and source evidence included
          </div>
        </div>
      </div>
    ),
    size,
  );
}
