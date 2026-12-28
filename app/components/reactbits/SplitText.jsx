"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "../../../lib/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * React Bits-style SplitText — animates words/characters into place on mount or scroll.
 */
export default function SplitText({
  text = "",
  accent = "",
  as: Tag = "h2",
  triggerOnScroll = true,
  delay = 0,
  stagger = 0.045,
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!containerRef.current) return;
    const targets = containerRef.current.querySelectorAll(".rb-split-inner");
    if (!targets.length) return;

    if (prefersReducedMotion) {
      gsap.set(targets, { yPercent: 0, opacity: 1 });
      return;
    }

    const animConfig = {
      yPercent: 0,
      opacity: 1,
      duration: 0.72,
      ease: "power3.out",
      stagger,
      delay,
    };

    if (triggerOnScroll) {
      animConfig.scrollTrigger = {
        trigger: containerRef.current,
        start: "top 86%",
        once: true,
      };
    }

    const tween = gsap.fromTo(
      targets,
      { yPercent: 108, opacity: 0 },
      animConfig
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, stagger, triggerOnScroll, prefersReducedMotion]);

  const words = text.split(" ").filter(Boolean);
  const accentWords = accent ? accent.split(" ").filter(Boolean) : [];

  return (
    <Tag ref={containerRef} className={className} style={style}>
      {words.map((word, idx) => (
        <span
          key={`w-${idx}`}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "bottom",
            paddingBottom: "0.06em",
            marginBottom: "-0.06em",
          }}
        >
          <span
            className="rb-split-inner"
            style={{ display: "inline-block", willChange: "transform, opacity" }}
          >
            {word}
            {idx < words.length - 1 || accentWords.length > 0 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
      {accentWords.length > 0 && (
        <span className="gradient-text">
          {accentWords.map((word, idx) => (
            <span
              key={`a-${idx}`}
              style={{
                display: "inline-block",
                overflow: "hidden",
                verticalAlign: "bottom",
                paddingBottom: "0.06em",
                marginBottom: "-0.06em",
              }}
            >
              <span
                className="rb-split-inner"
                style={{ display: "inline-block", willChange: "transform, opacity" }}
              >
                {word}
                {idx < accentWords.length - 1 ? "\u00A0" : ""}
              </span>
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}
