import type { ContentSource, LiveScope, MediaItem } from "@/lib/types";

const publicApiBase = normalizePublicBase(process.env.SHORTFUNDLY_PUBLIC_API_BASE);
const publicApiKey = process.env.SHORTFUNDLY_PUBLIC_API_KEY;
const publicFeedPath = process.env.SHORTFUNDLY_PUBLIC_FEED_PATH ?? "film";
const publicPage = Math.max(1, Number.parseInt(process.env.SHORTFUNDLY_PUBLIC_PAGE ?? "1", 10));
const publicPageSize = Math.max(
  1,
  Number.parseInt(process.env.SHORTFUNDLY_PUBLIC_PAGE_SIZE ?? "20", 10),
);

const adminApiBase =
  process.env.SHORTFUNDLY_ADMIN_API_BASE ?? "https://sfapi.shortfundly.com";
const adminApiKey = process.env.SHORTFUNDLY_ADMIN_API_KEY;
const adminBearerToken = process.env.SHORTFUNDLY_ADMIN_BEARER_TOKEN;
const adminMediaPath = process.env.SHORTFUNDLY_ADMIN_MEDIA_PATH ?? "film/admin";
const integrationScope: LiveScope =
  process.env.SHORTFUNDLY_INTEGRATION_SCOPE === "admin" ? "admin" : "public";
const DEFAULT_API_TIMEOUT_MS = 10_000;

function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function normalizePublicBase(value: string | undefined): string {
  const trimmed = value?.trim();

  if (!trimmed || /^https?:\/\/api\.shortfundly\.com\/?$/i.test(trimmed)) {
    return "https://sfapi.shortfundly.com";
  }

  return trimmed;
}

function toString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readNestedString(value: unknown, key: string): string {
  const record = toRecord(value);
  return record ? toString(record[key]) : "";
}

function toBoolean(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    return !["", "0", "false", "null", "undefined"].includes(value.trim().toLowerCase());
  }

  return false;
}

function toDateValue(value: unknown): number {
  const stringValue = toString(value);
  if (!stringValue) {
    return 0;
  }

  const parsed = Date.parse(stringValue);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildPublicPath(): string {
  const params = new URLSearchParams({
    page: String(publicPage),
    limit: String(publicPageSize),
  });

  return `${publicFeedPath.replace(/^\//, "")}?${params.toString()}`;
}

function pickPrimaryImage(raw: Record<string, unknown>): string {
  const poster = toString(raw.poster);
  const thumb = toString(raw.thumb);

  if (poster && !poster.includes("width=undefined")) {
    return poster;
  }

  if (thumb && !thumb.includes("width=undefined")) {
    return thumb;
  }

  return poster || thumb || toString(raw.thumbnail) || toString(raw.poster_url);
}

function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((entry) => toString(entry))
      .filter(Boolean);
  }

  const raw = toString(value);
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function findHighestVideoTrack(sourceTracks: unknown[]): {
  label: string;
  height: number | null;
} {
  const videoTracks = sourceTracks
    .map((track) => toRecord(track))
    .filter((track): track is Record<string, unknown> => Boolean(track))
    .filter((track) => /video/i.test(toString(track.type)));

  if (videoTracks.length === 0) {
    return { label: "", height: null };
  }

  const bestTrack = [...videoTracks].sort(
    (left, right) => toNumber(right.height) - toNumber(left.height),
  )[0];

  return {
    label: toString(bestTrack.label) || (toNumber(bestTrack.height) ? `${toNumber(bestTrack.height)}p` : ""),
    height: toNumber(bestTrack.height) || null,
  };
}

function buildWebsiteUrl(slug: string): string {
  return slug ? `https://web.shortfundly.com/short-films/${slug}` : "";
}

