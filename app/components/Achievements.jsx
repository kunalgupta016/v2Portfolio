"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  LuAward,
  LuTrophy,
  LuStar,
  LuBrain,
  LuCpu,
  LuCodeXml,
  LuGamepad2,
} from "react-icons/lu";
import { achievements } from "../../lib/data/achievements";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import SplitText from "./reactbits/SplitText";
import MagicBento from "./reactbits/MagicBento";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ICONS = [
  <LuAward key="award" size={18} />,
  <LuTrophy key="trophy" size={18} />,
  <LuStar key="star" size={18} />,
  <LuBrain key="brain" size={18} />,
  <LuCpu key="cpu" size={18} />,
  <LuCodeXml key="code" size={18} />,
  <LuGamepad2 key="game" size={18} />,
];

export default function Achievements() {
  const stripRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !stripRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ach-card",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stripRef.current,
            start: "top 84%",
            once: true,
          },
        }
      );
    }, stripRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section id="achievements" className="section-padding section-tone-a">
      <div className="container-main">
        <div className="eyebrow">( 04 ) — Milestones</div>
        <SplitText
          as="h2"
          text="Achievements &"
          accent="Certifications"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.2rem, 4.8vw, 3.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            marginBottom: 12,
            color: "var(--text-primary)",
          }}
        />

        <p
          style={{
            fontSize: "1rem",
            color: "var(--text-secondary)",
            maxWidth: 520,
            marginBottom: 28,
          }}
        >
          Milestones, certifications, and experiences that shaped my journey.
        </p>

        <div
          ref={stripRef}
          className="achievements-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          {achievements.map((item, i) => (
            <div
              key={item.title}
              className="ach-card"
            >
              <MagicBento style={{ padding: 22, height: "100%", display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: "var(--accent-dim)",
                      border: "1px solid var(--accent-border)",
                      color: "var(--accent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {ICONS[i % ICONS.length]}
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: "0.68rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "1.12rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    lineHeight: 1.3,
                    marginBottom: 8,
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontSize: "0.86rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                    marginBottom: 16,
                  }}
                >
                  {item.description}
                </p>
                <span
                  aria-hidden="true"
                  style={{
                    display: "inline-block",
                    width: 22,
                    height: 3,
                    borderRadius: 99,
                    background: "var(--accent)",
                    marginTop: "auto",
                  }}
                />
              </MagicBento>
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .achievements-strip {
          scrollbar-width: thin;
          scrollbar-color: var(--border-hover) transparent;
        }
        .achievements-strip::-webkit-scrollbar {
          height: 6px;
        }
        .achievements-strip::-webkit-scrollbar-thumb {
          background: var(--border-hover);
          border-radius: var(--radius-full);
        }
      `}</style>
    </section>
  );
}
