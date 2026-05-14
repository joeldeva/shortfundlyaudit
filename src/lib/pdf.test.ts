import { describe, expect, it } from "vitest";

import { getLowestScoringResults } from "./pdf";
import type { AuditResult } from "./types";

function result(id: string, score: number): AuditResult {
  return {
    id,
    title: id,
    description: "",
    thumbnail: "",
    views: 0,
    durationMinutes: null,
    owner: "",
    category: "",
    language: "",
    sourceLabel: "",
    publishedAt: "",
    hasSubtitles: false,
    hasCast: false,
    score,
    issues: [],
    issueCount: 0,
    criticalIssueCount: 0,
    warningIssueCount: 0,
    healthLabel: "",
    primaryRecommendation: "",
    secondaryRecommendation: "",
    durationLabel: "",
    viewsLabel: "",
    publishedLabel: "",
    updatedLabel: "",
    releaseModeLabel: "",
    ticketPriceLabel: "",
    engagementLabel: "",
  };
}

describe("getLowestScoringResults", () => {
  it("returns the five lowest scores in ascending order", () => {
    const rows = [
      result("score-90", 90),
      result("score-20", 20),
      result("score-55", 55),
      result("score-40", 40),
      result("score-70", 70),
      result("score-10", 10),
    ];

    expect(getLowestScoringResults(rows).map((row) => row.score)).toEqual([10, 20, 40, 55, 70]);
  });
});
