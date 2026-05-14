/* eslint-disable @next/next/no-img-element */
import type { AuditResult, AuditSeverity } from "@/lib/types";

function severityStyle(severity: AuditSeverity): {
  bg: string;
  border: string;
  color: string;
} {
  if (severity === "critical") {
    return { bg: "rgba(244,63,94,0.07)", border: "rgba(244,63,94,0.2)", color: "#9f1239" };
  }

  if (severity === "warning") {
    return { bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.22)", color: "#92400e" };
  }

  return { bg: "rgba(16,185,129,0.07)", border: "rgba(16,185,129,0.2)", color: "#065f46" };
}

function scoreStyle(score: number) {
  if (score >= 80) {
    return {
      stroke: "#10b981",
      track: "rgba(16,185,129,0.12)",
      chipBg: "rgba(16,185,129,0.08)",
      chipBorder: "rgba(16,185,129,0.18)",
      chipColor: "#065f46",
    };
  }

  if (score >= 60) {
    return {
      stroke: "#f59e0b",
      track: "rgba(245,158,11,0.12)",
      chipBg: "rgba(245,158,11,0.08)",
      chipBorder: "rgba(245,158,11,0.18)",
      chipColor: "#92400e",
    };
  }

  return {
    stroke: "#f43f5e",
    track: "rgba(244,63,94,0.12)",
    chipBg: "rgba(244,63,94,0.08)",
    chipBorder: "rgba(244,63,94,0.18)",
    chipColor: "#9f1239",
  };
}

