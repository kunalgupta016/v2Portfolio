"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";

/**
 * Editorial intro loading screen: displays "Kunal." with a terracotta
 * progress bar and instant skip via click, tap, or Enter/Space.
 */
export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const timer = setTimeout(
      () => setIsLoading(false),
      prefersReducedMotion ? 0 : 1700
    );

    const skip = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      setIsLoading(false);
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("click", skip);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("click", skip);
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-4%" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9998,
            backgroundColor: "var(--bg)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            cursor: "pointer",
          }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              fontStyle: "italic",
              fontSize: "clamp(2.25rem, 5.5vw, 3.75rem)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              color: "var(--text-primary)",
            }}
          >
            Kunal<span style={{ color: "var(--accent)" }}>.</span>
          </motion.h1>

          <div
            style={{
              width: 140,
              height: 2,
              backgroundColor: "var(--border)",
              borderRadius: "var(--radius-full)",
              overflow: "hidden",
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.25, delay: 0.25, ease: "easeInOut" }}
              style={{
                height: "100%",
                backgroundColor: "var(--accent)",
                borderRadius: "var(--radius-full)",
              }}
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            style={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: "0.7rem",
              color: "var(--text-muted)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            click, tap, or press enter to skip
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
