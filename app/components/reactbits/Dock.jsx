"use client";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

function DockIcon({ item, mouseX, reduced }) {
  const ref = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    if (reduced || !ref.current || val === Infinity) return 200;
    const bounds = ref.current.getBoundingClientRect();
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-120, 0, 120], [40, 56, 40]);
  const width = useSpring(widthSync, { mass: 0.15, stiffness: 220, damping: 16 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      aria-label={item.label}
      title={item.label}
      style={{
        width: reduced ? 40 : width,
        height: reduced ? 40 : width,
        borderRadius: "50%",
        border: "1px solid var(--border)",
        background: item.active ? "var(--accent)" : "var(--bg-elevated)",
        color: item.active ? "var(--accent-contrast)" : "var(--text-primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        position: "relative",
        flexShrink: 0,
      }}
      whileTap={{ scale: 0.92 }}
      className="rb-dock-btn"
    >
      {item.icon}
    </motion.button>
  );
}

/**
 * React Bits-style Dock — macOS-inspired magnification bar for fast site
 * navigation, theme switching, and Snake/Physics Easter eggs.
 */
export default function Dock({ items = [] }) {
  const mouseX = useMotionValue(Infinity);
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="print:hidden"
      style={{
        position: "fixed",
        bottom: 18,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 90,
        pointerEvents: "auto",
      }}
    >
      <div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          height: 58,
          padding: "8px 12px",
          borderRadius: "var(--radius-full)",
          background: "var(--bg-dock)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid var(--border)",
          boxShadow: "var(--card-shadow-hover)",
        }}
      >
        {items.map((item, idx) =>
          item.divider ? (
            <div
              key={`div-${idx}`}
              style={{
                width: 1,
                height: 26,
                alignSelf: "center",
                background: "var(--border)",
                margin: "0 2px",
              }}
            />
          ) : (
            <DockIcon
              key={item.label}
              item={item}
              mouseX={mouseX}
              reduced={prefersReducedMotion}
            />
          )
        )}
      </div>
    </motion.div>
  );
}
