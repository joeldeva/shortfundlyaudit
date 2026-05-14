import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { signOutUser } from "@/lib/auth-actions";
import { StatusPill } from "@/components/status-pill";
import { TiltCard } from "@/components/tilt-card";
import { getDashboardData } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  dotColor,
  glowColor,
  valueColor,
}: {
  label: string;
  value: string | number;
  dotColor: string;
  glowColor: string;
  valueColor: string;
}) {
  return (
    <TiltCard
      maxTilt={11}
      scale={1.03}
      glare={true}
      style={{
        borderRadius: "18px",
        background: "#fff",
        border: "1px solid rgba(15,23,42,0.07)",
        boxShadow: "0 2px 12px rgba(15,23,42,0.06)",
        padding: "20px 20px 18px",
        position: "relative",
        overflow: "hidden",
        cursor: "default",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -20,
          right: -20,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: glowColor,
          filter: "blur(18px)",
          pointerEvents: "none",
        }}
      />

      <div className="mb-3 flex items-center gap-2">
        <span
          style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: dotColor,
            flexShrink: 0,
          }}
        />
        <p className="label-caps">{label}</p>
      </div>
      <p
        className="tabular-nums"
        style={{
          fontSize: "2rem",
          fontWeight: 700,
          color: valueColor,
          lineHeight: 1,
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </p>
    </TiltCard>
  );
}

export default async function CreatorPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  const data = await getDashboardData({ mode: "live", source: "recent" });

  // Session-protected MVP view; creator-specific Shortfundly account mapping is still required.
  const readinessRatio =
    data.summary.totalTitles === 0
      ? 0
      : Math.round((data.summary.readyToPublish / data.summary.totalTitles) * 100);

  const name = session.user.name ?? session.user.email ?? "Creator";
  const firstName = name.split(" ")[0];

  return (
    <>
      <header
        className="sticky top-0 z-50"
        style={{
          background: "rgba(244,245,247,0.85)",
          borderBottom: "1px solid rgba(15,23,42,0.07)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          boxShadow: "0 1px 0 rgba(15,23,42,0.04)",
        }}
      >
        <div
          className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
          style={{ height: "52px" }}
        >
          <Link href="/" className="group flex items-center gap-2.5">
            <span
              className="flex items-center justify-center rounded-[8px] text-white"
              style={{
                width: 28,
                height: 28,
                background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
                boxShadow:
                  "0 2px 8px rgba(37,99,235,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
                fontSize: "0.65rem",
                fontWeight: 800,
              }}
            >
              SF
            </span>
            <span
              className="hidden sm:block font-semibold"
              style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}
            >
              Back to audit
            </span>
          </Link>

          <StatusPill tone={data.modeUsed === "live" ? "emerald" : "amber"} live={data.modeUsed === "live"}>
            {data.modeUsed === "live" ? "Live" : "Fallback"}
          </StatusPill>

          <div className="flex items-center gap-2">
            <span
              className="hidden sm:block font-medium"
              style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}
            >
              {name}
            </span>
            <form action={signOutUser}>
              <button
                type="submit"
                className="btn btn-secondary"
                style={{ padding: "0.38rem 0.8rem", fontSize: "0.775rem" }}
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 sm:px-6"
        style={{ paddingTop: "28px", paddingBottom: "48px" }}
      >
        <section
          className="animate-fade-up overflow-hidden rounded-[22px]"
          style={{
            background: "#fff",
            border: "1px solid rgba(15,23,42,0.08)",
            boxShadow: "0 8px 36px rgba(15,23,42,0.08), 0 2px 8px rgba(15,23,42,0.04)",
            animationDelay: "0ms",
          }}
        >
          <div style={{ padding: "28px 32px" }}>
            <p className="label-caps" style={{ marginBottom: "6px" }}>
              Creator dashboard
            </p>
            <h1
              style={{
                fontSize: "clamp(1.6rem, 3.5vw, 2.2rem)",
                fontWeight: 700,
                color: "var(--text-primary)",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
                marginBottom: "6px",
              }}
            >
              Welcome back, {firstName}
            </h1>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--text-muted)",
                lineHeight: 1.5,
              }}
            >
              Exports, account tools, and the current release-audit snapshot.
            </p>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-3" style={{ animationDelay: "60ms" }}>
          <div className="animate-card-pop" style={{ animationDelay: "60ms" }}>
            <StatCard
              label="Avg score"
              value={`${data.summary.averageScore}/100`}
              dotColor="#2563eb"
              glowColor="rgba(37,99,235,0.1)"
              valueColor="#1d4ed8"
            />
          </div>
          <div className="animate-card-pop" style={{ animationDelay: "120ms" }}>
            <StatCard
              label="Flagged titles"
              value={data.summary.flaggedTitles}
              dotColor="#f59e0b"
              glowColor="rgba(245,158,11,0.12)"
              valueColor="#92400e"
            />
          </div>
          <div className="animate-card-pop" style={{ animationDelay: "180ms" }}>
            <StatCard
              label="Release ready"
              value={`${readinessRatio}%`}
              dotColor="#10b981"
              glowColor="rgba(16,185,129,0.12)"
              valueColor="#065f46"
            />
          </div>
        </section>

        <section
          className="animate-fade-up rounded-[18px] bg-white"
          style={{
            border: "1px solid rgba(15,23,42,0.08)",
            boxShadow: "0 4px 20px rgba(15,23,42,0.06)",
            padding: "22px 24px",
            animationDelay: "120ms",
          }}
        >
          <p className="label-caps" style={{ marginBottom: "14px" }}>
            Actions
          </p>

          <div className="flex flex-wrap gap-3">
            <a href="/api/export/report?mode=live&source=recent" className="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                <path
                  d="M7.5 10.5L3.5 6.5M7.5 10.5L11.5 6.5M7.5 10.5V1.5M2 13.5H13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Download PDF report
            </a>
            <Link href="/" className="btn btn-secondary">
              Back to audit
            </Link>
          </div>

          <p
            style={{
              marginTop: "12px",
              fontSize: "0.775rem",
              color: "var(--text-muted)",
              lineHeight: 1.5,
            }}
          >
            Generated server-side from the current audit snapshot, with live Shortfundly titles when the open feed is available.
          </p>
        </section>

        <section
          className="animate-fade-up rounded-[18px] bg-white"
          style={{
            border: "1px solid rgba(15,23,42,0.08)",
            boxShadow: "0 4px 20px rgba(15,23,42,0.06)",
            padding: "22px 24px",
            animationDelay: "180ms",
          }}
        >
          <p className="label-caps" style={{ marginBottom: "14px" }}>
            Top findings
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {data.summary.topFindings.map((finding) => {
              const dotColor =
                finding.severity === "critical"
                  ? "#f43f5e"
                  : finding.severity === "warning"
                    ? "#f59e0b"
                    : "#10b981";

              return (
                <div
                  key={finding.code}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    background: "rgba(15,23,42,0.018)",
                    border: "1px solid rgba(15,23,42,0.065)",
                    borderRadius: "12px",
                    padding: "11px 15px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: dotColor,
                        flexShrink: 0,
                      }}
                    />
                    <p
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        color: "var(--text-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {finding.title}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                      flexShrink: 0,
                    }}
                  >
                    {finding.affectedTitles} titles
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
