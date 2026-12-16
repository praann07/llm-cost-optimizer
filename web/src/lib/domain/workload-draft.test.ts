import { describe, expect, it } from "vitest";
import {
  createInitialWorkloadDraft,
  decodeStoredWorkloadDraft,
  validateWorkloadDraft,
} from "@/lib/domain/workload-draft";

describe("workload draft", () => {
  it("creates one empty, catalog-backed line for a new draft", () => {
    const draft = createInitialWorkloadDraft();

    expect(draft.lines).toHaveLength(1);
    expect(draft.lines[0].providerId).toBe("openai");
    expect(draft.lines[0].requestsPerMonth).toBe("");
  });

  it("restores only versioned drafts with the expected shape", () => {
    const draft = createInitialWorkloadDraft();

    expect(decodeStoredWorkloadDraft(JSON.stringify(draft))).toEqual({
      status: "valid",
      draft,
    });
    expect(decodeStoredWorkloadDraft("{not json")).toEqual({
      status: "invalid-json",
    });
    expect(decodeStoredWorkloadDraft('{"version":2}')).toEqual({
      status: "invalid-shape",
    });
  });

  it("converts percentages to shares and excludes the private draft note", () => {
    const draft = createInitialWorkloadDraft();
    draft.description = "We run a support bot with long system prompts.";
    draft.lines[0] = {
      ...draft.lines[0],
      requestsPerMonth: "40000",
      inputTokensPerRequest: "1200",
      outputTokensPerRequest: "300",
      repeatedPrefixPercent: "25",
      batchEligiblePercent: "12.5",
    };

    const result = validateWorkloadDraft(draft);

    expect(result.success).toBe(true);
    if (!result.success) {
      throw new Error("Expected the complete draft to validate.");
    }
    expect(result.workload.lines[0]).toMatchObject({
      requestsPerMonth: 40_000,
      inputTokensPerRequest: 1_200,
      outputTokensPerRequest: 300,
      repeatedPrefixShare: 0.25,
      batchEligibleShare: 0.125,
    });
    expect(result.workload).not.toHaveProperty("description");
  });

  it("reports missing, non-numeric, negative, and out-of-range values", () => {
    const draft = createInitialWorkloadDraft();
    draft.lines[0] = {
      ...draft.lines[0],
      requestsPerMonth: "many",
      inputTokensPerRequest: "",
      outputTokensPerRequest: "-3",
      repeatedPrefixPercent: "101",
    };

    const result = validateWorkloadDraft(draft);

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error("Expected incomplete numeric fields to fail validation.");
    }
    expect(result.errors).toHaveLength(4);
    expect(result.errors).toContain(
      "Line 1: enter a valid requests per month.",
    );
    expect(result.errors).toContain(
      "Line 1: average output tokens per request must be a non-negative whole number within the supported range.",
    );
    expect(result.errors).toContain(
      "Line 1: repeated input prefix must be from 0% to 100%.",
    );
  });
});