function normalizeMediaItem(
  raw: Record<string, unknown>,
  sourceLabel: string,
  feedRank?: number,
): MediaItem {
  const description =
    toString(raw.description) ||
    toString(raw.synopsis) ||
    toString(raw.short_description);
  const title = toString(raw.title) || toString(raw.name) || "Untitled release";
  const thumbnail = pickPrimaryImage(raw);
  const sourceTracks = Array.isArray(raw.sources) ? raw.sources : [];
  const castList = Array.isArray(raw.casts) ? raw.casts : Array.isArray(raw.cast) ? raw.cast : [];
  const slug = toString(raw.slug);
  const highestVideoTrack = findHighestVideoTrack(sourceTracks);

  return {
    id: toString(raw.id) || toString(raw._id) || title.toLowerCase().replace(/\s+/g, "-"),
    title,
    description,
    thumbnail,
    views: toNumber(raw.views),
    durationMinutes:
      toNumber(raw.duration) > 0
        ? Math.round(toNumber(raw.duration))
        : toNumber(raw.runtime) > 0
          ? Math.round(toNumber(raw.runtime))
          : null,
    owner:
      readNestedString(raw.user, "name") ||
      toString(raw.owner) ||
      toString(raw.artist) ||
      toString(raw.creator) ||
      toString(raw.username),
    category:
      readNestedString(raw.category, "name") ||
      toString(raw.category) ||
      toString(raw.cat_name) ||
      toString(raw.genre),
    language:
      readNestedString(raw.region, "name") ||
      toString(raw.language) ||
      toString(raw.region_name) ||
      "Unknown",
    sourceLabel,
    publishedAt:
      toString(raw.available_from) ||
      toString(raw.pubdate) ||
      toString(raw.updatedAt) ||
      toString(raw.date) ||
      toString(raw.created_at) ||
      "Unknown",
    updatedAt: toString(raw.updatedAt) || toString(raw.created_at),
    availableUntil: toString(raw.available_untill),
    scheduledReleaseAt: toString(raw.scheduled_release_datetime),
    hasSubtitles:
      toBoolean(raw.hasSubtitles) ||
      toBoolean(raw.subtitle) ||
      toBoolean(raw.subtitles) ||
      toBoolean(raw.caption_url) ||
      sourceTracks.some((track) => /vtt|srt|subtitle|caption/i.test(toString(toRecord(track)?.type))),
    hasCast:
      toBoolean(raw.hasCast) ||
      castList.length > 0 ||
      toBoolean(raw.cast) ||
      toBoolean(raw.director),
    feedRank,
    slug,
    websiteUrl: buildWebsiteUrl(slug),
    previewUrl: toString(raw.source),
    downloadUrl: toString(raw.downloadurl),
    mediaId: toString(raw.mediaId),
    likes: toNumber(raw.liked),
    interested: toNumber(raw.interested),
    shares: toNumber(raw.sharecount),
    voteCount: toNumber(raw.mediaVoteCount),
    certificate: toString(raw.certify),
    ageRating: toString(raw.age),
    releaseMode: toString(raw.release_mode),
    ticketPrice: toNumber(raw.ticket_price) || toNumber(raw.release_pay) || null,
    teaserUrl: toString(raw.teaser_url),
    tags: parseTags(raw.tags),
    highestQualityLabel: highestVideoTrack.label,
    highestQualityHeight: highestVideoTrack.height,
    hasTrailer: Boolean(toString(raw.teaser_url)),
    hasDownload: Boolean(toString(raw.downloadurl)),
    isAwarded: toBoolean(raw.is_awarded),
    isUpcoming: toBoolean(raw.is_upcoming),
    isPromoted: toBoolean(raw.is_promote),
    visibleOnWeb: toBoolean(raw.visiblesubscription_web),
    visibleOnAndroid: toBoolean(raw.androidview),
    visibleOnIos: toBoolean(raw.iosview),
    isOttLive: toBoolean(raw.is_ott_play_live),
  };
}

