import { afterEach, describe, expect, it, vi } from "vitest";

import type { AuditResult } from "./types";

const originalGeminiApiKey = process.env.GEMINI_API_KEY;

function auditResult(): AuditResult {
  return {
    id: "film-1",
    title: "Fallback Film",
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
    score: 46,
    issues: [
      {
        code: "missing-subtitles",
        title: "Subtitles missing",
        severity: "critical",
        detail: "Captions are missing.",
        recommendation: "Attach subtitle tracks before release.",
      },
    ],
    issueCount: 1,
    criticalIssueCount: 1,
    warningIssueCount: 0,
    healthLabel: "",
    primaryRecommendation: "Attach subtitle tracks before release.",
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

afterEach(() => {
  process.env.GEMINI_API_KEY = originalGeminiApiKey;
  vi.resetModules();
});

describe("generateAiReview", () => {
  it("uses heuristic fallback when Gemini is not configured", async () => {
    delete process.env.GEMINI_API_KEY;
    vi.resetModules();

    const { generateAiReview } = await import("./gemini");
    const review = await generateAiReview([auditResult()]);

    expect(review.modeUsed).toBe("heuristic");
    expect(review.providerNote).toBe("Gemini API key is missing.");
    expect(review.spotlight[0]?.title).toBe("Fallback Film");
  });
});
