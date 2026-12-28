"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "../../lib/data/profile";
import { experience as timeline } from "../../lib/data/experience";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import SplitText from "./reactbits/SplitText";
import MagicBento from "./reactbits/MagicBento";
import LanyardBadge from "./reactbits/LanyardBadge";
import ResumeQR from "./ResumeQR";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function AboutSection() {
  const timelineRef = useRef(null);
  const spineRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Scroll-drawn timeline spine & staggered milestone reveal
  useEffect(() => {
    if (prefersReducedMotion || !timelineRef.current || !spineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 78%",
            end: "bottom 72%",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        ".journey-item",
        { opacity: 0, x: 18 },
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section id="about" className="section-padding section-tone-b">
      <div className="container-main">
        <div className="eyebrow">( 01 ) — Introduction</div>
        <SplitText
          as="h2"
          text="About"
          accent="Me"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.2rem, 4.8vw, 3.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            marginBottom: 40,
            color: "var(--text-primary)",
          }}
        />

        {/* Maya Lind-inspired Editorial Bento */}
        <div
          className="about-bento-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.12fr) minmax(0, 0.95fr)",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          {/* Left Bento: Physics Lanyard + Bio */}
          <MagicBento style={{ padding: 28 }}>
            <div
              className="about-bio-inner"
              style={{
                display: "grid",
                gridTemplateColumns: "220px minmax(0, 1fr)",
                gap: 26,
                alignItems: "start",
              }}
            >
              <LanyardBadge
                name={profile.name}
                role="Quantum & Full Stack @ DRDO"
                badge="Top 0.2% LeetCode · 1000+"
                location={profile.location}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    width: "fit-content",
                    padding: "5px 12px",
                    borderRadius: "var(--radius-full)",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.7rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span style={{ position: "relative", width: 8, height: 8 }}>
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "50%",
                        background: "var(--success)",
                      }}
                    />
                    {!prefersReducedMotion && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: "50%",
                          background: "var(--success)",
                          animation: "pulse-halo 2s ease-out infinite",
                        }}
                      />
                    )}
                  </span>
                  Available for SWE & AI roles
                </div>

                {profile.bio.map((paragraph, i) => (
                  <p
                    key={i}
                    style={{
                      fontSize: "0.97rem",
                      lineHeight: 1.75,
                      color: "var(--text-secondary)",
                    }}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </MagicBento>

          {/* Right Bento: Scroll-drawn Experience Timeline */}
          <motion.div
            ref={timelineRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="paper-card"
            style={{ padding: 28 }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 24,
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-serif), Georgia, serif",
                  fontSize: "1.45rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                My Journey
              </h3>
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.68rem",
                  color: "var(--accent)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                {timeline.length} Roles
              </span>
            </div>

            <div style={{ position: "relative", paddingLeft: 24 }}>
              {/* Background static track */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 5,
                  top: 8,
                  bottom: 8,
                  width: 1,
                  backgroundColor: "var(--border)",
                }}
              />
              {/* Scroll-drawn terracotta spine */}
              <div
                ref={spineRef}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 5,
                  top: 8,
                  bottom: 8,
                  width: 2,
                  marginLeft: -0.5,
                  backgroundColor: "var(--accent)",
                  transformOrigin: "top center",
                }}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {timeline.map((item, i) => (
                  <div
                    key={`${item.org}-${i}`}
                    className="journey-item"
                    style={{ position: "relative" }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: -23,
                        top: 6,
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        backgroundColor: i === 0 ? "var(--accent)" : "var(--bg-surface)",
                        border: "2px solid var(--accent)",
                      }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: "0.72rem",
                        color: "var(--accent)",
                        fontWeight: 600,
                      }}
                    >
                      {item.period}
                    </span>
                    <h4
                      style={{
                        fontSize: "0.98rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        marginTop: 2,
                      }}
                    >
                      {item.title}{" "}
                      <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                        @ {item.org}
                      </span>
                    </h4>
                    <p
                      style={{
                        fontSize: "0.86rem",
                        color: "var(--text-secondary)",
                        marginTop: 4,
                        lineHeight: 1.55,
                      }}
                    >
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <ResumeQR />
      </div>

      <style jsx global>{`
        @media (max-width: 980px) {
          .about-bento-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 640px) {
          .about-bio-inner {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
