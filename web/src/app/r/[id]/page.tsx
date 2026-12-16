import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedReport } from "@/components/shared-report";
import { publicReportIdSchema } from "@/lib/domain/public-report";
import { getAppUrl } from "@/lib/site-url";
import { getPublicReport } from "@/lib/server/report-store";

export const dynamic = "force-dynamic";

type SharedReportPageProps = {
  params: Promise<{ id: string }>;
};

const loadReport = cache((id: string) => getPublicReport(id));
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export async function generateMetadata({
  params,
}: SharedReportPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!publicReportIdSchema.safeParse(id).success) {
    return {
      title: "Shared estimate not found | Meterline",
      robots: { index: false, follow: false },
    };
  }
  const report = await loadReport(id);
  if (!report) {
    return {
      title: "Shared estimate not found | Meterline",
      robots: { index: false, follow: false },
    };
  }

  const title = `${currency.format(report.totals.totalModeledSavings)} potential monthly savings | Meterline`;
  const description =
    `A deterministic LLM cost estimate: ${currency.format(report.totals.baselineMonthlyCost)} current monthly cost and ${currency.format(report.totals.optimizedMonthlyCost)} after modeled levers.`;
  const reportUrl = new URL(`/r/${id}`, getAppUrl()).toString();
  const imageUrl = new URL(`/r/${id}/opengraph-image`, getAppUrl()).toString();

  return {
    title,
    description,
    alternates: { canonical: reportUrl },
    openGraph: {
      type: "website",
      url: reportUrl,
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    robots: { index: false, follow: false },
  };
}

export default async function SharedReportPage({
  params,
}: SharedReportPageProps) {
  const { id } = await params;
  if (!publicReportIdSchema.safeParse(id).success) {
    notFound();
  }
  const report = await loadReport(id);
  if (!report) {
    notFound();
  }
  return <SharedReport report={report} />;
}
