import type { AuditResult, AuditSeverity } from "@/lib/types";

function toneClass(severity: AuditSeverity): string {
  if (severity === "critical") {
    return "border-rose-200 bg-rose-100 text-rose-700";
  }

  if (severity === "warning") {
    return "border-amber-200 bg-amber-100 text-amber-700";
  }

  return "border-emerald-200 bg-emerald-100 text-emerald-700";
}

function scoreBarClass(score: number): string {
  if (score >= 80) {
    return "bg-emerald-500";
  }

  if (score >= 60) {
    return "bg-amber-500";
  }

  return "bg-rose-500";
}

export function ContentTable({ rows }: { rows: AuditResult[] }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-slate-200">
      <div className="hidden grid-cols-[2.2fr_1fr_1.2fr_1.8fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 md:grid">
        <div>Content</div>
        <div>Score</div>
        <div>Flags</div>
        <div>Recommended fix</div>
      </div>

      <div className="divide-y divide-slate-200">
        {rows.map((row) => (
          <article
            key={row.id}
            className="grid gap-5 px-5 py-5 md:grid-cols-[2.2fr_1fr_1.2fr_1.8fr] md:items-start"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-semibold text-slate-950">{row.title}</h3>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {row.category || "Uncategorized"}
                </span>
              </div>
              <p className="text-sm leading-7 text-slate-600">{row.description}</p>
              <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.16em] text-slate-500">
                <span>{row.owner || "Unknown artist"}</span>
                <span>{row.durationLabel}</span>
                <span>{row.viewsLabel}</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-3xl font-semibold text-slate-950">{row.score}</p>
              <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${scoreBarClass(row.score)}`}
                  style={{ width: `${row.score}%` }}
                />
              </div>
              <p className="text-sm text-slate-600">{row.healthLabel}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {row.issues.map((issue) => (
                <span
                  key={`${row.id}-${issue.code}`}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${toneClass(issue.severity)}`}
                >
                  {issue.title}
                </span>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-900">{row.primaryRecommendation}</p>
              <p className="text-sm leading-7 text-slate-600">
                {row.secondaryRecommendation}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
