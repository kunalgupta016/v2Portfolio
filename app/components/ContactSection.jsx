"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { FaGithub, FaLinkedinIn, FaXTwitter, FaInstagram } from "react-icons/fa6";
import { LuArrowUpRight, LuCheck, LuCopy } from "react-icons/lu";
import { profile, socials as socialsData } from "../../lib/data/profile";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import SplitText from "./reactbits/SplitText";

const socialIcons = {
  github: <FaGithub size={14} />,
  linkedin: <FaLinkedinIn size={14} />,
  twitter: <FaXTwitter size={14} />,
  instagram: <FaInstagram size={14} />,
};

const socials = socialsData.map((s) => ({
  icon: socialIcons[s.icon],
  link: s.href,
  label: s.label,
}));

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const fallbackCopy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
    } catch {
      // Ignore clipboard fallback failure.
    }
    document.body.removeChild(textarea);
  };

  const handleCopyEmail = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(profile.email).catch(() => fallbackCopy(profile.email));
    } else {
      fallbackCopy(profile.email);
    }
  };

  return (
    <section id="contact" className="section-padding section-tone-a">
      <div className="container-main">
        <div className="eyebrow">( 06 ) — Say Hello</div>
        <SplitText
          as="h2"
          text="Let's build"
          accent="something"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.4rem, 5.8vw, 4rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            lineHeight: 1.08,
            marginBottom: 34,
            maxWidth: 640,
            color: "var(--text-primary)",
          }}
        />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 18,
            marginBottom: 42,
            position: "relative",
          }}
        >
          <a
            href={`mailto:${profile.email}`}
            onClick={handleCopyEmail}
            className="contact-email-link"
            style={{
              display: "inline-flex",
              alignItems: "baseline",
              gap: 12,
              fontFamily: "var(--font-serif), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: "clamp(1.4rem, 4.2vw, 2.7rem)",
              color: "var(--text-primary)",
              borderBottom: "2px solid var(--border-hover)",
              paddingBottom: 8,
              transition: "color 0.25s ease, border-color 0.25s ease",
            }}
          >
            {profile.email}
            <LuArrowUpRight size={24} style={{ color: "var(--accent)", flexShrink: 0 }} />
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="pill-prompt-btn"
          >
            {copied ? <LuCheck size={13} /> : <LuCopy size={13} />}
            {copied ? "Copied!" : "Copy Email"}
          </button>

          <AnimatePresence>
            {copied && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.72rem",
                  color: "var(--success)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                ✓ Copied to clipboard
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        <div
          style={{
            display: "flex",
            gap: 48,
            flexWrap: "wrap",
            paddingTop: 28,
            borderTop: "1px solid var(--border)",
            marginBottom: 32,
          }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              Location
            </p>
            <p style={{ fontSize: "0.98rem", color: "var(--text-secondary)" }}>
              {profile.location}
            </p>
          </div>
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              Availability
            </p>
            <p style={{ fontSize: "0.98rem", color: "var(--text-secondary)" }}>
              Open to opportunities
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {socials.map((item) => (
            <a
              key={item.label}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-prompt-btn"
              style={{ padding: "8px 16px" }}
            >
              {item.icon}
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .contact-email-link:hover {
          color: var(--accent) !important;
          border-color: var(--accent) !important;
        }
        @media (max-width: 640px) {
          .contact-email-link {
            font-size: 1.35rem !important;
            word-break: break-all;
          }
        }
      `}</style>
    </section>
  );
}
