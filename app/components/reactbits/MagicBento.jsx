"use client";
import { useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

/**
 * React Bits-style MagicBento — Warm Editorial card with subtle cursor-tracking
 * terracotta radial spotlight and gentle lift. Zero heavy blur overdraw.
 */
export default function MagicBento({
  children,
  className = "",
  style = {},
  spotlightColor = "rgba(194, 65, 12, 0.11)",
}) {
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`paper-card ${className}`}
      style={{
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: spot.active ? 1 : 0,
            transition: "opacity 0.25s ease",
            background: `radial-gradient(360px circle at ${spot.x}px ${spot.y}px, ${spotlightColor}, transparent 65%)`,
            zIndex: 0,
          }}
        />
      )}
      <div style={{ position: "relative", zIndex: 1, height: "100%" }}>
        {children}
      </div>
    </div>
  );
}
