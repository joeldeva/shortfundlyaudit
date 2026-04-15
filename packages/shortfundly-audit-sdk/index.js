const DEFAULT_BASE_URL = "http://api.shortfundly.com";

function toNumber(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function buildPublicPath(source, language = "all") {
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
      return language === "all"
        ? "film/recent_films?p=1"
        : `film/recent_${String(language).toLowerCase()}?p=1`;
  }
}

function normalizeMediaItem(raw, sourceLabel) {
  return {
    id: toString(raw.id) || toString(raw._id) || "unknown-id",
    title: toString(raw.title) || toString(raw.name) || "Untitled release",
    description:
      toString(raw.description) ||
      toString(raw.synopsis) ||
      toString(raw.short_description),
    thumbnail:
      toString(raw.thumb) ||
      toString(raw.thumbnail) ||
      toString(raw.poster) ||
      toString(raw.poster_url),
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

function coerceResultList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export function auditMediaItem(item) {
  const issues = [];

  if (!item.thumbnail) {
    issues.push({
      code: "missing-thumbnail",
      title: "Poster missing",
      severity: "critical",
      recommendation: "Upload a poster in both portrait and landscape ratios.",
    });
  }

  if (!item.description || item.description.trim().length < 90) {
    issues.push({
      code: "weak-synopsis",
      title: "Synopsis too short",
      severity: item.description ? "warning" : "critical",
      recommendation:
        "Expand the description to 90 to 140 characters with the hook, genre, and lead conflict.",
    });
  }

  if (!item.hasSubtitles) {
    issues.push({
      code: "missing-subtitles",
      title: "Subtitles missing",
      severity: "critical",
      recommendation: "Attach subtitle tracks before publishing to OTT surfaces.",
    });
  }

  if (!item.category) {
    issues.push({
      code: "missing-category",
      title: "Genre metadata missing",
      severity: "warning",
      recommendation: "Assign a primary genre and at least one secondary tag.",
    });
  }

  if (!item.hasCast) {
    issues.push({
      code: "missing-cast",
      title: "Cast details missing",
      severity: "warning",
      recommendation: "Add the lead cast and director credits to the media record.",
    });
  }

  if (!item.owner) {
    issues.push({
      code: "missing-owner",
      title: "Artist profile weak",
      severity: "warning",
      recommendation: "Attach the creator or studio name to strengthen trust.",
    });
  }

  if (!item.durationMinutes) {
    issues.push({
      code: "missing-duration",
      title: "Runtime missing",
      severity: "warning",
      recommendation: "Set the exact runtime in minutes on the media item.",
    });
  }

  if (item.views < 1000) {
    issues.push({
      code: "low-engagement",
      title: "Low traction",
      severity: "warning",
      recommendation: "Improve poster and synopsis quality before promoting this release.",
    });
  }

  if (issues.length === 0) {
    issues.push({
      code: "healthy-release",
      title: "Healthy release",
      severity: "healthy",
      recommendation: "Keep this record as the benchmark template for new releases.",
    });
  }

  const score = Math.max(
    28,
    Math.min(
      100,
      100 -
        issues.reduce((total, issue) => {
          if (issue.code === "healthy-release") return total;
          return total + (issue.severity === "critical" ? 18 : 8);
        }, 0),
    ),
  );

  return {
    ...item,
    score,
    issues,
  };
}

export function auditMediaLibrary(items) {
  return items.map(auditMediaItem).sort((left, right) => left.score - right.score);
}

export function createShortfundlyClient(options) {
  const apiKey = options?.apiKey;
  const baseUrl = options?.baseUrl ?? DEFAULT_BASE_URL;
  const language = options?.language ?? "all";

  return {
    async fetchFeed(source = "recent") {
      if (!apiKey) {
        throw new Error("apiKey is required");
      }

      const path = buildPublicPath(source, language);
      const response = await fetch(`${baseUrl.replace(/\/$/, "")}/${path}`, {
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Shortfundly request failed with status ${response.status}`);
      }

      const payload = await response.json();
      return coerceResultList(payload).map((entry) =>
        normalizeMediaItem(entry, String(source)),
      );
    },
    auditMediaItem,
    auditMediaLibrary,
  };
}
