"use client";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from "framer-motion";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

function wrap(min, max, v) {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
}

/**
 * React Bits-style ScrollVelocity — continuous infinite track whose speed and
 * direction respond dynamically to user scroll velocity.
 */
export default function ScrollVelocity({
  children,
  baseVelocity = 28,
  className = "",
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 380,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.2], {
    clamp: false,
  });

  const directionFactor = useRef(1);
  const prefersReducedMotion = usePrefersReducedMotion();

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    const vFactor = velocityFactor.get();
    if (vFactor < 0) directionFactor.current = -1;
    else if (vFactor > 0) directionFactor.current = 1;

    moveBy += directionFactor.current * moveBy * Math.abs(vFactor);
    baseX.set(baseX.get() - moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  return (
    <div
      className={className}
      style={{
        overflow: "hidden",
        width: "100%",
        userSelect: "none",
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <motion.div
        style={{
          display: "flex",
          width: "max-content",
          gap: 14,
          x: prefersReducedMotion ? 0 : x,
          willChange: "transform",
        }}
      >
        <div style={{ display: "flex", gap: 14, flexShrink: 0 }}>{children}</div>
        <div
          aria-hidden="true"
          style={{ display: "flex", gap: 14, flexShrink: 0 }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
