"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import SplitText from "./reactbits/SplitText";
import { webApps, gamesProjects, cvProjects } from "../../lib/data/projects";

const INITIAL_VISIBLE = 3;

const tabs = [
  { id: "webapps", label: "Web Applications", count: webApps.length },
  { id: "games", label: "Games", count: gamesProjects.length },
  { id: "cv", label: "Computer Vision / Python", count: cvProjects.length },
];

export default function ProjectsSection() {
  const [activeTab, setActiveTab] = useState("webapps");
  const [showAll, setShowAll] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const allProjects =
    activeTab === "webapps"
      ? webApps
      : activeTab === "games"
        ? gamesProjects
        : cvProjects;
  const projects = showAll ? allProjects : allProjects.slice(0, INITIAL_VISIBLE);
  const hasMore = allProjects.length > INITIAL_VISIBLE;

  return (
    <section id="projects" className="section-padding section-tone-b">
      <div className="container-main">
        <div className="eyebrow">( 05 ) — Selected Work</div>
        <SplitText
          as="h2"
          text="Selected"
          accent="Projects"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.2rem, 4.8vw, 3.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            marginBottom: 28,
            color: "var(--text-primary)",
          }}
        />

        {/* Framer Motion layoutId Tab Switcher */}
        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            gap: 4,
            borderRadius: "var(--radius-full)",
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border)",
            padding: 4,
            marginBottom: 38,
            boxShadow: "var(--card-shadow)",
          }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setShowAll(false);
                }}
                style={{
                  position: "relative",
                  padding: "8px 20px",
                  borderRadius: "var(--radius-full)",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: active ? "var(--accent-contrast)" : "var(--text-secondary)",
                  transition: "color 0.25s ease",
                  zIndex: 1,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="project-tab-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--accent)",
                      zIndex: -1,
                    }}
                  />
                )}
                {tab.label}{" "}
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.72rem",
                    opacity: 0.85,
                    marginLeft: 4,
                  }}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Sticky-Stacking Project Rows */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 32,
              paddingBottom: activeTab === "webapps" ? 24 : 0,
            }}
          >
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={i}
                total={projects.length}
                onOpenDetails={() => setSelectedProject(project)}
                enableSticky={projects.length > 1}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {hasMore && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              style={{
                padding: "12px 28px",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--border)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-primary)",
                fontSize: "0.88rem",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "var(--card-shadow)",
                transition: "transform 0.2s ease, border-color 0.2s ease",
              }}
            >
              {showAll
                ? "Show Fewer Projects"
                : `More Projects (+${allProjects.length - INITIAL_VISIBLE})`}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
