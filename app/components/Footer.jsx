"use client";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { socials } from "../../lib/data/profile";

const footerIcons = {
  github: <FaGithub size={15} />,
  linkedin: <FaLinkedinIn size={15} />,
  twitter: <FaXTwitter size={15} />,
};

const footerLinks = socials
  .filter((s) => footerIcons[s.icon])
  .map((s) => ({ icon: footerIcons[s.icon], href: s.href, label: s.label }));

export default function Footer() {
  return (
    <footer
      className="section-tone-a"
      style={{
        borderTop: "1px solid var(--border)",
        padding: "32px 24px 104px",
      }}
    >
      <div
        className="container-main"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} Kunal Gupta.
          <span
            style={{
              display: "block",
              marginTop: 4,
              fontFamily: "var(--font-mono), monospace",
              fontSize: "0.72rem",
              color: "var(--text-muted)",
            }}
          >
            Try typing{" "}
            <kbd
              style={{
                backgroundColor: "var(--bg-elevated)",
                padding: "1px 6px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                color: "var(--accent)",
              }}
            >
              game
            </kbd>{" "}
            or{" "}
            <kbd
              style={{
                backgroundColor: "var(--bg-elevated)",
                padding: "1px 6px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                color: "var(--accent)",
              }}
            >
              toy
            </kbd>{" "}
            anywhere on the site.
          </span>
        </p>

        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          {footerLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: "1px solid var(--border)",
                background: "var(--bg-surface)",
                color: "var(--text-secondary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "border-color 0.2s, color 0.2s",
              }}
            >
              {item.icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
