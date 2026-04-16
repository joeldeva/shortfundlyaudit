"use client";

import { TiltCard } from "./tilt-card";
import { CountUp } from "./interactions";

type AnimatedMetricCardProps = {
  title: string;
  rawValue: number;
  suffix?: string;
  detail: string;
  tone: "sky" | "rose" | "amber" | "emerald";
};

const tones: Record<
  AnimatedMetricCardProps["tone"],
  { dot: string; value: string; glow: string }
> = {
  sky:     { dot: "#0ea5e9", value: "#0369a1", glow: "rgba(14,165,233,0.13)" },
  rose:    { dot: "#f43f5e", value: "#9f1239", glow: "rgba(244,63,94,0.13)"  },
  amber:   { dot: "#f59e0b", value: "#92400e", glow: "rgba(245,158,11,0.13)" },
  emerald: { dot: "#10b981", value: "#065f46", glow: "rgba(16,185,129,0.13)" },
};

export function AnimatedMetricCard({
  title,
  rawValue,
  suffix = "",
  detail,
  tone,
}: AnimatedMetricCardProps) {
  const t = tones[tone];

  return (
    <TiltCard
      maxTilt={10}
      scale={1.025}
      style={{
        borderRadius: "18px",
        background: "#fff",
        border: "1px solid rgba(15,23,42,0.07)",
        boxShadow: "0 2px 12px rgba(15,23,42,0.07), 0 1px 3px rgba(15,23,42,0.04)",
        padding: "20px 20px 18px",
        position: "relative",
        overflow: "hidden",
        cursor: "default",
      }}
    >
      {/* Glow orb */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -24,
          right: -24,
          width: 90,
          height: 90,
          borderRadius: "50%",
          background: t.glow,
          filter: "blur(22px)",
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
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
        <p
          style={{
            fontSize: "0.6rem",
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
          }}
        >
          {title}
        </p>
      </div>

      <CountUp
        target={rawValue}
        suffix={suffix}
        duration={1000}
        style={{
          fontSize: "2rem",
          fontWeight: 700,
          color: t.value,
          lineHeight: 1,
          letterSpacing: "-0.03em",
          fontVariantNumeric: "tabular-nums",
          display: "block",
          marginBottom: "6px",
        }}
      />

      <p
        style={{
          fontSize: "0.775rem",
          color: "var(--text-muted)",
          lineHeight: 1.4,
        }}
      >
        {detail}
      </p>
    </TiltCard>
  );
}
