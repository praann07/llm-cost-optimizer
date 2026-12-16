"use client";

import { useState } from "react";
import Link from "next/link";
import { reportShareResponseSchema } from "@/lib/domain/public-report";
import { LeadCaptureForm } from "@/components/lead-capture-form";
import type { LeadIntent } from "@/lib/domain/lead";
import type { Workload } from "@/lib/domain/workload";

type ShareState =
  | { kind: "idle" | "saving" | "error" }
  | { kind: "saved" | "copied" | "copy-error"; href: string; id: string };

export function ShareReportButton({
  workload,
  intent = "report",
}: {
  workload: Workload;
  intent?: LeadIntent;
}) {
  const [state, setState] = useState<ShareState>({ kind: "idle" });

  const createLink = async () => {
    setState({ kind: "saving" });
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workload }),
      });
      const payload: unknown = await response.json();
      const parsed = reportShareResponseSchema.safeParse(payload);
      if (!response.ok || !parsed.success) {
        setState({ kind: "error" });
        return;
      }
      setState({
        kind: "saved",
        href: parsed.data.href,
        id: parsed.data.id,
      });
    } catch {
      setState({ kind: "error" });
    }
  };

  const copyLink = async () => {
    if (
      state.kind !== "saved" &&
      state.kind !== "copied" &&
      state.kind !== "copy-error"
    ) {
      return;
    }
    try {
      await navigator.clipboard.writeText(
        new URL(state.href, window.location.origin).toString(),
      );
      setState({ kind: "copied", href: state.href, id: state.id });
    } catch {
      setState({ kind: "copy-error", href: state.href, id: state.id });
    }
  };

  return (
    <div className="share-report" id="share-report" tabIndex={-1}>
      {state.kind !== "saved" &&
        state.kind !== "copied" &&
        state.kind !== "copy-error" && (
        <button
          className="button button-secondary"
          disabled={state.kind === "saving"}
          onClick={createLink}
          type="button"
        >
          {state.kind === "saving"
            ? "Creating share link…"
            : "Create public share link"}
        </button>
      )}
      {state.kind === "saved" ||
      state.kind === "copied" ||
      state.kind === "copy-error" ? (
        <div className="share-report-success">
          <p role="status">
            Anyone with the unguessable link can view this report. It includes
            the estimate and sources, not contact details.
          </p>
          <Link href={state.href}>{state.href}</Link>
          <button
            className="button button-secondary"
            onClick={copyLink}
            type="button"
          >
            {state.kind === "copied"
              ? "Link copied"
              : state.kind === "copy-error"
                ? "Try copying again"
                : "Copy link"}
          </button>
        </div>
      ) : null}
      {state.kind === "saved" ||
      state.kind === "copied" ||
      state.kind === "copy-error" ? (
        <LeadCaptureForm intent={intent} reportId={state.id} />
      ) : null}
      {state.kind === "error" && (
        <p className="share-report-error" role="alert">
          Could not save the report. Your estimate is still available in this
          browser; try again later.
        </p>
      )}
      {state.kind === "copy-error" && (
        <p className="share-report-error" role="alert">
          The link is ready above, but this browser did not allow copying it.
          Select the link to copy it manually.
        </p>
      )}
    </div>
  );
}
