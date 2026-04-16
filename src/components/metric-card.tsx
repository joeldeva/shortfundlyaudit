type MetricCardProps = {
  title: string;
  value: string;
  detail: string;
  tone: "sky" | "rose" | "amber" | "emerald";
};

const tones: Record<
  MetricCardProps["tone"],
  { dot: string; value: string; glow: string }
> = {
  sky:     { dot: "#0ea5e9", value: "#0369a1", glow: "rgba(14,165,233,0.12)" },
  rose:    { dot: "#f43f5e", value: "#9f1239", glow: "rgba(244,63,94,0.12)"  },
  amber:   { dot: "#f59e0b", value: "#92400e", glow: "rgba(245,158,11,0.12)" },
  emerald: { dot: "#10b981", value: "#065f46", glow: "rgba(16,185,129,0.12)" },
};

export function MetricCard({ title, value, detail, tone }: MetricCardProps) {
  const t = tones[tone];

  return (
    <div
      className="card-lift relative overflow-hidden rounded-[18px] bg-white"
      style={{
        border: "1px solid rgba(15,23,42,0.07)",
        boxShadow: "0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04)",
        padding: "20px 20px 18px",
      }}
    >
      {/* Accent glow circle top-right */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -20,
          right: -20,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: t.glow,
          filter: "blur(20px)",
          pointerEvents: "none",
        }}
      />

      {/* Dot indicator */}
      <div className="flex items-center gap-2 mb-3">
        <span
          style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: t.dot,
            flexShrink: 0,
          }}
        />
        <p className="label-caps" style={{ color: "var(--text-muted)" }}>
          {title}
        </p>
      </div>

      <p
        className="tabular-nums leading-none tracking-tight"
        style={{
          fontSize: "2rem",
          fontWeight: 700,
          color: t.value,
          marginBottom: "6px",
        }}
      >
        {value}
      </p>
      <p
        style={{
          fontSize: "0.775rem",
          color: "var(--text-muted)",
          lineHeight: 1.4,
        }}
      >
        {detail}
      </p>
    </div>
  );
}
