"use client";
import { motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = usePrefersReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: "var(--accent)",
        transformOrigin: "0% 50%",
        scaleX,
        zIndex: 1000,
        pointerEvents: "none",
      }}
    />
  );
}
