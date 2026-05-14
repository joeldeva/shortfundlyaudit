import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import type { DashboardData } from "@/lib/types";
import type { AuditResult } from "@/lib/types";

function wrapText(text: string, maxLength: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxLength) {
      if (current) {
        lines.push(current);
      }
      current = word;
      return;
    }
    current = candidate;
  });

  if (current) {
    lines.push(current);
  }

  return lines;
}

export function getLowestScoringResults(results: AuditResult[]): AuditResult[] {
  return [...results].sort((a, b) => a.score - b.score).slice(0, 5);
}

export async function buildAuditPdf(data: DashboardData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  let page = pdf.addPage([595, 842]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageWidth = page.getWidth();
  const margin = 48;
  let y = 792;

  const ensureSpace = (needed = 24) => {
    if (y > needed) {
      return;
    }

    page = pdf.addPage([595, 842]);
    y = 792;
  };

  const line = (
    text: string,
    options?: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; gap?: number },
  ) => {
    const size = options?.size ?? 11;
    const font = options?.bold ? bold : regular;
    const color = options?.color ?? rgb(0.15, 0.2, 0.28);
    ensureSpace(size + 10);
    page.drawText(text, {
      x: margin,
      y,
      size,
      font,
      color,
      maxWidth: pageWidth - margin * 2,
    });
    y -= options?.gap ?? size + 6;
  };

  line("Shortfundly OTT Audit Report", {
    size: 20,
    bold: true,
    color: rgb(0.03, 0.11, 0.23),
    gap: 28,
  });
  line(`Scope: ${data.scope}`);
  line(`Mode used: ${data.modeUsed}`);
  line(`Source: ${data.sourceLabel}`);
  line(`Endpoint: ${data.endpointLabel}`, { gap: 18 });

  line("Summary", { size: 14, bold: true, gap: 18 });
  line(`Titles audited: ${data.summary.totalTitles}`);
  line(`Average score: ${data.summary.averageScore}/100`);
  line(`Flagged titles: ${data.summary.flaggedTitles}`);
  line(`Ready to publish: ${data.summary.readyToPublish}`, { gap: 18 });

  line("AI release coach", { size: 14, bold: true, gap: 18 });
  wrapText(data.aiReview.summary, 80).forEach((entry) => line(entry));
  y -= 8;
  data.aiReview.actions.forEach((action) => {
    wrapText(`- ${action}`, 80).forEach((entry) => line(entry));
  });

  y -= 12;
  line("Lowest scoring titles", { size: 14, bold: true, gap: 18 });
  getLowestScoringResults(data.auditResults).forEach((item) => {
    line(`${item.title} - ${item.score}/100`, { bold: true });
    wrapText(item.primaryRecommendation, 76).forEach((entry) => line(`  ${entry}`));
    y -= 4;
  });

  return pdf.save();
}
