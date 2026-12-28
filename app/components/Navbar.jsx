"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { LuSun, LuMoon, LuArrowUpRight, LuMenu, LuX, LuGamepad2 } from "react-icons/lu";
import { smoothScrollToHash } from "../../lib/smoothScrollTo";
import { profile } from "../../lib/data/profile";
import { useTheme } from "./ThemeProvider";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "DSA", href: "#leetcode" },
  { label: "Projects", href: "#projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const links = navLinks.map((link) => ({
    ...link,
    href:
      pathname !== "/" && link.href.startsWith("#")
        ? `/${link.href}`
        : link.href,
  }));
  const homeHref = pathname === "/" ? "#home" : "/#home";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="print:hidden"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: scrolled ? "10px 18px" : "14px 24px",
        transition: "padding 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        pointerEvents: "none",
      }}
    >
      <nav
        aria-label="Primary"
        style={{
          maxWidth: scrolled ? 1020 : 1120,
          margin: "0 auto",
          padding: "10px 18px",
          borderRadius: "var(--radius-full)",
          backgroundColor: "var(--bg-nav)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid var(--border)",
          boxShadow: "var(--card-shadow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          pointerEvents: "auto",
          transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Monogram */}
        <a
          href={homeHref}
          onClick={(e) => smoothScrollToHash(e, homeHref)}
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontStyle: "italic",
            fontSize: "1.45rem",
            fontWeight: 600,
            color: "var(--text-primary)",
            letterSpacing: "-0.02em",
            lineHeight: 1,
          }}
        >
          Kunal<span style={{ color: "var(--accent)" }}>.</span>
        </a>

        {/* Desktop Nav Links */}
        <div
          className="desktop-nav"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => smoothScrollToHash(e, link.href)}
              className="editorial-nav-link"
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.72rem",
                fontWeight: 500,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "var(--text-secondary)",
                padding: "4px 2px",
                transition: "color 0.2s ease",
              }}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right Controls: Snake Easter Egg + Theme Toggle + Resume CTA + Mobile Menu */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("open-snake-game"))}
            aria-label="Play Snake Game"
            title="Play Snake (or type 'game')"
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "border-color 0.2s ease, transform 0.2s ease",
            }}
          >
            <LuGamepad2 size={15} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "Warm Charcoal Dark" : "Warm Alabaster Light"} mode`}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "border-color 0.2s ease, transform 0.2s ease",
            }}
          >
            {theme === "light" ? <LuMoon size={15} /> : <LuSun size={15} />}
          </button>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="desktop-resume-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 15px",
              borderRadius: "var(--radius-full)",
              background: "var(--accent)",
              color: "var(--accent-contrast)",
              fontSize: "0.78rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
              transition: "background-color 0.2s ease, transform 0.2s ease",
            }}
          >
            Resume <LuArrowUpRight size={14} />
          </a>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="mobile-toggle"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{
              display: "none",
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {isOpen ? <LuX size={16} /> : <LuMenu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              marginTop: 8,
              borderRadius: "var(--radius-lg)",
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              boxShadow: "var(--card-shadow-hover)",
              padding: "16px 20px",
              pointerEvents: "auto",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    setIsOpen(false);
                    smoothScrollToHash(e, link.href);
                  }}
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.82rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "var(--text-primary)",
                    padding: "6px 0",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="btn-editorial-primary"
                style={{ marginTop: 4 }}
              >
                View Resume <LuArrowUpRight size={15} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .editorial-nav-link:hover {
          color: var(--accent) !important;
        }
        @media (max-width: 880px) {
          .desktop-nav,
          .desktop-resume-btn {
            display: none !important;
          }
          .mobile-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </motion.header>
  );
}
