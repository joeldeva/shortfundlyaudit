import { auth, googleAuthConfigured } from "@/auth";
import { AuthControls } from "@/components/auth-controls";
import { ContentTable } from "@/components/content-table";
import { MetricCard } from "@/components/metric-card";
import { StatusPill } from "@/components/status-pill";
import { getDashboardData } from "@/lib/dashboard";
import { parseMode, parseSource } from "@/lib/query";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const sourceOptions = [
  { label: "Recent uploads", value: "recent" },
  { label: "Trending", value: "trending" },
  { label: "Top rated", value: "toprated" },
  { label: "Most viewed", value: "most_viewed" },
  { label: "Most liked", value: "most_liked" },
];

const modeOptions = [
  { label: "Mock demo", value: "mock" },
  { label: "Live API", value: "live" },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export default async function Home({ searchParams }: PageProps) {
  const session = await auth();
  const params = (await searchParams) ?? {};

  const data = await getDashboardData({
    mode: parseMode(params.mode),
    source: parseSource(params.source),
  });

  const readinessRatio =
    data.summary.totalTitles === 0
      ? 0
      : Math.round((data.summary.readyToPublish / data.summary.totalTitles) * 100);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/85 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur">
        <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.35fr_0.85fr] lg:px-8 lg:py-9">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill tone="sky">Shortfundly x OTT Audit</StatusPill>
              <StatusPill tone={data.modeUsed === "live" ? "emerald" : "amber"}>
                {data.modeUsed === "live" ? "Live API mode" : "Mock fallback mode"}
              </StatusPill>
              <StatusPill tone="slate">{data.scope.toUpperCase()} scope</StatusPill>
              <StatusPill tone={session?.user ? "emerald" : "slate"}>
                {session?.user ? "Creator signed in" : "Guest mode"}
              </StatusPill>
            </div>

            <div className="space-y-4">
              <p className="max-w-2xl text-sm font-semibold uppercase tracking-[0.32em] text-sky-700">
                Device and platform independent MediaTech API prototype
              </p>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                OTT content audit dashboard built to demo fast and deploy cleanly.
              </h1>
              <p className="max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                This prototype audits Shortfundly media entries, scores release
                readiness, flags missing assets, and gives you an open-source-ready
                base that can ship on Vercel, Netlify, or Railway.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-950 px-5 py-4 text-white shadow-lg shadow-slate-950/10">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-300">
                  Average score
                </p>
                <p className="mt-3 text-3xl font-semibold">
                  {data.summary.averageScore}/100
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
                <p className="text-xs uppercase tracking-[0.25em] text-amber-700">
                  Needs attention
                </p>
                <p className="mt-3 text-3xl font-semibold text-amber-950">
                  {data.summary.flaggedTitles}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-700">
                  Release ready
                </p>
                <p className="mt-3 text-3xl font-semibold text-emerald-950">
                  {readinessRatio}%
                </p>
              </div>
            </div>

            <AuthControls
              session={session}
              googleReady={googleAuthConfigured}
            />
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(160deg,rgba(255,255,255,0.9),rgba(232,244,255,0.85))] p-5 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Audit controls
                  </p>
                  <p className="mt-2 text-lg font-medium text-slate-900">
                    Switch between mock and live API instantly.
                  </p>
                </div>
                <StatusPill tone="sky">Server rendered</StatusPill>
              </div>

              <form className="grid gap-3 sm:grid-cols-2" action="/">
                <label className="space-y-2 text-sm font-medium text-slate-700">
                  Data mode
                  <select
                    name="mode"
                    defaultValue={data.requestedMode}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400"
                  >
                    {modeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700">
                  Content source
                  <select
                    name="source"
                    defaultValue={data.source}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400"
                  >
                    {sourceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Refresh audit
                </button>
              </form>

              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={data.modeUsed === "live" ? "emerald" : "amber"}>
                    Mode used: {data.modeUsed}
                  </StatusPill>
                  <StatusPill tone="slate">Endpoint: {data.endpointLabel}</StatusPill>
                </div>
                <p className="text-sm leading-7 text-slate-600">
                  {data.integrationMessage ??
                    "Live mode will use your environment variables. If credentials are missing, the app falls back to mock records so the demo never breaks."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Titles audited"
          value={formatNumber(data.summary.totalTitles)}
          detail={`${data.sourceLabel} feed scanned`}
          tone="sky"
        />
        <MetricCard
          title="Critical issues"
          value={formatNumber(data.summary.issueMix.critical)}
          detail="Missing poster, subtitles, or synopsis"
          tone="rose"
        />
        <MetricCard
          title="Warnings"
          value={formatNumber(data.summary.issueMix.warning)}
          detail="Metadata and discovery improvements"
          tone="amber"
        />
        <MetricCard
          title="Ready to publish"
          value={formatNumber(data.summary.readyToPublish)}
          detail="Scores at 80 or above"
          tone="emerald"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-[1.75rem] border border-white/70 bg-white/85 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                Audit radar
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                Where the content library is slipping
              </h2>
            </div>
            <StatusPill tone="amber">{data.summary.flaggedTitles} titles flagged</StatusPill>
          </div>

          <div className="space-y-4">
            {data.summary.topFindings.map((finding) => (
              <div
                key={finding.code}
                className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-medium text-slate-900">
                      {finding.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {finding.affectedTitles} titles affected
                    </p>
                  </div>
                  <StatusPill
                    tone={
                      finding.severity === "critical"
                        ? "rose"
                        : finding.severity === "warning"
                          ? "amber"
                          : "emerald"
                    }
                  >
                    {finding.severity}
                  </StatusPill>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      finding.severity === "critical"
                        ? "bg-rose-500"
                        : finding.severity === "warning"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.max(
                        12,
                        Math.round(
                          (finding.affectedTitles / Math.max(data.summary.totalTitles, 1)) * 100,
                        ),
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.75rem] border border-white/70 bg-white/85 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                  AI release coach
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  {data.aiReview.headline}
                </h2>
              </div>
              <StatusPill tone={data.aiReview.modeUsed === "gemini" ? "emerald" : "amber"}>
                {data.aiReview.modeUsed === "gemini"
                  ? `Gemini: ${data.aiReview.model}`
                  : "Heuristic fallback"}
              </StatusPill>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              {data.aiReview.summary}
            </p>

            <div className="mt-5 space-y-3">
              {data.aiReview.actions.map((action) => (
                <div
                  key={action}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-700"
                >
                  {action}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/70 bg-white/85 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
              Deployment fit
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Best host for each stage
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="font-semibold text-slate-900">Vercel</p>
                <p>Best for the current prototype because this app is native Next.js.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="font-semibold text-slate-900">Netlify</p>
                <p>Works well if you want the same repo on an alternative frontend host.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="font-semibold text-slate-900">Railway</p>
                <p>Useful once you add queues, workers, or a separate API process later.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(30,41,59,0.96))] p-6 text-white shadow-[0_16px_50px_rgba(15,23,42,0.18)]">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-200">
              Reusable base
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Prebuilt pieces already baked in
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-200">
              <li>
                Official Next.js starter for the deployable shell and routing layer.
              </li>
              <li>
                Shortfundly&apos;s public Go SDK endpoint map mirrored in the
                integration client.
              </li>
              <li>
                SEO-style severity scoring inspired by open-source audit tools such
                as SEOnaut.
              </li>
            </ul>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              {data.aiReview.spotlight.map((item) => (
                <div key={item.title}>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm leading-7 text-slate-300">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/70 bg-white/85 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
              Release audit
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Per-title breakdown
            </h2>
          </div>
          <StatusPill tone="sky">{data.sourceLabel}</StatusPill>
        </div>
        <ContentTable rows={data.auditResults} />
      </section>
    </main>
  );
}
