"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";

/**
 * Non-blocking 320ms editorial curtain wipe (plays once per session, never
 * stalls interaction or LCP).
 */
export default function LoadingScreen() {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    try {
      if (window.sessionStorage.getItem("kunal-intro-seen")) return;
      window.sessionStorage.setItem("kunal-intro-seen", "1");
    } catch {
      // Ignore storage errors.
    }

    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 360);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: "0%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9995,
            backgroundColor: "var(--bg)",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              fontStyle: "italic",
              fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
              fontWeight: 600,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            Kunal<span style={{ color: "var(--accent)" }}>.</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
