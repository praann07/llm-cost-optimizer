import { describe, expect, it } from "vitest";
import {
  countWords,
  findSubmissionIssues,
  getDistinctCommitDays,
} from "./check-submission.mjs";

describe("submission checker helpers", () => {
  it("counts the landing subheadline's space-separated words consistently", () => {
    expect(
      countWords(
        "Compare your current workload with sourced model, caching, batching, and routing scenarios, then review every assumption before acting.",
      ),
    ).toBe(18);
  });

  it("counts only unique commit dates inside the assignment window", () => {
    expect(
      getDistinctCommitDays([
        "2026-12-15",
        "2026-12-16",
        "2026-12-16",
        "2026-12-20",
        "2026-12-22",
      ]),
    ).toEqual(["2026-12-16", "2026-12-20"]);
  });

  it("reports missing required files instead of treating an empty folder as ready", () => {
    const issues = findSubmissionIssues("missing-submission-fixture", []);

    expect(issues).toContain("Missing required file: README.md.");
    expect(issues).toContain("Missing required file: .github/workflows/ci.yml.");
    expect(
      issues.some((issue) => issue.includes("5 distinct days")),
    ).toBe(true);
  });
});
