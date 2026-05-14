import type { AuditIssue, AuditResult, MediaItem } from "@/lib/types";

function parseViews(value: number): string {
  return `${new Intl.NumberFormat("en-US").format(value)} views`;
}

function formatDate(value?: string): string {
  if (!value) {
    return "Unknown";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function durationLabel(value: number | null): string {
  return value ? `${value} min runtime` : "Runtime missing";
}

function scoreLabel(score: number): string {
  if (score >= 85) {
    return "Release ready with minor polish";
  }

  if (score >= 70) {
    return "Good base, but improve discoverability";
  }

  if (score >= 55) {
    return "Needs a metadata pass before launch";
  }

  return "High risk for release quality and discovery";
}

function releaseModeLabel(item: MediaItem): string {
  if (!item.releaseMode) {
    return "Mode not listed";
  }

  if (item.ticketPrice && item.ticketPrice > 0) {
    return `${item.releaseMode} · INR ${item.ticketPrice}`;
  }

  return item.releaseMode;
}

function engagementLabel(item: MediaItem): string {
  const parts = [
    item.views > 0 ? `${new Intl.NumberFormat("en-US").format(item.views)} views` : "",
    item.likes ? `${item.likes} likes` : "",
    item.interested ? `${item.interested} interested` : "",
    item.shares ? `${item.shares} shares` : "",
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" · ") : "No engagement signals yet";
}

function buildIssues(item: MediaItem): AuditIssue[] {
  const issues: AuditIssue[] = [];

  if (!item.thumbnail) {
    issues.push({
      code: "missing-thumbnail",
      title: "Poster missing",
      severity: "critical",
      detail: "The title does not expose a usable poster or thumbnail image.",
      recommendation: "Upload a poster in both portrait and landscape ratios.",
    });
  }

  if (!item.description || item.description.trim().length < 90) {
    issues.push({
      code: "weak-synopsis",
      title: "Synopsis too short",
      severity: item.description ? "warning" : "critical",
      detail: "Store listings and OTT recommendation rails need a fuller synopsis.",
      recommendation:
        "Expand the description to 90 to 140 characters with the hook, genre, and lead conflict.",
    });
  }

  if (!item.hasSubtitles) {
    issues.push({
      code: "missing-subtitles",
      title: "Subtitles missing",
      severity: "critical",
      detail: "Playback accessibility and multilingual reach are reduced without captions.",
      recommendation: "Attach subtitle tracks before publishing to OTT surfaces.",
    });
  }

  if (!item.category) {
    issues.push({
      code: "missing-category",
      title: "Genre metadata missing",
      severity: "warning",
      detail: "Discovery, filtering, and recommendation rules depend on category metadata.",
      recommendation: "Assign a primary genre and at least one secondary tag.",
    });
  }

  if (!item.hasCast) {
    issues.push({
      code: "missing-cast",
      title: "Cast details missing",
      severity: "warning",
      detail: "Cast metadata improves search ranking and release packaging.",
      recommendation: "Add the lead cast and director credits to the media record.",
    });
  }

  if (!item.owner) {
    issues.push({
      code: "missing-owner",
      title: "Artist profile weak",
      severity: "warning",
      detail: "The publishing profile is incomplete or absent.",
      recommendation: "Attach the creator or studio name to strengthen trust.",
    });
  }

  if (!item.durationMinutes) {
    issues.push({
      code: "missing-duration",
      title: "Runtime missing",
      severity: "warning",
      detail: "Runtime data is useful for UX and OTT listing consistency.",
      recommendation: "Set the exact runtime in minutes on the media item.",
    });
  }

  if (item.views < 1000) {
    issues.push({
      code: "low-engagement",
      title: "Low traction",
      severity: "warning",
      detail: "The title has low engagement, which may indicate packaging weakness.",
      recommendation: "Improve poster and synopsis quality before promoting this release.",
    });
  }

  if (issues.length === 0) {
    issues.push({
      code: "healthy-release",
      title: "Healthy release",
      severity: "healthy",
      detail: "The content package covers the key launch surfaces.",
      recommendation: "Keep this record as the benchmark template for new releases.",
    });
  }

  return issues;
}

export function auditMediaItem(item: MediaItem): AuditResult {
  // Rule-based audit scoring is v1 and can be made configurable with Shortfundly rules later.
  const issues = buildIssues(item);
  const criticalIssueCount = issues.filter((issue) => issue.severity === "critical").length;
  const warningIssueCount = issues.filter((issue) => issue.severity === "warning").length;
  const actionableIssues = issues.filter((issue) => issue.severity !== "healthy");

  const score = Math.max(
    28,
    Math.min(
      100,
      100 -
        issues.reduce((total, issue) => {
          if (issue.code === "healthy-release") {
            return total;
          }

          return total + (issue.severity === "critical" ? 18 : 8);
        }, 0),
    ),
  );

  const primary = actionableIssues[0]?.recommendation ?? issues[0].recommendation;
  const secondary =
    actionableIssues[1]?.recommendation ??
    "Use this title as a reference template when new films are onboarded.";

  return {
    ...item,
    score,
    issues,
    issueCount: actionableIssues.length,
    criticalIssueCount,
    warningIssueCount,
    healthLabel: scoreLabel(score),
    primaryRecommendation: primary,
    secondaryRecommendation: secondary,
    durationLabel: durationLabel(item.durationMinutes),
    viewsLabel: parseViews(item.views),
    publishedLabel: formatDate(item.publishedAt),
    updatedLabel: formatDate(item.updatedAt),
    releaseModeLabel: releaseModeLabel(item),
    ticketPriceLabel:
      item.ticketPrice && item.ticketPrice > 0 ? `INR ${item.ticketPrice}` : "No ticket price",
    engagementLabel: engagementLabel(item),
  };
}
