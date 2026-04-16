"use client";

import { useRef, useCallback, type ReactNode, type CSSProperties } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Max rotation in degrees. Default 8 */
  maxTilt?: number;
  /** Scale on hover. Default 1.02 */
  scale?: number;
  /** Whether to show shimmer glare */
  glare?: boolean;
  disabled?: boolean;
}

export function TiltCard({
  children,
  className = "",
  style = {},
  maxTilt = 8,
  scale = 1.018,
  glare = true,
  disabled = false,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;  // 0→1
        const y = (e.clientY - rect.top)  / rect.height; // 0→1
        const rotateY =  (x - 0.5) * maxTilt * 2;
        const rotateX = -(y - 0.5) * maxTilt * 2;
        el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
        el.style.transition = "transform 0.08s linear";

        if (glare && glareRef.current) {
          const angle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI);
          glareRef.current.style.background = `linear-gradient(${angle}deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 70%)`;
          glareRef.current.style.opacity = "1";
        }
      });
    },
    [disabled, maxTilt, scale, glare],
  );

  const handleLeave = useCallback(() => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;
    el.style.transform = `perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)`;
    el.style.transition = "transform 0.55s cubic-bezier(0.16,1,0.3,1)";
    if (glare && glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  }, [disabled, glare]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transformStyle: "preserve-3d",
        willChange: "transform",
        ...style,
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            opacity: 0,
            pointerEvents: "none",
            transition: "opacity 0.25s ease",
            zIndex: 10,
          }}
        />
      )}
      {children}
    </div>
  );
}
