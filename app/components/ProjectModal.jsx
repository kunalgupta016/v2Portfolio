"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { LuX, LuArrowUpRight, LuArrowRight, LuDownload } from "react-icons/lu";

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!project) return null;

  const images = project.images ?? [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-lenis-prevent
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(20, 18, 16, 0.82)",
        backdropFilter: "blur(8px)",
        zIndex: 99999,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "44px 18px",
        overflowY: "auto",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        data-lenis-prevent
        className="paper-card"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 880,
          padding: 36,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1px solid var(--border)",
            background: "var(--bg-elevated)",
            color: "var(--text-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <LuX size={16} />
        </button>

        <div className="eyebrow">
          {project.type === "download" ? "Desktop CV — Downloadable" : "Project Preview"}
        </div>

        <h3
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            marginBottom: 20,
            color: "var(--text-primary)",
          }}
        >
          {project.title}
        </h3>

        {images.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: images.length > 1 ? "1fr 1fr" : "1fr",
              gap: 12,
              marginBottom: 24,
            }}
            className="project-modal-gallery"
          >
            {images.map((src, i) => (
              <div
                key={src}
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "16 / 10",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  border: "1px solid var(--border)",
                  background: "var(--bg-elevated)",
                  gridColumn:
                    images.length > 1 && i === 0 && images.length % 2 !== 0
                      ? "1 / -1"
                      : "auto",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${project.title} screenshot ${i + 1}`}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ))}
          </div>
        )}

        <p
          style={{
            fontSize: "0.98rem",
            lineHeight: 1.75,
            color: "var(--text-secondary)",
            marginBottom: 22,
          }}
        >
          {project.description}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 26 }}>
          {project.tech.map((tech) => (
            <span
              key={tech}
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.72rem",
                padding: "4px 12px",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--accent-dim)",
                border: "1px solid var(--accent-border)",
                color: "var(--accent)",
                fontWeight: 500,
              }}
            >
              {tech}
            </span>
          ))}
        </div>

        {project.type === "download" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <a
              href={project.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-primary"
              style={{ width: "fit-content" }}
            >
              <LuDownload size={15} /> Download for {project.os}
            </a>
            <span
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.74rem",
                color: "var(--text-muted)",
              }}
            >
              {project.fileName} · ~{project.fileSizeMB}MB · runs locally
            </span>
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {project.caseStudy && (
              <Link href={`/projects/${project.slug}`} className="btn-editorial-secondary">
                Read Case Study <LuArrowRight size={15} />
              </Link>
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial-primary"
              >
                Visit Live Site <LuArrowUpRight size={15} />
              </a>
            )}
          </div>
        )}
      </motion.div>

      <style jsx global>{`
        @media (max-width: 640px) {
          .project-modal-gallery {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </motion.div>
  );
}
