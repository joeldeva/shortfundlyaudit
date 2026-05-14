import { GoogleGenAI } from "@google/genai";

import type { AiReview, AuditResult } from "@/lib/types";

const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

function pickWorstResults(results: AuditResult[]): AuditResult[] {
  return [...results].sort((left, right) => left.score - right.score).slice(0, 3);
}

function buildHeuristicReview(results: AuditResult[], providerNote?: string): AiReview {
  const worst = pickWorstResults(results);

  return {
    modeUsed: "heuristic",
    model: null,
    providerNote: providerNote ?? "Local audit engine",
    headline: "AI coach is in fallback mode",
    summary:
      providerNote
        ? `${providerNote} The release coach is using the local audit engine to surface the most important fixes.`
        : "Gemini credentials are not configured, so the release coach is using the local audit engine to surface the most important fixes.",
    actions: [
      "Upload missing posters in both portrait and landscape formats.",
      "Add subtitle tracks before pitching cross-device OTT release readiness.",
      "Expand short synopses so recommendation rails and search listings have stronger context.",
    ],
    spotlight: worst.map((item) => ({
      title: item.title,
      note:
        item.issues[0]?.recommendation ??
        "Use this title as a benchmark for stronger metadata packaging.",
    })),
  };
}

function extractJsonBlock(text: string): string {
  const fenced = text.match(/```json\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1);
  }

  return text.trim();
}

export function generateHeuristicAiReview(results: AuditResult[]): AiReview {
  return buildHeuristicReview(results);
}

export async function generateAiReview(results: AuditResult[]): Promise<AiReview> {
  if (!geminiApiKey) {
    return buildHeuristicReview(results, "Gemini API key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: geminiApiKey });
  const worst = pickWorstResults(results).map((item) => ({
    title: item.title,
    score: item.score,
    category: item.category || "Uncategorized",
    owner: item.owner || "Unknown artist",
    issues: item.issues.map((issue) => ({
      title: issue.title,
      severity: issue.severity,
      recommendation: issue.recommendation,
    })),
  }));

  const prompt = `
You are an OTT release optimization assistant for Shortfundly's filmmaker and distributor ecosystem.

Review these low-scoring media items and return only valid JSON with this exact shape:
{
  "headline": "short headline",
  "summary": "2 to 3 sentences",
  "actions": ["action 1", "action 2", "action 3"],
  "spotlight": [
    { "title": "content title", "note": "specific advice" }
  ]
}

Focus on platform readiness, metadata quality, subtitles, posters, and release discoverability.

Media items:
${JSON.stringify(worst, null, 2)}
`;

  try {
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: prompt,
      config: {
        systemInstruction:
          "Return concise JSON only. Do not use markdown. Keep recommendations practical for OTT release operations.",
      },
    });

    const raw = extractJsonBlock(response.text ?? "");
    const parsed = JSON.parse(raw) as Partial<AiReview>;

    return {
      modeUsed: "gemini",
      model: geminiModel,
      providerNote: `Powered by ${geminiModel}`,
      headline: parsed.headline ?? "Gemini release coach summary",
      summary:
        parsed.summary ??
        "Gemini generated an incomplete response, so a minimal summary is being shown.",
      actions:
        Array.isArray(parsed.actions) && parsed.actions.length > 0
          ? parsed.actions.slice(0, 4).map(String)
          : buildHeuristicReview(results).actions,
      spotlight:
        Array.isArray(parsed.spotlight) && parsed.spotlight.length > 0
          ? parsed.spotlight.slice(0, 3).map((entry) => ({
              title:
                typeof entry === "object" &&
                entry !== null &&
                "title" in entry &&
                typeof entry.title === "string"
                  ? entry.title
                  : "Untitled item",
              note:
                typeof entry === "object" &&
                entry !== null &&
                "note" in entry &&
                typeof entry.note === "string"
                  ? entry.note
                  : "Improve metadata completeness before release.",
            }))
          : buildHeuristicReview(results).spotlight,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? `Gemini request failed: ${error.message}`
        : "Gemini request failed.";
    return buildHeuristicReview(results, message);
  }
}
