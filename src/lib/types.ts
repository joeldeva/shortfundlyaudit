export type DataMode = "mock" | "live";
export type LiveScope = "public" | "admin";
export type ContentSource =
  | "recent"
  | "trending"
  | "toprated"
  | "most_viewed"
  | "most_liked";
export type AuditSeverity = "critical" | "warning" | "healthy";

export interface MediaItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  views: number;
  durationMinutes: number | null;
  owner: string;
  category: string;
  language: string;
  sourceLabel: string;
  publishedAt: string;
  hasSubtitles: boolean;
  hasCast: boolean;
}

export interface AuditIssue {
  code: string;
  title: string;
  severity: AuditSeverity;
  detail: string;
  recommendation: string;
}

export interface AuditResult extends MediaItem {
  score: number;
  issues: AuditIssue[];
  healthLabel: string;
  primaryRecommendation: string;
  secondaryRecommendation: string;
  durationLabel: string;
  viewsLabel: string;
}

export interface DashboardSummary {
  totalTitles: number;
  averageScore: number;
  flaggedTitles: number;
  readyToPublish: number;
  issueMix: Record<Exclude<AuditSeverity, "healthy">, number>;
  topFindings: Array<{
    code: string;
    title: string;
    severity: AuditSeverity;
    affectedTitles: number;
  }>;
}

export interface AiReview {
  modeUsed: "gemini" | "heuristic";
  model: string | null;
  headline: string;
  summary: string;
  actions: string[];
  spotlight: Array<{
    title: string;
    note: string;
  }>;
}

export interface DashboardData {
  requestedMode: DataMode;
  modeUsed: DataMode;
  scope: LiveScope;
  source: ContentSource;
  sourceLabel: string;
  endpointLabel: string;
  integrationMessage: string | null;
  auditResults: AuditResult[];
  summary: DashboardSummary;
  aiReview: AiReview;
}
