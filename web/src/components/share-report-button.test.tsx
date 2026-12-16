// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShareReportButton } from "@/components/share-report-button";
import type { Workload } from "@/lib/domain/workload";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

const workload: Workload = {
  lines: [
    {
      id: "line-1",
      providerId: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 1_000,
      inputTokensPerRequest: 1_000,
      outputTokensPerRequest: 1_000,
      taskType: "chat",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    },
  ],
};

describe("ShareReportButton", () => {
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

  it("creates a link only after the visitor explicitly asks to share", async () => {
    const id = "c".repeat(64);
    let requestBody = "";
    const fetcher = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        expect(String(input)).toBe("/api/reports");
        requestBody = String(init?.body);
        return Response.json({ id, href: `/r/${id}` }, { status: 201 });
      },
    );
    vi.stubGlobal("fetch", fetcher);

    await act(async () => root.render(<ShareReportButton workload={workload} />));

    expect(fetcher).not.toHaveBeenCalled();
    expect(container.querySelector("#lead-email")).toBeNull();
    const createButton = container.querySelector("button");
    expect(createButton?.textContent).toBe("Create public share link");
    if (!createButton) {
      throw new Error("The create-share button is missing.");
    }
    await act(async () => createButton.click());

    expect(fetcher).toHaveBeenCalledOnce();
    expect(JSON.parse(requestBody)).toEqual({ workload });
    expect(container.querySelector("a")?.getAttribute("href")).toBe(`/r/${id}`);
    expect(container.textContent).toContain("not contact details");
    expect(container.querySelector("#lead-email")).not.toBeNull();
  });

  it("surfaces report-save failures without clearing the current estimate", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({}, { status: 503 })));

    await act(async () => root.render(<ShareReportButton workload={workload} />));
    await act(async () => container.querySelector("button")?.click());

    expect(container.textContent).toContain("Could not save the report");
    expect(container.textContent).toContain("still available in this browser");
  });
});
