import { auditMediaItem } from "@/lib/audit";
import { generateAiReview } from "@/lib/gemini";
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
}: {
  mode: DataMode;
  source: ContentSource;
}): Promise<DashboardData> {
  const requestedMode = mode;
  let modeUsed: DataMode = mode;
  let integrationMessage: string | null = null;
  let endpointLabel = "local mock dataset";
  let scope: DashboardData["scope"] = "public";
  let items = mockMediaItems;

  if (mode === "live") {
    try {
      const livePayload = await fetchShortfundlyMedia(source);
      items = livePayload.items.length > 0 ? livePayload.items : mockMediaItems;
      modeUsed = livePayload.items.length > 0 ? "live" : "mock";
      scope = livePayload.scope;
      endpointLabel = livePayload.endpointLabel;

      if (livePayload.items.length === 0) {
        integrationMessage =
          "The live endpoint returned no results, so mock content is being shown to keep the demo populated.";
      }
    } catch (error) {
      modeUsed = "mock";
      endpointLabel = "mock fallback";
      integrationMessage =
        error instanceof Error
          ? `${error.message} Mock data is active so the dashboard still works.`
          : "Live Shortfundly fetch failed. Mock data is active so the dashboard still works.";
    }
  }

  const auditResults = items
    .map((item) => auditMediaItem(item))
    .sort((left, right) => left.score - right.score);

  const issueSummary = summarizeIssues(auditResults);
  const aiReview = await generateAiReview(auditResults);

  return {
    requestedMode,
    modeUsed,
    scope,
    source,
    sourceLabel: sourceLabels[source],
    endpointLabel,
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
