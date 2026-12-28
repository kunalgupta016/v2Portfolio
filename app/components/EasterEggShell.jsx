"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import {
  LuHouse,
  LuBriefcase,
  LuBookOpen,
  LuGamepad2,
  LuMagnet,
  LuSun,
  LuMoon,
  LuX,
} from "react-icons/lu";
import SnakeGame from "./SnakeGame";
import Dock from "./reactbits/Dock";
import { useTheme } from "./ThemeProvider";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import { smoothScrollToHash } from "../../lib/smoothScrollTo";

const PhysicsPlayground = dynamic(() => import("./PhysicsPlayground"), {
  ssr: false,
});

export default function EasterEggShell({ children }) {
  const [showGame, setShowGame] = useState(false);
  const [showPhysics, setShowPhysics] = useState(false);
  const [inputBuffer, setInputBuffer] = useState("");
  const prefersReducedMotion = usePrefersReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const secretCode = "game";
    const secretCode2 = "toy";
    const maxLen = Math.max(secretCode.length, secretCode2.length);

    const handleKeyDetection = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const key = e.key.toLowerCase();
      if (key.length === 1) {
        setInputBuffer((prev) => {
          const next = (prev + key).slice(-maxLen);
          if (next.endsWith(secretCode)) {
            setShowGame(true);
            return "";
          }
          if (!prefersReducedMotion && next.endsWith(secretCode2)) {
            setShowPhysics(true);
            return "";
          }
          return next;
        });
      }
      if (e.key === "Escape") {
        setShowGame(false);
        setShowPhysics(false);
      }
    };

    const openSnake = () => setShowGame(true);
    const openPhysics = () => {
      if (!prefersReducedMotion) setShowPhysics(true);
    };

    window.addEventListener("keydown", handleKeyDetection);
    window.addEventListener("open-snake-game", openSnake);
    window.addEventListener("open-physics-toy", openPhysics);
    return () => {
      window.removeEventListener("keydown", handleKeyDetection);
      window.removeEventListener("open-snake-game", openSnake);
      window.removeEventListener("open-physics-toy", openPhysics);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    document.body.style.overflow = showGame || showPhysics ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showGame, showPhysics]);

  const jumpTo = (hash) => {
    if (pathname !== "/") {
      router.push(`/${hash}`);
      return;
    }
    smoothScrollToHash({ preventDefault: () => {} }, hash);
  };

  const dockItems = [
    {
      label: "Home",
      icon: <LuHouse size={18} />,
      onClick: () => jumpTo("#home"),
    },
    {
      label: "Projects",
      icon: <LuBriefcase size={18} />,
      onClick: () => jumpTo("#projects"),
    },
    {
      label: "Blogs",
      icon: <LuBookOpen size={18} />,
      active: pathname?.startsWith("/blogs"),
      onClick: () => router.push("/blogs"),
    },
    { divider: true },
    {
      label: "Play Snake (type 'game')",
      icon: <LuGamepad2 size={18} />,
      onClick: () => setShowGame(true),
    },
    ...(!prefersReducedMotion
      ? [
          {
            label: "Physics Toy (type 'toy')",
            icon: <LuMagnet size={18} />,
            onClick: () => setShowPhysics(true),
          },
        ]
      : []),
    { divider: true },
    {
      label: `Switch to ${theme === "light" ? "Dark" : "Light"} Mode`,
      icon: theme === "light" ? <LuMoon size={18} /> : <LuSun size={18} />,
      onClick: toggleTheme,
    },
  ];

  return (
    <>
      {children}

      {/* Sleek React Bits Bottom Dock */}
      {!showGame && !showPhysics && <Dock items={dockItems} />}

      {/* Snake Modal (Warm Editorial Styled) */}
      {showGame && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGame(false);
          }}
          data-lenis-prevent
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(20, 18, 16, 0.86)",
            backdropFilter: "blur(8px)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            data-lenis-prevent
            style={{
              position: "relative",
              backgroundColor: "var(--bg-surface)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              maxWidth: "95vw",
              maxHeight: "92vh",
              overflowY: "auto",
              overflowX: "hidden",
              boxShadow: "var(--card-shadow-hover)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.72rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--accent)",
                }}
              >
                Easter Egg // Snake
              </span>
              <button
                type="button"
                onClick={() => setShowGame(false)}
                aria-label="Close Snake Game"
                style={{
                  width: 30,
                  height: 30,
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
                <LuX size={15} />
              </button>
            </div>
            <div style={{ padding: "18px 20px 20px" }}>
              <SnakeGame />
              <div
                style={{
                  textAlign: "center",
                  color: "var(--text-muted)",
                  marginTop: 10,
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.7rem",
                }}
              >
                Tap ✕ or press Esc to close
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Physics Playground Modal */}
      {showPhysics && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPhysics(false);
          }}
          data-lenis-prevent
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(20, 18, 16, 0.86)",
            backdropFilter: "blur(8px)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            data-lenis-prevent
            style={{
              position: "relative",
              backgroundColor: "var(--bg-surface)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              maxWidth: "95vw",
              maxHeight: "92vh",
              overflowY: "auto",
              overflowX: "hidden",
              boxShadow: "var(--card-shadow-hover)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.72rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--accent)",
                }}
              >
                Matter.js // Physics Toy
              </span>
              <button
                type="button"
                onClick={() => setShowPhysics(false)}
                aria-label="Close Physics Toy"
                style={{
                  width: 30,
                  height: 30,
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
                <LuX size={15} />
              </button>
            </div>
            <div style={{ padding: "18px 20px 20px" }}>
              <PhysicsPlayground />
              <div
                style={{
                  textAlign: "center",
                  color: "var(--text-muted)",
                  marginTop: 10,
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.7rem",
                }}
              >
                Tap ✕ or press Esc to close
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
