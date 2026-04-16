import type { ContentSource, DataMode } from "@/lib/types";

const allowedSources: ContentSource[] = [
  "recent",
  "trending",
  "toprated",
  "most_viewed",
  "most_liked",
];

export function pickFirst(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseMode(value: string | string[] | undefined): DataMode {
  const first = pickFirst(value);
  if (!first) {
    return "live";
  }

  return first === "live" ? "live" : "mock";
}

export function parseSource(value: string | string[] | undefined): ContentSource {
  const first = pickFirst(value);
  return allowedSources.includes(first as ContentSource)
    ? (first as ContentSource)
    : "recent";
}
