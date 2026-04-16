import { auditMediaItem } from "@/lib/audit";
import { generateAiReview, generateHeuristicAiReview } from "@/lib/gemini";
import { mockMediaItems } from "@/lib/mock-data";
import { fetchShortfundlyMedia } from "@/lib/shortfundly";
import type {
  AuditIssue,
  AuditResult,
  ContentSource,
  DashboardData,
  DataMode,
} from "@/lib/types";

const sourceLabels: Record<ContentSource, string> = {
  recent: "Recent uploads",
  trending: "Trending films",
  toprated: "Top rated films",
  most_viewed: "Most viewed films",
  most_liked: "Most liked films",
};

function summarizeIssues(results: AuditResult[]) {
  const critical = results.reduce(
    (count, result) => count + result.issues.filter((issue) => issue.severity === "critical").length,
    0,
  );
  const warning = results.reduce(
    (count, result) => count + result.issues.filter((issue) => issue.severity === "warning").length,
    0,
  );

  const findingMap = new Map<
    string,
    { code: string; title: string; severity: AuditIssue["severity"]; affectedTitles: number }
  >();

  results.forEach((result) => {
    const uniqueCodes = new Set<string>();

    result.issues.forEach((issue) => {
      if (issue.severity === "healthy" || uniqueCodes.has(issue.code)) {
        return;
      }

      uniqueCodes.add(issue.code);

      const current = findingMap.get(issue.code);
      if (current) {
        current.affectedTitles += 1;
        return;
      }

      findingMap.set(issue.code, {
        code: issue.code,
        title: issue.title,
        severity: issue.severity,
        affectedTitles: 1,
      });
    });
  });

  return {
    critical,
    warning,
    topFindings: [...findingMap.values()]
      .sort((left, right) => right.affectedTitles - left.affectedTitles)
      .slice(0, 4),
  };
}

export async function getDashboardData({
  mode,
  source,
  aiMode = "full",
}: {
  mode: DataMode;
  source: ContentSource;
  aiMode?: "full" | "heuristic";
}): Promise<DashboardData> {
  const requestedMode = mode;
  let modeUsed: DataMode = mode;
  let integrationMessage: string | null = null;
  let endpointLabel = "local mock dataset";
  let connectionLabel = "Mock demo dataset";
  let liveSourceKind: DashboardData["liveSourceKind"] = "none";
  let scope: DashboardData["scope"] = "public";
  let items = mockMediaItems;

  if (mode === "live") {
    try {
      const livePayload = await fetchShortfundlyMedia(source);
      items = livePayload.items.length > 0 ? livePayload.items : mockMediaItems;
      modeUsed = livePayload.items.length > 0 ? "live" : "mock";
      scope = livePayload.scope;
      endpointLabel = livePayload.endpointLabel;
      connectionLabel = livePayload.connectionLabel;
      liveSourceKind = livePayload.liveSourceKind;

      if (livePayload.items.length === 0) {
        integrationMessage =
          "The live endpoint returned no results, so mock content is being shown to keep the demo populated.";
        connectionLabel = "Mock demo dataset";
        liveSourceKind = "none";
      } else if (livePayload.meta) {
        integrationMessage =
          source === "recent"
            ? `Loaded ${livePayload.meta.loadedCount} live titles from page ${livePayload.meta.page} of ${livePayload.meta.totalPages} (${livePayload.meta.totalDocs} total records) using the official Shortfundly open /film feed.`
            : `Loaded ${livePayload.meta.loadedCount} live titles from the official Shortfundly open /film feed and ranked them into the ${sourceLabels[source].toLowerCase()} view using live engagement metadata.`;
      } else {
        integrationMessage =
          source === "recent"
            ? `Loaded ${livePayload.items.length} live titles using the official Shortfundly feed.`
            : `Loaded ${livePayload.items.length} live titles and ranked them into the ${sourceLabels[source].toLowerCase()} view using feed metadata.`;
      }
    } catch (error) {
      modeUsed = "mock";
      endpointLabel = "mock fallback";
      connectionLabel = "Mock demo dataset";
      liveSourceKind = "none";
      integrationMessage =
        error instanceof Error
          ? `${error.message} Mock data is active so the dashboard still works.`
          : "Live Shortfundly fetch failed. Mock data is active so the dashboard still works.";
    }
  }

  const auditResults = items.map((item) => auditMediaItem(item));

  const issueSummary = summarizeIssues(auditResults);
  const aiReview =
    aiMode === "heuristic"
      ? generateHeuristicAiReview(auditResults)
      : await generateAiReview(auditResults);

  return {
    requestedMode,
    modeUsed,
    scope,
    source,
    sourceLabel: sourceLabels[source],
    endpointLabel,
    connectionLabel,
    liveSourceKind,
    integrationMessage,
    auditResults,
    aiReview,
    summary: {
      totalTitles: auditResults.length,
      averageScore:
        auditResults.length === 0
          ? 0
          : Math.round(
              auditResults.reduce((total, result) => total + result.score, 0) /
                auditResults.length,
            ),
      flaggedTitles: auditResults.filter((result) => result.score < 80).length,
      readyToPublish: auditResults.filter((result) => result.score >= 80).length,
      issueMix: {
        critical: issueSummary.critical,
        warning: issueSummary.warning,
      },
      topFindings: issueSummary.topFindings,
    },
  };
}