function ScoreRing({ score }: { score: number }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const tone = scoreStyle(score);

  return (
    <div
      style={{
        position: "relative",
        width: 56,
        height: 56,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width="56" height="56" style={{ display: "block", transform: "rotate(-90deg)" }}>
        <circle cx="28" cy="28" r={radius} fill="none" stroke={tone.track} strokeWidth="4" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={tone.stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="score-ring"
          style={{ transition: "stroke-dashoffset 0.85s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <span
        style={{
          position: "absolute",
          fontSize: "0.72rem",
          fontWeight: 700,
          color: tone.stroke,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1,
        }}
      >
        {score}
      </span>
    </div>
  );
}

function IssuePill({
  title,
  severity,
}: {
  title: string;
  severity: AuditSeverity;
}) {
  const { bg, border, color } = severityStyle(severity);
  return (
    <span
      style={{
        background: bg,
        border: `1px solid ${border}`,
        color,
        borderRadius: 9999,
        padding: "2px 9px",
        fontSize: "0.625rem",
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      {title}
    </span>
  );
}

function MetaChip({ children }: { children: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 9999,
        padding: "4px 10px",
        background: "rgba(15,23,42,0.04)",
        border: "1px solid rgba(15,23,42,0.08)",
        color: "var(--text-secondary)",
        fontSize: "0.66rem",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

function formatMaybeDate(value?: string): string {
  if (!value) {
    return "Not listed";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "112px minmax(0,1fr)",
        gap: "10px",
        alignItems: "start",
      }}
    >
      <span className="label-caps">{label}</span>
      <span style={{ fontSize: "0.8rem", color: "var(--text-primary)", lineHeight: 1.5, wordBreak: "break-word" }}>
        {value}
      </span>
    </div>
  );
}

function ActionLink({
  href,
  label,
}: {
  href?: string;
  label: string;
}) {
  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "10px",
        padding: "8px 12px",
        background: "rgba(37,99,235,0.07)",
        border: "1px solid rgba(37,99,235,0.16)",
        color: "#1d4ed8",
        fontSize: "0.76rem",
        fontWeight: 600,
        textDecoration: "none",
      }}
    >
      {label}
    </a>
  );
}

function PlaceholderPoster({ title }: { title: string }) {
  return (
    <div
      style={{
        width: 92,
        height: 130,
        borderRadius: "14px",
        background: "linear-gradient(180deg, rgba(37,99,235,0.12), rgba(15,23,42,0.07))",
        border: "1px solid rgba(15,23,42,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "12px",
      }}
    >
      <span
        style={{
          fontSize: "0.72rem",
          fontWeight: 600,
          color: "var(--text-secondary)",
          lineHeight: 1.4,
        }}
      >
        {title}
      </span>
    </div>
  );
}

export function ContentTable({ rows }: { rows: AuditResult[] }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid rgba(15,23,42,0.08)",
        borderRadius: 18,
        boxShadow: "0 4px 20px rgba(15,23,42,0.06), 0 1px 4px rgba(15,23,42,0.04)",
        overflow: "hidden",
      }}
    >
      <div
        className="hidden md:grid"
        style={{
          gridTemplateColumns: "2.5fr 72px 1fr 1.3fr",
          gap: "1rem",
          padding: "10px 20px",
          background: "rgba(15,23,42,0.018)",
          borderBottom: "1px solid rgba(15,23,42,0.07)",
        }}
      >
        {["Content", "Score", "Issues", "Fix"].map((heading) => (
          <div
            key={heading}
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            {heading}
          </div>
        ))}
      </div>

      <div className="stagger-rows">
        {rows.map((row, index) => {
          const scoreTone = scoreStyle(row.score);
          const orderedIndex = row.feedRank ?? index + 1;
          const visiblePlatforms = [
            row.visibleOnWeb ? "Web" : "",
            row.visibleOnAndroid ? "Android" : "",
            row.visibleOnIos ? "iOS" : "",
          ].filter(Boolean);

          return (
            <article
              key={row.id}
              className="row-hover"
              style={{
                padding: "18px 20px 20px",
                borderTop: index > 0 ? "1px solid rgba(15,23,42,0.055)" : "none",
              }}
            >
              <div
                className="grid gap-4 md:grid-cols-[2.5fr_72px_1fr_1.3fr]"
                style={{ alignItems: "start" }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minWidth: 34,
                        height: 24,
                        borderRadius: 9999,
                        background: "rgba(37,99,235,0.08)",
                        border: "1px solid rgba(37,99,235,0.16)",
                        color: "#1d4ed8",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      #{orderedIndex}
                    </span>
                    <h3
                      style={{
                        fontSize: "1rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        lineHeight: 1.3,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {row.title}
                    </h3>
                    {row.category && <MetaChip>{row.category}</MetaChip>}
                    {row.language && <MetaChip>{row.language}</MetaChip>}
                  </div>

                  {row.description && (
                    <p
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-secondary)",
                        lineHeight: 1.55,
                        marginBottom: "8px",
                      }}
                    >
                      {row.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    {[row.owner || "Unknown studio", row.durationLabel, row.viewsLabel, `Published ${row.publishedLabel}`]
                      .filter(Boolean)
                      .map((meta) => (
                        <span
                          key={meta}
                          style={{
                            fontSize: "0.62rem",
                            fontWeight: 700,
                            letterSpacing: "0.16em",
                            textTransform: "uppercase",
                            color: "var(--text-muted)",
                          }}
                        >
                          {meta}
                        </span>
                      ))}
                  </div>
                </div>

                <div style={{ paddingTop: 2 }}>
                  <ScoreRing score={row.score} />
                </div>

                <div style={{ paddingTop: 2 }}>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {row.issues.map((issue) => (
                      <IssuePill
                        key={`${row.id}-${issue.code}`}
                        title={issue.title}
                        severity={issue.severity}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <MetaChip>{`${row.issueCount} issues`}</MetaChip>
                    <MetaChip>{`${row.criticalIssueCount} critical`}</MetaChip>
                    <MetaChip>{`${row.warningIssueCount} warnings`}</MetaChip>
                  </div>
                </div>

                <div style={{ paddingTop: 2 }}>
                  <p
                    style={{
                      fontSize: "0.83rem",
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      lineHeight: 1.45,
                      marginBottom: row.secondaryRecommendation ? "4px" : 0,
                    }}
                  >
                    {row.primaryRecommendation}
                  </p>
                  {row.secondaryRecommendation && (
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                        lineHeight: 1.45,
                      }}
                    >
                      {row.secondaryRecommendation}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="mt-4 grid gap-4 xl:grid-cols-[0.95fr_1.25fr_1.05fr]"
                style={{
                  paddingTop: "16px",
                  borderTop: "1px dashed rgba(15,23,42,0.08)",
                }}
              >
                <div
                  style={{
                    background: "rgba(15,23,42,0.018)",
                    border: "1px solid rgba(15,23,42,0.07)",
                    borderRadius: "16px",
                    padding: "14px",
                  }}
                >
                  <p className="label-caps" style={{ marginBottom: "10px" }}>
                    Film card
                  </p>

                  <div className="flex gap-4">
                    {row.thumbnail ? (
                      <img
                        src={row.thumbnail}
                        alt={row.title}
                        style={{
                          width: 92,
                          height: 130,
                          objectFit: "cover",
                          borderRadius: "14px",
                          border: "1px solid rgba(15,23,42,0.08)",
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <PlaceholderPoster title={row.title} />
                    )}

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p
                        style={{
                          fontSize: "0.86rem",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          lineHeight: 1.4,
                          marginBottom: "6px",
                        }}
                      >
                        {row.healthLabel}
                      </p>
                      <p
                        style={{
                          fontSize: "0.79rem",
                          color: "var(--text-secondary)",
                          lineHeight: 1.55,
                          marginBottom: "10px",
                        }}
                      >
                        {row.engagementLabel}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span
                          style={{
                            borderRadius: 9999,
                            padding: "4px 10px",
                            background: scoreTone.chipBg,
                            border: `1px solid ${scoreTone.chipBorder}`,
                            color: scoreTone.chipColor,
                            fontSize: "0.67rem",
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                          }}
                        >
                          {row.releaseModeLabel}
                        </span>
                        {row.certificate && <MetaChip>{row.certificate}</MetaChip>}
                        {row.ageRating && <MetaChip>{row.ageRating}</MetaChip>}
                        {row.highestQualityLabel && <MetaChip>{row.highestQualityLabel}</MetaChip>}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <ActionLink href={row.websiteUrl} label="Open Shortfundly page" />
                    <ActionLink href={row.previewUrl} label="Preview" />
                    <ActionLink href={row.downloadUrl} label="Direct download (demo)" />
                    <ActionLink href={row.teaserUrl} label="Teaser" />
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(15,23,42,0.018)",
                    border: "1px solid rgba(15,23,42,0.07)",
                    borderRadius: "16px",
                    padding: "14px",
                  }}
                >
                  <p className="label-caps" style={{ marginBottom: "10px" }}>
                    Issue log
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {row.issues.map((issue) => {
                      const tone = severityStyle(issue.severity);

                      return (
                        <div
                          key={`${row.id}-detail-${issue.code}`}
                          style={{
                            borderRadius: "14px",
                            border: `1px solid ${tone.border}`,
                            background: tone.bg,
                            padding: "12px 13px",
                          }}
                        >
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <IssuePill title={issue.title} severity={issue.severity} />
                            <span
                              style={{
                                fontSize: "0.63rem",
                                fontWeight: 700,
                                color: tone.color,
                                letterSpacing: "0.16em",
                                textTransform: "uppercase",
                              }}
                            >
                              {issue.severity}
                            </span>
                          </div>
                          <p
                            style={{
                              fontSize: "0.79rem",
                              color: "var(--text-primary)",
                              lineHeight: 1.5,
                              marginBottom: "7px",
                            }}
                          >
                            {issue.detail}
                          </p>
                          <p
                            style={{
                              fontSize: "0.77rem",
                              color: "var(--text-secondary)",
                              lineHeight: 1.5,
                            }}
                          >
                            Fix: {issue.recommendation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(15,23,42,0.018)",
                    border: "1px solid rgba(15,23,42,0.07)",
                    borderRadius: "16px",
                    padding: "14px",
                  }}
                >
                  <p className="label-caps" style={{ marginBottom: "10px" }}>
                    Shortfundly details
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <DetailItem label="Feed order" value={`#${orderedIndex}`} />
                    <DetailItem label="Slug" value={row.slug || "Not provided"} />
                    <DetailItem label="Media ID" value={row.mediaId || "Not provided"} />
                    <DetailItem label="Published" value={row.publishedLabel} />
                    <DetailItem label="Updated" value={row.updatedLabel} />
                    <DetailItem
                      label="Available until"
                      value={formatMaybeDate(row.availableUntil)}
                    />
                    <DetailItem
                      label="Scheduled"
                      value={formatMaybeDate(row.scheduledReleaseAt)}
                    />
                    <DetailItem label="OTT mode" value={row.releaseModeLabel} />
                    <DetailItem label="Ticket" value={row.ticketPriceLabel} />
                    <DetailItem
                      label="Signals"
                      value={row.engagementLabel}
                    />
                    <DetailItem
                      label="Platforms"
                      value={
                        visiblePlatforms.length > 0
                          ? visiblePlatforms.join(", ")
                          : "Platform visibility not listed"
                      }
                    />
                    <DetailItem
                      label="Flags"
                      value={[
                        row.isOttLive ? "OTT live" : "",
                        row.hasDownload ? "Download ready" : "",
                        row.hasTrailer ? "Teaser linked" : "",
                        row.isAwarded ? "Awarded" : "",
                        row.isUpcoming ? "Upcoming" : "",
                        row.isPromoted ? "Promoted" : "",
                      ]
                        .filter(Boolean)
                        .join(", ") || "No extra flags"}
                    />
                    <DetailItem
                      label="Tags"
                      value={row.tags && row.tags.length > 0 ? row.tags.join(", ") : "No tags"}
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
