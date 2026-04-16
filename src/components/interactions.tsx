"use client";

import {
  useRef,
  useEffect,
  useState,
  type ReactNode,
  type CSSProperties,
  type ButtonHTMLAttributes,
} from "react";

/* ── Magnetic Button ─────────────────────────
   Cursor-following magnetic pull effect.
   Works as <button> or <a> via polymorphism.
───────────────────────────────────────────── */
interface MagneticProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Strength of the pull, 0–1. Default 0.35 */
  strength?: number;
  /** Radius in px within which magnetism activates. Default 60 */
  radius?: number;
  as?: "button" | "a";
  href?: string;
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function MagneticButton({
  children,
  className = "",
  style = {},
  strength = 0.32,
  radius = 64,
  as: Tag = "button",
  ...rest
}: MagneticProps) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < radius) {
      const pull = (1 - dist / radius) * strength;
      el.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
      el.style.transition = "transform 0.1s linear";
    }
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate(0,0)";
    el.style.transition = "transform 0.5s cubic-bezier(0.16,1,0.3,1)";
  };

  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ── CountUp ─────────────────────────────────
   Animates a number from 0 to target on mount.
───────────────────────────────────────────── */
interface CountUpProps {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number; // ms
  style?: CSSProperties;
  className?: string;
}

export function CountUp({
  target,
  suffix = "",
  prefix = "",
  duration = 900,
  style,
  className,
}: CountUpProps) {
  const [value, setValue] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    let raf: number;
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Expo-out easing
      const eased = 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };
    // Small delay so cards are visible before counting
    const timer = setTimeout(() => {
      raf = requestAnimationFrame(animate);
    }, 180);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return (
    <span style={style} className={className}>
      {prefix}{value.toLocaleString("en-US")}{suffix}
    </span>
  );
}

/* ── FloatShell ──────────────────────────────
   Adds a subtle floating keyframe to any child.
───────────────────────────────────────────── */
export function FloatShell({
  children,
  delay = 0,
  style = {},
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        animation: `float-panel 5s ease-in-out ${delay}ms infinite`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
