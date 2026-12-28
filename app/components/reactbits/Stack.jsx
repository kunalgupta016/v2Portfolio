"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuChevronLeft, LuChevronRight, LuMaximize2 } from "react-icons/lu";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

/**
 * React Bits-style Stack — interactive draggable/clickable multi-image card deck
 * for project screenshots, replacing heavy per-card WebGL canvases.
 */
export default function Stack({ images = [], title = "Project", onExpand }) {
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  if (!images.length) return null;

  const total = images.length;
  const next = () => setIndex((prev) => (prev + 1) % total);
  const prev = () => setIndex((prev) => (prev - 1 + total) % total);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 10",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
          border: "1px solid var(--border)",
          background: "var(--bg-elevated)",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={images[index]}
            src={images[index]}
            alt={`${title} screenshot ${index + 1}`}
            loading="lazy"
            drag={!prefersReducedMotion && total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) next();
              else if (info.offset.x > 50) prev();
            }}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.4, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.4, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              cursor: total > 1 ? "grab" : "default",
            }}
          />
        </AnimatePresence>

        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`Expand ${title} preview`}
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              width: 34,
              height: 34,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--bg-nav)",
              backdropFilter: "blur(8px)",
              color: "var(--text-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 3,
            }}
          >
            <LuMaximize2 size={14} />
          </button>
        )}

        {total > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              right: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pointerEvents: "none",
              zIndex: 3,
            }}
          >
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "var(--radius-full)",
                background: "var(--bg-nav)",
                backdropFilter: "blur(8px)",
                border: "1px solid var(--border)",
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.68rem",
                color: "var(--text-primary)",
                pointerEvents: "auto",
              }}
            >
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>

            <div style={{ display: "flex", gap: 6, pointerEvents: "auto" }}>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous screenshot"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  border: "1px solid var(--border)",
                  background: "var(--bg-nav)",
                  backdropFilter: "blur(8px)",
                  color: "var(--text-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <LuChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next screenshot"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  border: "1px solid var(--border)",
                  background: "var(--bg-nav)",
                  backdropFilter: "blur(8px)",
                  color: "var(--text-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <LuChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
