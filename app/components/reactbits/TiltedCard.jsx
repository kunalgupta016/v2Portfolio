"use client";
import { useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

/**
 * React Bits-style TiltedCard — lightweight GPU 3D perspective tilt on hover.
 */
export default function TiltedCard({
  children,
  className = "",
  style = {},
  maxTilt = 8,
  scale = 1.015,
}) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, s: 1, gx: 50, gy: 50, active: false });
  const prefersReducedMotion = usePrefersReducedMotion();

  const onMove = (e) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 2 * maxTilt,
      ry: (px - 0.5) * 2 * maxTilt,
      s: scale,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => {
    setTilt({ rx: 0, ry: 0, s: 1, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{
        position: "relative",
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${tilt.s}, ${tilt.s}, 1)`,
        transition: tilt.active
          ? "transform 0.12s ease-out"
          : "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: "transform",
        ...style,
      }}
    >
      {children}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            opacity: tilt.active ? 0.18 : 0,
            transition: "opacity 0.25s ease",
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.45) 0%, transparent 60%)`,
          }}
        />
      )}
    </div>
  );
}