async function fetchJson(
  url: string,
  headers: Record<string, string>,
  timeoutMs = DEFAULT_API_TIMEOUT_MS,
): Promise<Record<string, unknown> | Record<string, unknown>[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      headers,
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Shortfundly API request failed (${response.status}). ${errorText.slice(0, 180)}`,
      );
    }

    return response.json() as Promise<Record<string, unknown> | Record<string, unknown>[]>;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`Shortfundly API request timed out after ${timeoutMs / 1000} seconds.`);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function coerceResultList(
  payload: Record<string, unknown> | Record<string, unknown>[],
): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload.results)) {
    return payload.results as Record<string, unknown>[];
  }

  if (Array.isArray(payload.data)) {
    return payload.data as Record<string, unknown>[];
  }

  if (Array.isArray(payload.docs)) {
    return payload.docs as Record<string, unknown>[];
  }

  return [];
}

function sortPublicFeed(
  items: Record<string, unknown>[],
  source: ContentSource,
): Record<string, unknown>[] {
  const clone = [...items];

  // Public feed ranking is derived from available metadata until official ranking endpoints exist.
  const score = (item: Record<string, unknown>) => {
    const views = toNumber(item.views);
    const likes = toNumber(item.liked);
    const interested = toNumber(item.interested);
    const votes = toNumber(item.mediaVoteCount);
    const dislikes = toNumber(item.disliked);
    const promoted = toNumber(item.is_promote);
    const awarded = toNumber(item.is_awarded);
    const recentness =
      toDateValue(item.available_from) || toDateValue(item.pubdate) || toDateValue(item.updatedAt);

    switch (source) {
      case "most_viewed":
        return views * 100 + interested;
      case "most_liked":
        return likes * 100 + votes * 5 + interested;
      case "toprated":
        return likes * 120 + votes * 8 - dislikes * 30 + awarded * 40 + interested * 0.4;
      case "trending":
        return (
          views * 25 +
          likes * 120 +
          interested * 4 +
          votes * 8 +
          promoted * 120 +
          recentness / 1_000_000_000_000
        );
      case "recent":
      default:
        return recentness;
    }
  };

  return clone.sort((left, right) => score(right) - score(left));
}

async function fetchPublicMedia(source: ContentSource) {
  const path = buildPublicPath();
  const endpoint = `${publicApiBase.replace(/\/$/, "")}/${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (publicApiKey) {
    headers["X-API-KEY"] = publicApiKey;
  }

  const payload = (await fetchJson(endpoint, headers)) as Record<string, unknown>;
  const docs = sortPublicFeed(coerceResultList(payload), source);

  return {
    scope: "public" as const,
    endpointLabel: path,
    connectionLabel: "Shortfundly open film feed",
    liveSourceKind: "primary" as const,
    items: docs.map((item, index) =>
      normalizeMediaItem(item, source.replace("_", " "), index + 1),
    ),
    meta: {
      loadedCount: docs.length,
      totalDocs: toNumber(payload.totalDocs),
      page: Math.max(1, toNumber(payload.page)),
      totalPages: Math.max(1, toNumber(payload.totalPages)),
      limit: Math.max(1, toNumber(payload.limit)),
    },
  };
}

async function fetchAdminMedia(source: ContentSource) {
  if (!adminApiKey || !adminBearerToken) {
    throw new Error(
      "Missing SHORTFUNDLY_ADMIN_API_KEY or SHORTFUNDLY_ADMIN_BEARER_TOKEN. Admin mode needs both values.",
    );
  }

  const basePath = adminMediaPath.replace(/^\//, "");
  const path =
    source === "recent" ? basePath : `${basePath}?source=${encodeURIComponent(source)}`;
  const endpoint = `${adminApiBase.replace(/\/$/, "")}/${path}`;
  const payload = await fetchJson(endpoint, {
    "Content-Type": "application/json",
    "x-api-key": adminApiKey,
    Authorization: `Bearer ${adminBearerToken}`,
  });

  return {
    scope: "admin" as const,
    endpointLabel: path,
    connectionLabel: "Authenticated admin API",
    liveSourceKind: "primary" as const,
    items: coerceResultList(payload).map((item, index) =>
      normalizeMediaItem(item, "Admin media", index + 1),
    ),
  };
}

export async function fetchShortfundlyMedia(source: ContentSource): Promise<{
  items: MediaItem[];
  scope: LiveScope;
  endpointLabel: string;
  connectionLabel: string;
  liveSourceKind: "primary" | "fallback";
  meta?: {
    loadedCount: number;
    totalDocs: number;
    page: number;
    totalPages: number;
    limit: number;
  };
}> {
  if (integrationScope === "admin") {
    const adminPayload = await fetchAdminMedia(source);
    return {
      ...adminPayload,
      connectionLabel: "Authenticated admin API",
      liveSourceKind: "primary",
    };
  }

  return fetchPublicMedia(source);
}
