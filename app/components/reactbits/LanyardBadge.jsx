"use client";
import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

/**
 * React Bits-style Physics Lanyard ID Badge — draggable and spring-reactive
 * developer pass featuring Kunal's portrait (with clean editorial fallback).
 */
export default function LanyardBadge({
  name = "Kunal Gupta",
  role = "Quantum & Full Stack @ DRDO",
  badge = "Top 0.2% LeetCode · 1000+",
  location = "Alwar, India",
}) {
  const [imgError, setImgError] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 180, damping: 14, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 180, damping: 14, mass: 0.6 });

  const rotateZ = useTransform(springX, [-90, 90], [12, -12]);
  const rotateY = useTransform(springX, [-90, 90], [-14, 14]);
  const rotateX = useTransform(springY, [-60, 60], [10, -10]);
  const strapRotate = useTransform(springX, [-90, 90], [9, -9]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 12,
        userSelect: "none",
      }}
    >
      {/* Woven Terracotta Lanyard Strap + Metal Clip */}
      <motion.div
        style={{
          rotate: prefersReducedMotion ? 0 : strapRotate,
          transformOrigin: "top center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: -4,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 24,
            height: 44,
            borderRadius: "4px 4px 2px 2px",
            background: "linear-gradient(180deg, var(--accent-hover) 0%, var(--accent) 100%)",
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              width: 2,
              height: "70%",
              background: "rgba(255,255,255,0.22)",
              borderRadius: 2,
            }}
          />
        </div>
        {/* Silver Clasp */}
        <div
          style={{
            width: 14,
            height: 16,
            borderRadius: 4,
            border: "2px solid var(--text-muted)",
            background: "var(--bg-elevated)",
            marginTop: -3,
          }}
        />
      </motion.div>

      {/* Draggable / Swinging ID Card */}
      <motion.div
        drag={!prefersReducedMotion}
        dragConstraints={{ left: -65, right: 65, top: -24, bottom: 36 }}
        dragElastic={0.38}
        dragSnapToOrigin
        style={{
          x: prefersReducedMotion ? 0 : springX,
          y: prefersReducedMotion ? 0 : springY,
          rotateZ: prefersReducedMotion ? 0 : rotateZ,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          rotateX: prefersReducedMotion ? 0 : rotateX,
          transformStyle: "preserve-3d",
          cursor: prefersReducedMotion ? "default" : "grab",
          width: "100%",
          maxWidth: 230,
          borderRadius: 16,
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "var(--card-shadow-hover)",
          padding: 14,
          textAlign: "center",
        }}
        whileDrag={{ cursor: "grabbing", scale: 1.03 }}
        whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      >
        {/* Punch slot */}
        <div
          style={{
            width: 34,
            height: 6,
            borderRadius: 99,
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            margin: "0 auto 12px",
          }}
        />

        {/* Portrait frame */}
        <div
          style={{
            width: "100%",
            aspectRatio: "4 / 4.4",
            borderRadius: 10,
            overflow: "hidden",
            border: "1px solid var(--border)",
            background: "var(--accent-dim)",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {!imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/kunal-portrait.jpg"
              alt={name}
              onError={() => setImgError(true)}
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                padding: 16,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-serif), serif",
                  fontStyle: "italic",
                  fontSize: "2.8rem",
                  fontWeight: 700,
                  color: "var(--accent)",
                  lineHeight: 1,
                }}
              >
                KG
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.62rem",
                  letterSpacing: "0.12em",
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                Developer Pass
              </span>
            </div>
          )}
        </div>

        <div
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.78rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--text-primary)",
            marginBottom: 4,
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontSize: "0.74rem",
            color: "var(--text-secondary)",
            lineHeight: 1.35,
            marginBottom: 8,
          }}
        >
          {role}
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "4px 10px",
            borderRadius: "var(--radius-full)",
            background: "var(--accent-dim)",
            border: "1px solid var(--accent-border)",
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.64rem",
            fontWeight: 600,
            color: "var(--accent)",
            marginBottom: 6,
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.62rem",
            color: "var(--text-muted)",
          }}
        >
          {location} · Drag badge
        </div>
      </motion.div>
    </div>
  );
}
