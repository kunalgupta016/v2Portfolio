"use client";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

/**
 * React Bits-style BlurText — words smoothly resolve into sharp editorial ink.
 */
export default function BlurText({
  text = "",
  delay = 0.08,
  as: Tag = "p",
  className = "",
  style = {},
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const words = text.split(" ").filter(Boolean);
  const MotionTag = motion[Tag] || motion.p;

  if (prefersReducedMotion) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <MotionTag className={className} style={style}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: 0.48,
            delay: delay + index * 0.035,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ display: "inline-block", willChange: "transform, opacity" }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </MotionTag>
  );
}
