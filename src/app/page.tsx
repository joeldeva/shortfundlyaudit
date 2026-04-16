import { auth, googleAuthConfigured } from "@/auth";
import { ContentTable } from "@/components/content-table";
import { AnimatedMetricCard } from "@/components/animated-metric-card";
import { NavBar } from "@/components/nav-bar";
import { StatusPill } from "@/components/status-pill";
import { TiltCard } from "@/components/tilt-card";
import { getDashboardData } from "@/lib/dashboard";
import { parseMode, parseSource } from "@/lib/query";
import React from "react";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const sourceOptions = [
  { label: "Recent uploads",  value: "recent"      },
  { label: "Trending",        value: "trending"    },
  { label: "Top rated",       value: "toprated"    },
  { label: "Most viewed",     value: "most_viewed" },
  { label: "Most liked",      value: "most_liked"  },
];

const modeOptions = [
  { label: "Mock demo", value: "mock" },
  { label: "Live API",  value: "live" },
];

const sourceHints: Record<string, string> = {
  recent: "Newest records from the official Shortfundly open /film feed.",
  trending:
    "A ranked live view built from the same open /film feed using views, likes, votes, and recency.",
  toprated:
    "A ranked live view built from the same open /film feed using likes, votes, awards, and engagement.",
  most_viewed:
    "A ranked live view built from the same open /film feed using view count and interest signals.",
  most_liked:
    "A ranked live view built from the same open /film feed using likes, votes, and interest signals.",
};

/* ── Section header ─────────────────────────── */
function SectionHead({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", marginBottom: "20px" }}>
      <div>
        <p className="label-caps" style={{ marginBottom: "4px" }}>{eyebrow}</p>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", letterSpacing: "-0.015em", lineHeight: 1.25 }}>
          {title}
        </h2>
      </div>
      {right && <div style={{ flexShrink: 0 }}>{right}</div>}
    </div>
  );
}

