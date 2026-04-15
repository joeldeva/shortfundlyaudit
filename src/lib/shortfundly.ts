import type { ContentSource, LiveScope, MediaItem } from "@/lib/types";

const publicApiBase =
  process.env.SHORTFUNDLY_PUBLIC_API_BASE ?? "http://api.shortfundly.com";
const publicApiKey = process.env.SHORTFUNDLY_PUBLIC_API_KEY;

const adminApiBase =
  process.env.SHORTFUNDLY_ADMIN_API_BASE ?? "https://sfapi.shortfundly.com";
const adminApiKey = process.env.SHORTFUNDLY_ADMIN_API_KEY;
const adminBearerToken = process.env.SHORTFUNDLY_ADMIN_BEARER_TOKEN;
const adminMediaPath = process.env.SHORTFUNDLY_ADMIN_MEDIA_PATH ?? "film/admin";
const integrationScope: LiveScope =
  process.env.SHORTFUNDLY_INTEGRATION_SCOPE === "admin" ? "admin" : "public";
const publicLanguage = process.env.SHORTFUNDLY_PUBLIC_LANGUAGE ?? "all";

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

function toString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function buildPublicPath(source: ContentSource): string {
  switch (source) {
    case "trending":
      return "film/trending_films?p=1";
    case "toprated":
      return "film/toprated?p=1";
    case "most_viewed":
      return "film/most_viewed?p=1";
    case "most_liked":
      return "film/most_liked?p=1";
    case "recent":
    default:
      return publicLanguage === "all"
        ? "film/recent_films?p=1"
        : `film/recent_${publicLanguage.toLowerCase()}?p=1`;
  }
}

function normalizeMediaItem(raw: Record<string, unknown>, sourceLabel: string): MediaItem {
  const description =
    toString(raw.description) ||
    toString(raw.synopsis) ||
    toString(raw.short_description);
  const title = toString(raw.title) || toString(raw.name) || "Untitled release";
  const thumbnail =
    toString(raw.thumb) ||
    toString(raw.thumbnail) ||
    toString(raw.poster) ||
    toString(raw.poster_url);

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
      toString(raw.owner) ||
      toString(raw.artist) ||
      toString(raw.creator) ||
      toString(raw.username),
    category:
      toString(raw.category) || toString(raw.cat_name) || toString(raw.genre),
    language: toString(raw.language) || toString(raw.region_name) || "Unknown",
    sourceLabel,
    publishedAt: toString(raw.date) || toString(raw.created_at) || "Unknown",
    hasSubtitles:
      Boolean(raw.hasSubtitles) ||
      Boolean(raw.subtitle) ||
      Boolean(raw.subtitles) ||
      Boolean(raw.caption_url),
    hasCast: Boolean(raw.hasCast) || Boolean(raw.cast) || Boolean(raw.director),
  };
}

async function fetchJson(
  url: string,
  headers: Record<string, string>,
): Promise<Record<string, unknown> | Record<string, unknown>[]> {
  const response = await fetch(url, {
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Shortfundly API request failed (${response.status}). ${errorText.slice(0, 180)}`,
    );
  }

  return response.json() as Promise<Record<string, unknown> | Record<string, unknown>[]>;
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

  return [];
}

async function fetchPublicMedia(source: ContentSource) {
  if (!publicApiKey) {
    throw new Error(
      "Missing SHORTFUNDLY_PUBLIC_API_KEY. Set it in your environment to use live public Shortfundly data.",
    );
  }

  const path = buildPublicPath(source);
  const endpoint = `${publicApiBase.replace(/\/$/, "")}/${path}`;
  const payload = await fetchJson(endpoint, {
    "Content-Type": "application/json",
    "X-API-KEY": publicApiKey,
  });

  return {
    scope: "public" as const,
    endpointLabel: path,
    items: coerceResultList(payload).map((item) =>
      normalizeMediaItem(item, source.replace("_", " ")),
    ),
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
    items: coerceResultList(payload).map((item) => normalizeMediaItem(item, "Admin media")),
  };
}

export async function fetchShortfundlyMedia(source: ContentSource): Promise<{
  items: MediaItem[];
  scope: LiveScope;
  endpointLabel: string;
}> {
  if (integrationScope === "admin") {
    return fetchAdminMedia(source);
  }

  return fetchPublicMedia(source);
}
