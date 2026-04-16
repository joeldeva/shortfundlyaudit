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
  updatedAt?: string;
  availableUntil?: string;
  scheduledReleaseAt?: string;
  hasSubtitles: boolean;
  hasCast: boolean;
  feedRank?: number;
  slug?: string;
  websiteUrl?: string;
  previewUrl?: string;
  downloadUrl?: string;
  mediaId?: string;
  likes?: number;
  interested?: number;
  shares?: number;
  voteCount?: number;
  certificate?: string;
  ageRating?: string;
  releaseMode?: string;
  ticketPrice?: number | null;
  teaserUrl?: string;
  tags?: string[];
  highestQualityLabel?: string;
  highestQualityHeight?: number | null;
  hasTrailer?: boolean;
  hasDownload?: boolean;
  isAwarded?: boolean;
  isUpcoming?: boolean;
  isPromoted?: boolean;
  visibleOnWeb?: boolean;
  visibleOnAndroid?: boolean;
  visibleOnIos?: boolean;
  isOttLive?: boolean;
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
  issueCount: number;
  criticalIssueCount: number;
  warningIssueCount: number;
  healthLabel: string;
  primaryRecommendation: string;
  secondaryRecommendation: string;
  durationLabel: string;
  viewsLabel: string;
  publishedLabel: string;
  updatedLabel: string;
  releaseModeLabel: string;
  ticketPriceLabel: string;
  engagementLabel: string;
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
  providerNote?: string | null;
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
  connectionLabel: string;
  liveSourceKind: "none" | "primary" | "fallback";
  integrationMessage: string | null;
  auditResults: AuditResult[];
  summary: DashboardSummary;
  aiReview: AiReview;
}
