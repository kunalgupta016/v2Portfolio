"use client";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuArrowRight, LuGamepad2, LuMagnet, LuSparkles } from "react-icons/lu";
import { smoothScrollToHash } from "../../lib/smoothScrollTo";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import SplitText from "./reactbits/SplitText";
import BlurText from "./reactbits/BlurText";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const roles = [
  "Full Stack Developer",
  "Quantum Engineer @ DRDO",
  "Game & CV Creator",
  "Top 0.2% LeetCode Solver",
];

export default function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const sectionRef = useRef(null);
  const textColRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Typewriter cycling
  useEffect(() => {
    if (prefersReducedMotion) {
      setText(roles[0]);
      return;
    }
    const currentRole = roles[roleIndex];
    let timeout;

    if (!isDeleting && text === currentRole) {
      timeout = setTimeout(() => setIsDeleting(true), 1900);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    } else {
      timeout = setTimeout(
        () => {
          setText(
            isDeleting
              ? currentRole.substring(0, text.length - 1)
              : currentRole.substring(0, text.length + 1)
          );
        },
        isDeleting ? 34 : 68
      );
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, roleIndex, prefersReducedMotion]);

  // Subtle GPU scroll parallax on the hero text column
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !textColRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to(textColRef.current, {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="section-tone-a"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        padding: "112px 24px 72px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="container-main">
        <div
          className="hero-split-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 0.95fr)",
            gap: 48,
            alignItems: "center",
          }}
        >
          {/* Left Column — Editorial Identity */}
          <div ref={textColRef} style={{ minWidth: 0 }}>
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="eyebrow"
            >
              ( 00 ) — Portfolio / 2026
            </motion.div>

            <h1
              style={{
                fontFamily: "var(--font-serif), Georgia, serif",
                fontSize: "clamp(3.3rem, 7.6vw, 5.8rem)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 0.94,
                color: "var(--text-primary)",
                marginBottom: 20,
              }}
            >
              <SplitText
                as="span"
                text="Kunal"
                triggerOnScroll={false}
                delay={0.05}
                style={{ display: "block" }}
              />
              <SplitText
                as="span"
                accent="Gupta"
                triggerOnScroll={false}
                delay={0.14}
                style={{ display: "block" }}
              />
            </h1>

            {/* Typewriter Role Line */}
            <div
              style={{
                fontFamily: "var(--font-sans), sans-serif",
                fontSize: "clamp(1.1rem, 2.2vw, 1.45rem)",
                fontWeight: 500,
                color: "var(--text-primary)",
                minHeight: "1.9em",
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>{text}</span>
              {!prefersReducedMotion && (
                <span
                  aria-hidden="true"
                  style={{
                    display: "inline-block",
                    width: 2,
                    height: "1.15em",
                    backgroundColor: "var(--accent)",
                    animation: "blink 1s step-end infinite",
                  }}
                />
              )}
            </div>

            <BlurText
              text="Final-year CS student · 1000+ LeetCode problems in C++ (Top 0.2%) · Engineering full-stack MERN, AI & Three.js products."
              delay={0.18}
              style={{
                fontSize: "1rem",
                lineHeight: 1.7,
                color: "var(--text-secondary)",
                maxWidth: 540,
                marginBottom: 28,
              }}
            />

            {/* Primary CTAs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <a
                href="#projects"
                onClick={(e) => smoothScrollToHash(e, "#projects")}
                className="btn-editorial-primary"
              >
                Explore Projects <LuArrowRight size={15} />
              </a>
              <a
                href="#contact"
                onClick={(e) => smoothScrollToHash(e, "#contact")}
                className="btn-editorial-secondary"
              >
                Get in Touch
              </a>
            </motion.div>

            {/* MotionSites-inspired Interactive Pill Prompts */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}
            >
              <button
                type="button"
                className="pill-prompt-btn"
                onClick={() => window.dispatchEvent(new Event("open-snake-game"))}
              >
                <LuGamepad2 size={13} /> Play Snake [game]
              </button>
              {!prefersReducedMotion && (
                <button
                  type="button"
                  className="pill-prompt-btn"
                  onClick={() => window.dispatchEvent(new Event("open-physics-toy"))}
                >
                  <LuMagnet size={13} /> Physics Toy [toy]
                </button>
              )}
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: "var(--radius-full)",
                  background: "var(--success-bg)",
                  border: "1px solid var(--success-border)",
                  color: "var(--success)",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.68rem",
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "var(--success)",
                    position: "relative",
                  }}
                />
                Open to opportunities
              </span>
            </motion.div>
          </div>

          {/* Right Column — Interactive 3D Developer Character */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: "relative" }}
          >
            <div
              className="paper-card"
              style={{
                padding: "18px 16px 26px",
                borderRadius: "var(--radius-xl)",
                background: "var(--bg-surface)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                  padding: "0 8px",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.66rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <LuSparkles size={12} style={{ color: "var(--accent)" }} /> Interactive 3D
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.66rem",
                    color: "var(--text-muted)",
                  }}
                >
                  ALWAR, IN · 27.55° N
                </span>
              </div>

              <HeroScene />
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx global>{`
        @media (max-width: 920px) {
          .hero-split-grid {
            grid-template-columns: 1fr !important;
            gap: 36px !important;
          }
        }
      `}</style>
    </section>
  );
}
