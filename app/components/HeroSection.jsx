"use client";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuArrowRight, LuGamepad2, LuMagnet } from "react-icons/lu";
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
  const contentRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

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

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !contentRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to(contentRef.current, {
        yPercent: -18,
        opacity: 0.25,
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
        justifyContent: "center",
        padding: "112px 24px 80px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Three.js "KUNAL" Particle Assembly Layer */}
      <HeroScene />

      <div
        ref={contentRef}
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          maxWidth: 760,
          margin: "0 auto",
        }}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="eyebrow"
          style={{ justifyContent: "center" }}
        >
          ( 00 ) — Portfolio / 2026
        </motion.div>

        <SplitText
          as="h1"
          text="Kunal"
          accent="Gupta"
          triggerOnScroll={false}
          delay={0.08}
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(3.2rem, 8vw, 6rem)",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 0.98,
            color: "var(--text-primary)",
            marginBottom: 18,
          }}
        />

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
            justifyContent: "center",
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
            maxWidth: 580,
            margin: "0 auto 28px",
          }}
        />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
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

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 8,
            alignItems: "center",
          }}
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
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.6 }}
        style={{
          position: "absolute",
          bottom: 28,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          zIndex: 1,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.68rem",
            color: "var(--text-muted)",
            letterSpacing: "0.14em",
          }}
        >
          SCROLL
        </span>
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          style={{
            width: 1,
            height: 22,
            backgroundColor: "var(--accent)",
          }}
        />
      </motion.div>
    </section>
  );
}
