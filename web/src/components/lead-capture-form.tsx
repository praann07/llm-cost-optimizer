"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  leadSubmissionResponseSchema,
  type LeadIntent,
} from "@/lib/domain/lead";

type SubmissionState =
  | { kind: "idle" | "submitting" | "error" }
  | { kind: "sent" | "email-unconfirmed" };

const intentCopy: Record<LeadIntent, { heading: string; detail: string }> = {
  report: {
    heading: "Email this report",
    detail: "Your contact details stay separate from the public report.",
  },
  price_alert: {
    heading: "Get the report and register price-alert interest",
    detail:
      "Automated price-drop alerts are not live yet; this records your interest and emails this report.",
  },
  meterline_review: {
    heading: "Request a Meterline review",
    detail:
      "This records your review request and emails this report. Live team follow-up is not connected in this preview.",
  },
};

export function LeadCaptureForm({
  reportId,
  intent,
}: {
  reportId: string;
  intent: LeadIntent;
}) {
  const [state, setState] = useState<SubmissionState>({ kind: "idle" });
  const copy = intentCopy[intent];

  const submitLead = async (form: HTMLFormElement) => {
    const formData = new FormData(form);
    const optionalValue = (key: string) => {
      const value = String(formData.get(key) ?? "").trim();
      return value || undefined;
    };

    setState({ kind: "submitting" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          email: formData.get("email"),
          company: optionalValue("company"),
          role: optionalValue("role"),
          spendBand: optionalValue("spendBand"),
          intent,
          consent: formData.get("consent") === "on",
        }),
      });
      const payload: unknown = await response.json();
      const parsed = leadSubmissionResponseSchema.safeParse(payload);
      if (!response.ok || !parsed.success) {
        setState({ kind: "error" });
        return;
      }
      setState({
        kind:
          parsed.data.emailStatus === "accepted" ? "sent" : "email-unconfirmed",
      });
    } catch {
      setState({ kind: "error" });
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitLead(event.currentTarget);
  };

  return (
    <form
      aria-labelledby="lead-capture-title"
      className="lead-capture-form"
      onSubmit={onSubmit}
    >
      <div>
        <h3 id="lead-capture-title">{copy.heading}</h3>
        <p>{copy.detail}</p>
      </div>
      <div className="lead-capture-fields">
        <div className="form-field">
          <label htmlFor="lead-email">Email</label>
          <input
            autoComplete="email"
            id="lead-email"
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </div>
        <div className="form-field">
          <label htmlFor="lead-company">
            Company <span className="optional-label">optional</span>
          </label>
          <input
            autoComplete="organization"
            id="lead-company"
            maxLength={120}
            name="company"
          />
        </div>
        <div className="form-field">
          <label htmlFor="lead-role">
            Role <span className="optional-label">optional</span>
          </label>
          <input
            autoComplete="organization-title"
            id="lead-role"
            maxLength={120}
            name="role"
          />
        </div>
        <div className="form-field">
          <label htmlFor="lead-spend-band">
            Monthly LLM spend <span className="optional-label">optional</span>
          </label>
          <select defaultValue="" id="lead-spend-band" name="spendBand">
            <option value="">Prefer not to say</option>
            <option value="under_50">Under $50</option>
            <option value="50_to_1000">$50–$1,000</option>
            <option value="1000_to_10000">$1,000–$10,000</option>
            <option value="over_10000">Over $10,000</option>
          </select>
        </div>
      </div>
      <label className="lead-consent">
        <input name="consent" required type="checkbox" />
        <span>
          I agree to store these details with this request and email me the
          report link.
        </span>
      </label>
      <button
        className="button button-primary"
        disabled={
          state.kind === "submitting" ||
          state.kind === "sent" ||
          state.kind === "email-unconfirmed"
        }
        type="submit"
      >
        {state.kind === "submitting" ? "Saving…" : "Email my report"}
      </button>
      {state.kind === "sent" && (
        <p className="lead-capture-status" role="status">
          Your contact request was saved and the report email was accepted for
          delivery.
        </p>
      )}
      {state.kind === "email-unconfirmed" && (
        <p className="lead-capture-error" role="alert">
          Your request was saved, but we could not confirm Resend accepted the
          email. The public report link above is still available. Check your
          inbox before submitting again to avoid duplicates.
        </p>
      )}
      {state.kind === "error" && (
        <p className="lead-capture-error" role="alert">
          We could not confirm whether this request was saved or emailed. Check
          your inbox and public report link before trying again.
        </p>
      )}
    </form>
  );
}
