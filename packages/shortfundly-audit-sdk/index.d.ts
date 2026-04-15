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
  recommendation: string;
}

export interface AuditResult extends MediaItem {
  score: number;
  issues: AuditIssue[];
}

export interface ShortfundlyClientOptions {
  apiKey: string;
  baseUrl?: string;
  language?: string;
}

export function auditMediaItem(item: MediaItem): AuditResult;
export function auditMediaLibrary(items: MediaItem[]): AuditResult[];
export function createShortfundlyClient(options: ShortfundlyClientOptions): {
  fetchFeed(source?: ContentSource): Promise<MediaItem[]>;
  auditMediaItem: typeof auditMediaItem;
  auditMediaLibrary: typeof auditMediaLibrary;
};
