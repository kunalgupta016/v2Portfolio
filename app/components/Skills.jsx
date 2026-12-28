"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skillCategories } from "../../lib/data/skills";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import SplitText from "./reactbits/SplitText";
import ScrollVelocity from "./reactbits/ScrollVelocity";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Skills() {
  const gridRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const allSkills = skillCategories.flatMap((cat) => cat.skills);

  useEffect(() => {
    if (prefersReducedMotion || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".skill-cat-card",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section id="skills" className="section-padding section-tone-a">
      <div className="container-main">
        <div className="eyebrow">( 02 ) — Capabilities</div>
        <SplitText
          as="h2"
          text="Skills &"
          accent="Tools"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.2rem, 4.8vw, 3.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            marginBottom: 32,
            color: "var(--text-primary)",
          }}
        />

        {/* React Bits ScrollVelocity Kinetic Tech Strip */}
        <div
          style={{
            marginBottom: 36,
            padding: "14px 0",
            borderTop: "1px solid var(--border)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <ScrollVelocity baseVelocity={3.2}>
            {allSkills.map((skill) => (
              <div
                key={skill.name}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "8px 16px",
                  borderRadius: "var(--radius-full)",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.76rem",
                  color: "var(--text-primary)",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 18,
                    height: 18,
                    borderRadius: skill.iconBg ? "50%" : 0,
                    backgroundColor: skill.iconBg || "transparent",
                    padding: skill.iconBg ? 2 : 0,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={skill.icon}
                    alt={skill.name}
                    width={skill.iconBg ? 12 : 16}
                    height={skill.iconBg ? 12 : 16}
                    style={{ objectFit: "contain" }}
                    loading="lazy"
                  />
                </span>
                {skill.name}
              </div>
            ))}
          </ScrollVelocity>
        </div>

        {/* Categorized Paper Matrix */}
        <div
          ref={gridRef}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {skillCategories.map((category, idx) => (
            <div
              key={category.title}
              className="paper-card skill-cat-card"
              style={{ padding: 22 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 16,
                  paddingBottom: 10,
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <h3
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.74rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                  }}
                >
                  {category.title}
                </h3>
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.68rem",
                    color: "var(--accent)",
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="skill-pill"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "7px 13px",
                      borderRadius: "var(--radius-full)",
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      fontSize: "0.83rem",
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      transition: "all 0.22s ease",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 18,
                        height: 18,
                        borderRadius: skill.iconBg ? "50%" : 0,
                        backgroundColor: skill.iconBg || "transparent",
                        padding: skill.iconBg ? 2 : 0,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={skill.icon}
                        alt={skill.name}
                        width={skill.iconBg ? 12 : 16}
                        height={skill.iconBg ? 12 : 16}
                        style={{ objectFit: "contain" }}
                        loading="lazy"
                      />
                    </span>
                    {skill.name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .skill-pill:hover {
          border-color: var(--accent) !important;
          color: var(--text-primary) !important;
          background: var(--accent-dim) !important;
          transform: translateY(-1px);
        }
      `}</style>
    </section>
  );
}
