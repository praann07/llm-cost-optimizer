// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LeadCaptureForm } from "@/components/lead-capture-form";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

const reportId = "a".repeat(64);

describe("LeadCaptureForm", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  });

  it("submits contact data only after explicit consent", async () => {
    const fetcher = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        expect(String(input)).toBe("/api/leads");
        expect(init?.method).toBe("POST");
        return Response.json(
          { href: `/r/${reportId}`, emailStatus: "accepted" },
          { status: 201 },
        );
      },
    );
    vi.stubGlobal("fetch", fetcher);

    await act(async () =>
      root.render(<LeadCaptureForm intent="report" reportId={reportId} />),
    );

    const form = container.querySelector("form");
    const email = container.querySelector<HTMLInputElement>("#lead-email");
    const consent = container.querySelector<HTMLInputElement>(
      'input[name="consent"]',
    );
    if (!form || !email || !consent) {
      throw new Error("The lead form is incomplete.");
    }
    expect(form.getAttribute("aria-labelledby")).toBe("lead-capture-title");
    expect(container.querySelector('label[for="lead-email"]')).not.toBeNull();
    expect(consent.labels).toHaveLength(1);
    email.value = "person@example.test";
    consent.checked = true;

    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    expect(fetcher).toHaveBeenCalledOnce();
    expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toMatchObject({
      reportId,
      email: "person@example.test",
      consent: true,
      intent: "report",
    });
    expect(container.textContent).toContain(
      "report email was accepted for delivery",
    );
  });

  it("shows a clear message when lead storage is unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>       Response.json({ code: "LEADS_UNAVAILABLE" }, { status: 503 })),
    );

    await act(async () =>
      root.render(<LeadCaptureForm intent="price_alert" reportId={reportId} />),
    );
    const form = container.querySelector("form");
    const email = container.querySelector<HTMLInputElement>("#lead-email");
    const consent = container.querySelector<HTMLInputElement>(
      'input[name="consent"]',
    );
    if (!form || !email || !consent) {
      throw new Error("The lead form is incomplete.");
    }
    email.value = "person@example.test";
    consent.checked = true;

    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    expect(container.textContent).toContain(
      "We could not confirm whether this request was saved or emailed",
    );
  });
});
