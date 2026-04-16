const DEFAULT_BASE_URL = "https://sfapi.shortfundly.com";
const DEFAULT_FEED_PATH = "film";
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;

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

function normalizePublicBase(value) {
  const trimmed = typeof value === "string" ? value.trim() : "";

  if (!trimmed || /^https?:\/\/api\.shortfundly\.com\/?$/i.test(trimmed)) {
    return "https://sfapi.shortfundly.com";
  }

  return trimmed;
}

function toRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function readNestedString(value, key) {
  const record = toRecord(value);
  return record ? toString(record[key]) : "";
}

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    return !["", "0", "false", "null", "undefined"].includes(value.trim().toLowerCase());
  }
  return false;
}

function toDateValue(value) {
  const stringValue = toString(value);
  if (!stringValue) return 0;
  const parsed = Date.parse(stringValue);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildPublicPath(feedPath, page, pageSize) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(pageSize),
  });
  return `${String(feedPath).replace(/^\//, "")}?${params.toString()}`;
}

function pickPrimaryImage(raw) {
  const poster = toString(raw.poster);
  const thumb = toString(raw.thumb);

  if (poster && !poster.includes("width=undefined")) return poster;
  if (thumb && !thumb.includes("width=undefined")) return thumb;

  return poster || thumb || toString(raw.thumbnail) || toString(raw.poster_url);
}

function normalizeMediaItem(raw, sourceLabel) {
  const sourceTracks = Array.isArray(raw.sources) ? raw.sources : [];
  const castList = Array.isArray(raw.casts) ? raw.casts : Array.isArray(raw.cast) ? raw.cast : [];

  return {
    id: toString(raw.id) || toString(raw._id) || "unknown-id",
    title: toString(raw.title) || toString(raw.name) || "Untitled release",
    description:
      toString(raw.description) ||
      toString(raw.synopsis) ||
      toString(raw.short_description),
    thumbnail: pickPrimaryImage(raw),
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
  };
}

function coerceResultList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.docs)) return payload.docs;
  return [];
}

function sortPublicFeed(items, source) {
  const clone = [...items];

  const score = (item) => {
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
  const baseUrl = normalizePublicBase(options?.baseUrl ?? DEFAULT_BASE_URL);
  const feedPath = options?.feedPath ?? DEFAULT_FEED_PATH;
  const page = Number.isFinite(options?.page) ? Math.max(1, options.page) : DEFAULT_PAGE;
  const pageSize = Number.isFinite(options?.pageSize)
    ? Math.max(1, options.pageSize)
    : DEFAULT_PAGE_SIZE;

  return {
    async fetchFeed(source = "recent") {
      const path = buildPublicPath(feedPath, page, pageSize);
      const headers = {
        "Content-Type": "application/json",
      };

      if (apiKey) {
        headers["X-API-KEY"] = apiKey;
      }

      const response = await fetch(`${baseUrl.replace(/\/$/, "")}/${path}`, {
        headers,
      });

      if (!response.ok) {
        throw new Error(`Shortfundly request failed with status ${response.status}`);
      }

      const payload = await response.json();
      return sortPublicFeed(coerceResultList(payload), source).map((entry) =>
        normalizeMediaItem(entry, String(source)),
      );
    },
    auditMediaItem,
    auditMediaLibrary,
  };
}
