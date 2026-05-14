import { describe, expect, it } from "vitest";

import { auditMediaItem } from "./audit";
import type { MediaItem } from "./types";

function mediaItem(overrides: Partial<MediaItem> = {}): MediaItem {
  return {
    id: "film-1",
    title: "Review Film",
    description:
      "A complete festival short with a strong premise, clear genre signals, and enough context for discovery.",
    thumbnail: "https://example.com/poster.jpg",
    views: 2500,
    durationMinutes: 18,
    owner: "Shortfundly Studio",
    category: "Drama",
    language: "Tamil",
    sourceLabel: "Recent uploads",
    publishedAt: "2026-01-01",
    hasSubtitles: true,
    hasCast: true,
    ...overrides,
  };
}

describe("auditMediaItem", () => {
  it("keeps complete releases at a healthy score", () => {
    const result = auditMediaItem(mediaItem());

    expect(result.score).toBe(100);
    expect(result.issueCount).toBe(0);
    expect(result.issues[0]?.code).toBe("healthy-release");
  });

  it("penalizes missing launch metadata and subtitles", () => {
    const result = auditMediaItem(
      mediaItem({
        description: "",
        thumbnail: "",
        views: 10,
        durationMinutes: null,
        owner: "",
        category: "",
        hasSubtitles: false,
        hasCast: false,
      }),
    );

    expect(result.score).toBeLessThan(60);
    expect(result.criticalIssueCount).toBe(3);
    expect(result.issues.map((issue) => issue.code)).toContain("missing-subtitles");
  });
});