export default async function Home({ searchParams }: PageProps) {
  const session = await auth();
  const params  = (await searchParams) ?? {};

  const data = await getDashboardData({
    mode:   parseMode(params.mode),
    source: parseSource(params.source),
  });

  const livePreview = data.auditResults.slice(0, 3);
  const readinessRatio =
    data.summary.totalTitles === 0
      ? 0
      : Math.round((data.summary.readyToPublish / data.summary.totalTitles) * 100);

  const isLive = data.modeUsed === "live";
  const sourceHint = sourceHints[data.source] ?? sourceHints.recent;

  return (
    <>
      <NavBar
        session={session}
        googleReady={googleAuthConfigured}
        modeUsed={data.modeUsed}
        isLive={isLive}
      />

      <main
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 sm:px-6 lg:px-8"
        style={{ paddingTop: "28px", paddingBottom: "56px" }}
      >

        {/* ── COMMAND HEADER ─────────────────────────── */}
        <section className="animate-fade-up" style={{ animationDelay: "0ms" }}>
          <TiltCard
            maxTilt={4}
            scale={1.005}
            glare={true}
            style={{
              borderRadius: "24px",
              background: "#fff",
              border: "1px solid rgba(15,23,42,0.08)",
              boxShadow: "0 10px 48px rgba(15,23,42,0.10), 0 2px 8px rgba(15,23,42,0.05)",
              overflow: "hidden",
            }}
          >
            <div className="grid lg:grid-cols-[1fr_auto]">

              {/* LEFT */}
              <div style={{ padding: "30px 34px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
                  <StatusPill tone="indigo">Shortfundly × OTT</StatusPill>
                  {isLive && (
                    <span
                      className="shimmer-live inline-flex items-center gap-1.5 rounded-full"
                      style={{
                        border: "1px solid rgba(16,185,129,0.28)",
                        color: "#065f46",
                        padding: "3px 10px",
                        fontSize: "0.625rem",
                        fontWeight: 700,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                      }}
                    >
                      <span className="live-dot" style={{ width: 5, height: 5 }} />
                      {data.connectionLabel}
                    </span>
                  )}
                  <StatusPill tone="slate">{data.scope} scope</StatusPill>
                </div>

                <h1
                  style={{
                    fontSize: "clamp(1.9rem, 4.5vw, 2.8rem)",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.035em",
                    lineHeight: 1.06,
                    marginBottom: "28px",
                  }}
                >
                  OTT Content Audit
                </h1>

                {/* Inline key metrics */}
                <div className="grid gap-3 sm:grid-cols-3" style={{ maxWidth: "580px" }}>
                  {/* Average score */}
                  <TiltCard
                    maxTilt={12}
                    scale={1.03}
                    glare={false}
                    style={{
                      borderRadius: "16px",
                      background: "#0f172a",
                      padding: "16px 18px",
                      boxShadow: "0 8px 28px rgba(15,23,42,0.30), inset 0 1px 0 rgba(255,255,255,0.1)",
                      cursor: "default",
                    }}
                  >
                    <p style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: "8px" }}>
                      Avg score
                    </p>
                    <p className="tabular-nums" style={{ fontSize: "2rem", fontWeight: 700, color: "#fff", lineHeight: 1, letterSpacing: "-0.03em" }}>
                      {data.summary.averageScore}
                      <span style={{ fontSize: "1.1rem", fontWeight: 500, color: "rgba(255,255,255,0.3)", marginLeft: "2px" }}>/100</span>
                    </p>
                  </TiltCard>

                  {/* Flagged */}
                  <TiltCard
                    maxTilt={12}
                    scale={1.03}
                    glare={false}
                    style={{
                      borderRadius: "16px",
                      background: "rgba(245,158,11,0.07)",
                      border: "1px solid rgba(245,158,11,0.22)",
                      padding: "16px 18px",
                      cursor: "default",
                    }}
                  >
                    <p style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#92400e", opacity: 0.65, marginBottom: "8px" }}>
                      Flagged
                    </p>
                    <p className="tabular-nums" style={{ fontSize: "2rem", fontWeight: 700, color: "#92400e", lineHeight: 1, letterSpacing: "-0.03em" }}>
                      {data.summary.flaggedTitles}
                    </p>
                  </TiltCard>

                  {/* Ready */}
                  <TiltCard
                    maxTilt={12}
                    scale={1.03}
                    glare={false}
                    style={{
                      borderRadius: "16px",
                      background: "rgba(16,185,129,0.07)",
                      border: "1px solid rgba(16,185,129,0.2)",
                      padding: "16px 18px",
                      cursor: "default",
                    }}
                  >
                    <p style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#065f46", opacity: 0.65, marginBottom: "8px" }}>
                      Release ready
                    </p>
                    <p className="tabular-nums" style={{ fontSize: "2rem", fontWeight: 700, color: "#065f46", lineHeight: 1, letterSpacing: "-0.03em" }}>
                      {readinessRatio}%
                    </p>
                  </TiltCard>
                </div>
              </div>

              {/* RIGHT — audit controls */}
              <div
                style={{
                  background: "rgba(15,23,42,0.016)",
                  borderLeft: "1px solid rgba(15,23,42,0.07)",
                  padding: "28px 26px",
                  minWidth: "272px",
                  maxWidth: "310px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
                className="border-t lg:border-t-0"
              >
                <p className="label-caps">Audit controls</p>

                <form className="flex flex-col gap-3" action="/">
                  <label className="flex flex-col gap-1.5">
                    <span className="label-caps">Mode</span>
                    <select name="mode" defaultValue={data.requestedMode} className="select-field">
                      {modeOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="label-caps">Source</span>
                    <select name="source" defaultValue={data.source} className="select-field">
                      {sourceOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </label>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                    {sourceHint}
                  </p>
                  <button type="submit" className="btn btn-primary w-full" style={{ marginTop: "4px" }}>
                    Refresh audit
                  </button>
                </form>

                {/* Connection status */}
                <div
                  style={{
                    background: "rgba(255,255,255,0.85)",
                    border: "1px solid rgba(15,23,42,0.08)",
                    borderRadius: "12px",
                    padding: "12px 13px",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" }}>
                    <StatusPill tone={isLive ? "emerald" : "amber"} live={isLive}>
                      {data.modeUsed}
                    </StatusPill>
                    <StatusPill tone="slate">{data.endpointLabel}</StatusPill>
                  </div>
                  {data.integrationMessage && (
                    <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                      {data.integrationMessage}
                    </p>
                  )}
                  {isLive && (
                    <p
                      style={{
                        marginTop: "6px",
                        fontSize: "0.775rem",
                        fontWeight: 600,
                        color: "#065f46",
                        background: "rgba(16,185,129,0.08)",
                        border: "1px solid rgba(16,185,129,0.2)",
                        borderRadius: "8px",
                        padding: "5px 10px",
                      }}
                    >
                      Real Shortfundly titles in audit.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </TiltCard>
        </section>

        {/* ── ANIMATED METRIC STRIP ──────────────────── */}
        <section
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-4 stagger"
          style={{ animationDelay: "70ms" }}
        >
          <div className="animate-card-pop" style={{ animationDelay: "0ms" }}>
            <AnimatedMetricCard
              title="Titles audited"
              rawValue={data.summary.totalTitles}
              detail={`${data.sourceLabel} feed`}
              tone="sky"
            />
          </div>
          <div className="animate-card-pop" style={{ animationDelay: "60ms" }}>
            <AnimatedMetricCard
              title="Critical issues"
              rawValue={data.summary.issueMix.critical}
              detail="Missing poster, subtitles, or synopsis"
              tone="rose"
            />
          </div>
          <div className="animate-card-pop" style={{ animationDelay: "120ms" }}>
            <AnimatedMetricCard
              title="Warnings"
              rawValue={data.summary.issueMix.warning}
              detail="Metadata gaps"
              tone="amber"
            />
          </div>
          <div className="animate-card-pop" style={{ animationDelay: "180ms" }}>
            <AnimatedMetricCard
              title="Ready to publish"
              rawValue={data.summary.readyToPublish}
              detail="Score ≥ 80"
              tone="emerald"
            />
          </div>
        </section>

        {/* ── FINDINGS + RIGHT COLUMN ────────────────── */}
        <section
          className="grid gap-5 lg:grid-cols-[1.45fr_0.85fr] animate-fade-up"
          style={{ animationDelay: "140ms" }}
        >
          {/* Findings panel */}
          <TiltCard
            maxTilt={5}
            scale={1.008}
            style={{
              borderRadius: "20px",
              background: "#fff",
              border: "1px solid rgba(15,23,42,0.08)",
              boxShadow: "0 4px 24px rgba(15,23,42,0.07), 0 1px 4px rgba(15,23,42,0.04)",
              padding: "24px 24px",
              cursor: "default",
            }}
          >
            <SectionHead
              eyebrow="Audit radar"
              title="Top issues"
              right={<StatusPill tone="amber">{data.summary.flaggedTitles} flagged</StatusPill>}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {data.summary.topFindings.map((finding, i) => {
                const pct = Math.max(8, Math.round(
                  (finding.affectedTitles / Math.max(data.summary.totalTitles, 1)) * 100,
                ));

                const barColor =
                  finding.severity === "critical" ? "#f43f5e"
                  : finding.severity === "warning"  ? "#f59e0b"
                  : "#10b981";

                const trackColor =
                  finding.severity === "critical" ? "rgba(244,63,94,0.1)"
                  : finding.severity === "warning"  ? "rgba(245,158,11,0.1)"
                  : "rgba(16,185,129,0.1)";

                return (
                  <div
                    key={finding.code}
                    style={{
                      background: "rgba(15,23,42,0.015)",
                      border: "1px solid rgba(15,23,42,0.065)",
                      borderRadius: "14px",
                      padding: "13px 16px",
                      animation: `row-slide 0.35s cubic-bezier(0.16,1,0.3,1) both`,
                      animationDelay: `${0.35 + i * 0.06}s`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "10px" }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.3 }}>
                        {finding.title}
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                        <span className="label-caps">{finding.affectedTitles}</span>
                        <StatusPill
                          tone={finding.severity === "critical" ? "rose" : finding.severity === "warning" ? "amber" : "emerald"}
                        >
                          {finding.severity}
                        </StatusPill>
                      </div>
                    </div>
                    <div style={{ height: "4px", borderRadius: "9999px", background: trackColor, overflow: "hidden" }}>
                      <div
                        className="bar-animated"
                        style={{
                          height: "100%",
                          borderRadius: "9999px",
                          background: barColor,
                          width: `${pct}%`,
                          "--bar-width": `${pct}%`,
                        } as React.CSSProperties}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </TiltCard>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Live feed proof */}
            <TiltCard
              maxTilt={7}
              scale={1.012}
              style={{
                borderRadius: "20px",
                background: "#fff",
                border: "1px solid rgba(15,23,42,0.08)",
                boxShadow: "0 4px 24px rgba(15,23,42,0.07), 0 1px 4px rgba(15,23,42,0.04)",
                padding: "22px 22px",
                cursor: "default",
              }}
            >
              <SectionHead
                eyebrow="Live feed proof"
                title={data.connectionLabel}
                right={
                  <StatusPill tone={isLive ? "emerald" : "amber"} live={isLive}>
                    {isLive ? "Connected" : "Mock"}
                  </StatusPill>
                }
              />
              <p className="label-caps" style={{ marginBottom: "10px" }}>{data.endpointLabel}</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }} className="stagger-rows">
                {livePreview.map((item) => {
                  const sc =
                    item.score >= 80
                      ? { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)", color: "#065f46" }
                      : item.score >= 60
                        ? { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.22)", color: "#92400e" }
                        : { bg: "rgba(244,63,94,0.08)", border: "rgba(244,63,94,0.2)", color: "#9f1239" };

                  return (
                    <div
                      key={item.id}
                      style={{
                        background: "rgba(15,23,42,0.017)",
                        border: "1px solid rgba(15,23,42,0.065)",
                        borderRadius: "12px",
                        padding: "10px 13px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        transition: "transform 0.2s var(--spring), box-shadow 0.2s var(--spring)",
                      }}
                      className="card-lift"
                    >
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: "0.825rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.title}
                        </p>
                        <p style={{ fontSize: "0.74rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.category ?? "—"} · {item.viewsLabel}
                        </p>
                      </div>
                      <span style={{ flexShrink: 0, fontSize: "0.67rem", fontWeight: 700, fontVariantNumeric: "tabular-nums", borderRadius: "9999px", padding: "3px 9px", background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color }}>
                        {item.score}
                      </span>
                    </div>
                  );
                })}
              </div>
            </TiltCard>

            {/* AI Release Coach */}
            <TiltCard
              maxTilt={7}
              scale={1.012}
              style={{
                borderRadius: "20px",
                background: "#fff",
                border: "1px solid rgba(15,23,42,0.08)",
                boxShadow: "0 4px 24px rgba(15,23,42,0.07), 0 1px 4px rgba(15,23,42,0.04)",
                padding: "22px 22px",
                flex: 1,
                cursor: "default",
              }}
            >
              <SectionHead
                eyebrow="AI release coach"
                title={data.aiReview.headline}
                right={
                  <StatusPill tone={data.aiReview.modeUsed === "gemini" ? "emerald" : "amber"}>
                    {data.aiReview.modeUsed === "gemini" ? "Gemini" : "Heuristic"}
                  </StatusPill>
                }
              />

              {data.aiReview.providerNote && (
                <p
                  style={{
                    fontSize: "0.73rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.5,
                    marginBottom: "10px",
                  }}
                >
                  {data.aiReview.providerNote}
                </p>
              )}

              <p style={{ fontSize: "0.825rem", color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: "12px" }}>
                {data.aiReview.summary}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                {data.aiReview.actions.map((action, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      background: "rgba(15,23,42,0.017)",
                      border: "1px solid rgba(15,23,42,0.065)",
                      borderRadius: "12px",
                      padding: "10px 13px",
                      animation: `row-slide 0.35s cubic-bezier(0.16,1,0.3,1) both`,
                      animationDelay: `${0.5 + i * 0.07}s`,
                    }}
                  >
                    <span
                      className="spin-in"
                      style={{
                        flexShrink: 0,
                        marginTop: "1px",
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "var(--accent)",
                        color: "#fff",
                        fontSize: "0.57rem",
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 8px rgba(37,99,235,0.32)",
                        animationDelay: `${0.55 + i * 0.07}s`,
                      }}
                    >
                      {i + 1}
                    </span>
                    <p style={{ fontSize: "0.825rem", color: "var(--text-primary)", lineHeight: 1.5, flex: 1 }}>
                      {action}
                    </p>
                  </div>
                ))}
              </div>
            </TiltCard>
          </div>
        </section>

        {/* ── AUDIT TABLE ────────────────────────────── */}
        <section className="animate-fade-up" style={{ animationDelay: "210ms" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "14px" }}>
            <div>
              <p className="label-caps" style={{ marginBottom: "4px" }}>Release audit</p>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                Films in feed order
              </h2>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px", lineHeight: 1.5 }}>
                Every loaded Shortfundly title includes its issue log, fixes, and live film metadata from the feed.
              </p>
            </div>
            <StatusPill tone="sky">{data.sourceLabel}</StatusPill>
          </div>
          <ContentTable rows={data.auditResults} />
        </section>

      </main>
    </>
  );
}
