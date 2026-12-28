"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuDownload,
  LuGlobe,
  LuMonitor,
  LuCrosshair,
} from "react-icons/lu";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import TiltedCard from "./reactbits/TiltedCard";
import Stack from "./reactbits/Stack";

/**
 * Editorial project card with MotionSites-inspired sticky-stacking depth
 * on desktop scroll + React Bits TiltedCard & interactive Stack gallery.
 */
export default function ProjectCard({
  project,
  index = 0,
  total = 1,
  onOpenDetails,
  enableSticky = true,
}) {
  // Non-sticky outer slot tracked by useScroll so progress smoothly advances
  // while the inner card stays pinned at its sticky offset.
  const slotRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const stickyActive = enableSticky && !prefersReducedMotion;

  const { scrollYProgress } = useScroll({
    target: slotRef,
    offset: ["start start", "end start"],
  });

  const targetScale = Math.max(0.92, 1 - (total - 1 - index) * 0.025);
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  const images = project.images ?? [];
  const reversed = index % 2 === 1;

  return (
    <div
      ref={slotRef}
      className={stickyActive ? "project-sticky-slot" : ""}
      style={{
        position: "relative",
        minHeight: stickyActive ? "clamp(380px, 52vh, 470px)" : "auto",
        zIndex: index + 1,
      }}
    >
      <motion.div
        className={stickyActive ? "project-sticky-card" : ""}
        style={{
          position: stickyActive ? "sticky" : "relative",
          top: stickyActive ? `calc(84px + ${index * 18}px)` : "auto",
          scale: stickyActive ? scale : 1,
          transformOrigin: "top center",
          willChange: "transform",
        }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className="paper-card project-row"
          style={{
            display: "flex",
            flexDirection: reversed ? "row-reverse" : "row",
            alignItems: "center",
            gap: 36,
            padding: 30,
          }}
        >
          {/* Media: React Bits TiltedCard + Stack (no heavy Curtains WebGL contexts) */}
          <div className="project-row-media" style={{ flex: "0 0 46%", minWidth: 0 }}>
            <TiltedCard maxTilt={5} scale={1.01}>
              {images.length > 0 ? (
                <Stack
                  images={images}
                  title={project.title}
                  onExpand={onOpenDetails}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    aspectRatio: "16 / 10",
                    borderRadius: "var(--radius-md)",
                    border: "1px dashed var(--border-hover)",
                    background: "var(--bg-elevated)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: 20,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      background: "var(--accent-dim)",
                      border: "1px solid var(--accent-border)",
                      color: "var(--accent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LuCrosshair size={22} />
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: "0.72rem",
                      color: "var(--text-primary)",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    OpenCV + MediaPipe Hand Tracking
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-muted)",
                      maxWidth: 260,
                    }}
                  >
                    Local Python Desktop Executable ({project.fileName})
                  </div>
                </div>
              )}
            </TiltedCard>
          </div>

          {/* Details */}
          <div style={{ flex: 1, position: "relative", minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.7rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--accent)",
                }}
              >
                {project.type === "download" ? <LuMonitor size={13} /> : <LuGlobe size={13} />}
                {project.type === "download" ? "Desktop CV App" : "Web Application"}
              </span>

              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-serif), Georgia, serif",
                  fontStyle: "italic",
                  fontSize: "2.4rem",
                  fontWeight: 600,
                  color: "var(--border-hover)",
                  lineHeight: 1,
                }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <h3
              style={{
                fontFamily: "var(--font-serif), Georgia, serif",
                fontSize: "clamp(1.45rem, 2.6vw, 1.9rem)",
                fontWeight: 600,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
                marginBottom: 10,
                lineHeight: 1.2,
              }}
            >
              {project.title}
            </h3>

            <p
              style={{
                fontSize: "0.94rem",
                color: "var(--text-secondary)",
                lineHeight: 1.7,
                marginBottom: 18,
              }}
            >
              {project.description}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 22 }}>
              {project.tech.map((tech) => (
                <span
                  key={tech}
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.7rem",
                    padding: "4px 11px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text-secondary)",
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
                  className="btn-editorial-secondary"
                  style={{ width: "fit-content", padding: "9px 18px" }}
                >
                  <LuDownload size={14} /> Download for {project.os}
                </a>
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.7rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {project.fileName} · ~{project.fileSizeMB}MB · runs locally
                </span>
              </div>
            ) : (
              project.link && (
                <div className="project-actions">
                  {project.caseStudy && (
                    <Link
                      className="project-case-study-link"
                      href={`/projects/${project.slug}`}
                    >
                      Read case study <LuArrowUpRight size={15} />
                    </Link>
                  )}
                  <a
                    className="project-live-link"
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View project <LuArrowRight size={15} />
                  </a>
                </div>
              )
            )}
          </div>
        </div>
      </motion.div>

      <style jsx global>{`
        @media (max-width: 860px) {
          .project-sticky-slot {
            min-height: auto !important;
          }
          .project-sticky-card {
            position: relative !important;
            top: auto !important;
            transform: none !important;
          }
          .project-row {
            flex-direction: column !important;
            padding: 20px !important;
            gap: 22px !important;
          }
          .project-row-media {
            flex: 1 1 auto !important;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
