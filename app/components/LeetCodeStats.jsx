"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { LuFlame, LuCalendar, LuTrophy, LuArrowUpRight } from "react-icons/lu";
import SplitText from "./reactbits/SplitText";
import MagicBento from "./reactbits/MagicBento";
import { useTheme } from "./ThemeProvider";

const LEETCODE_URL = "https://leetcode.com/u/Kunal016/";
const GITHUB_URL = "https://github.com/kunalgupta016";

const DIFF = [
  { key: "easySolved", label: "Easy", color: "var(--success)", bg: "var(--success-bg)" },
  { key: "mediumSolved", label: "Medium", color: "var(--warning)", bg: "var(--warning-bg)" },
  { key: "hardSolved", label: "Hard", color: "var(--danger)", bg: "var(--danger-bg)" },
];

const GH_COLORS_LIGHT = ["#EFECE6", "#BBF7D0", "#4ADE80", "#16A34A", "#15803D"];
const GH_COLORS_DARK = ["#26221E", "#14532D", "#15803D", "#22C55E", "#4ADE80"];

function useCountUp(target, duration = 1200, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started || !target) return;
    let t0 = null;
    let frameId;
    const frame = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [target, started, duration]);
  return val;
}

function MultiDonut({ easy, medium, hard, total, animate }) {
  const SIZE = 148;
  const INNER = 98;

  const easyPct = total ? (easy / total) * 100 : 0;
  const mediumPct = total ? (medium / total) * 100 : 0;
  const hardPct = total ? (hard / total) * 100 : 0;

  const GAP = 0.7;
  const easyEnd = easyPct;
  const medStart = easyEnd + GAP;
  const medEnd = medStart + mediumPct;
  const hardStart = medEnd + GAP;
  const hardEnd = hardStart + hardPct;

  const gradient = animate
    ? `conic-gradient(
        var(--success) 0% ${easyEnd}%,
        transparent ${easyEnd}% ${medStart}%,
        var(--warning) ${medStart}% ${medEnd}%,
        transparent ${medEnd}% ${hardStart}%,
        var(--danger) ${hardStart}% ${hardEnd}%,
        var(--border) ${hardEnd}% 100%
      )`
    : "conic-gradient(var(--border) 0% 100%)";

  const count = useCountUp(total, 1150, animate);

  return (
    <div
      style={{
        position: "relative",
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        background: gradient,
        transition: "background 1.2s cubic-bezier(0.16,1,0.3,1)",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          width: INNER,
          height: INNER,
          borderRadius: "50%",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: "1.6rem",
            fontWeight: 700,
            color: "var(--text-primary)",
            lineHeight: 1,
          }}
        >
          {count}
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.62rem",
            color: "var(--text-muted)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          solved
        </span>
      </div>
    </div>
  );
}

function DiffRow({ label, solved, total, color, bg, animate }) {
  const pct = total ? Math.min((solved / total) * 100, 100) : 0;
  const count = useCountUp(solved, 1150, animate);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: color,
            }}
          />
          <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)", fontWeight: 500 }}>
            {label}
          </span>
        </div>
        <span
          style={{
            fontSize: "0.85rem",
            fontWeight: 700,
            color,
            fontFamily: "var(--font-mono), monospace",
          }}
        >
          {count}{" "}
          <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: "0.74rem" }}>
            solved
          </span>
        </span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: "var(--radius-full)",
          background: bg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            borderRadius: "var(--radius-full)",
            background: color,
            width: animate ? `${pct}%` : "0%",
            transition: "width 1.2s cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color = "var(--accent)", delay, animate }) {
  const numVal = typeof value === "number" ? value : null;
  const count = useCountUp(numVal ?? 0, 1150, animate && numVal !== null);
  const display = numVal !== null ? count.toLocaleString() : value;

  return (
    <MagicBento style={{ padding: "18px 20px", flex: 1 }}>
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={animate ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div>
          <span
            style={{
              display: "block",
              fontSize: "0.68rem",
              fontFamily: "var(--font-mono), monospace",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
              marginBottom: 6,
            }}
          >
            {label}
          </span>
          <div
            style={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: "1.75rem",
              fontWeight: 700,
              color: "var(--text-primary)",
              lineHeight: 1.05,
            }}
          >
            {display}
          </div>
          {sub && (
            <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: 4 }}>
              {sub}
            </div>
          )}
        </div>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </motion.div>
    </MagicBento>
  );
}

function GithubHeatmap({ contributions, palette }) {
  const weeks = useMemo(() => {
    if (!contributions.length) return [];
    const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
    const cols = [];
    let week = [];
    sorted.forEach((day) => {
      const dow = new Date(day.date).getUTCDay();
      if (dow === 0 && week.length) {
        cols.push(week);
        week = [];
      }
      week.push(day);
    });
    if (week.length) cols.push(week);
    return cols.slice(-53);
  }, [contributions]);

  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    weeks.forEach((week, wi) => {
      const firstDay = week[0];
      if (!firstDay) return;
      const month = new Date(firstDay.date).getUTCMonth();
      if (month !== lastMonth) {
        labels.push({
          wi,
          label: new Date(firstDay.date).toLocaleString("en", { month: "short" }),
        });
        lastMonth = month;
      }
    });
    return labels;
  }, [weeks]);

  const CELL = 12;
  const GAP = 3;

  if (!weeks.length) return null;

  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div style={{ position: "relative", height: 16, width: weeks.length * (CELL + GAP), marginBottom: 4 }}>
        {monthLabels.map(({ wi, label }) => (
          <span
            key={`${wi}-${label}`}
            style={{
              position: "absolute",
              left: wi * (CELL + GAP),
              fontSize: "0.68rem",
              color: "var(--text-muted)",
              fontFamily: "var(--font-mono), monospace",
            }}
          >
            {label}
          </span>
        ))}
      </div>

      <div style={{ display: "flex", gap: GAP }}>
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: "flex", flexDirection: "column", gap: GAP }}>
            {Array.from({ length: 7 }).map((_, di) => {
              const day = week.find((d) => new Date(d.date).getUTCDay() === di);
              const level = day?.level ?? 0;
              const count = day?.count ?? 0;
              return (
                <div
                  key={di}
                  title={day ? `${day.date}: ${count} contribution${count !== 1 ? "s" : ""}` : ""}
                  style={{
                    width: CELL,
                    height: CELL,
                    borderRadius: 3,
                    backgroundColor: palette[level] ?? palette[0],
                    transition: "transform 0.12s ease",
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          marginTop: 12,
          justifyContent: "flex-end",
        }}
      >
        <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Less</span>
        {palette.map((c, i) => (
          <div key={i} style={{ width: CELL, height: CELL, borderRadius: 3, backgroundColor: c }} />
        ))}
        <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>More</span>
      </div>
    </div>
  );
}

export default function LeetCodeStats() {
  const [lcData, setLcData] = useState(null);
  const [ghData, setGhData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: "-80px" });

  useEffect(() => {
    Promise.all([
      fetch("/api/leetcode").then((r) => r.json()),
      fetch("/api/github").then((r) => r.json()),
    ])
      .then(([lc, gh]) => {
        setLcData(lc);
        setGhData(gh);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const lc = lcData ?? {
    totalSolved: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    ranking: 0,
    currentStreak: 0,
    totalActiveDays: 0,
    maxStreak: 0,
  };
  const ghContributions = ghData?.contributions ?? [];
  const ghTotal = ghData?.total ?? 0;
  const animate = inView && !loading;
  const ghPalette = theme === "dark" ? GH_COLORS_DARK : GH_COLORS_LIGHT;

  return (
    <section id="leetcode" ref={sectionRef} className="section-padding section-tone-b">
      <div className="container-main">
        <div className="eyebrow">( 03 ) — Competitive Programming</div>
        <SplitText
          as="h2"
          text="Coding"
          accent="Profile"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(2.2rem, 4.8vw, 3.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            marginBottom: 36,
            color: "var(--text-primary)",
          }}
        />

        {/* LeetCode Bento Row */}
        <div className="lc-row" style={{ display: "flex", gap: 18, alignItems: "stretch", marginBottom: 18 }}>
          <MagicBento style={{ padding: 26, flex: "1 1 auto" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                  }}
                >
                  LeetCode Stats
                </span>
                {lc.ranking ? (
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontFamily: "var(--font-mono), monospace",
                      color: "var(--accent)",
                      background: "var(--accent-dim)",
                      border: "1px solid var(--accent-border)",
                      padding: "3px 10px",
                      borderRadius: "var(--radius-full)",
                      fontWeight: 600,
                    }}
                  >
                    #{lc.ranking.toLocaleString()}
                  </span>
                ) : null}
              </div>

              <a
                href={LEETCODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.74rem",
                  color: "var(--text-muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                @Kunal016 <LuArrowUpRight size={13} />
              </a>
            </div>

            <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
              <MultiDonut
                easy={lc.easySolved}
                medium={lc.mediumSolved}
                hard={lc.hardSolved}
                total={lc.totalSolved}
                animate={animate}
              />
              <div style={{ flex: 1, minWidth: 190, display: "flex", flexDirection: "column", gap: 14 }}>
                {DIFF.map((d) => (
                  <DiffRow
                    key={d.key}
                    label={d.label}
                    solved={lc[d.key]}
                    total={lc.totalSolved}
                    color={d.color}
                    bg={d.bg}
                    animate={animate}
                  />
                ))}
              </div>
            </div>
          </MagicBento>

          <div
            className="lc-stat-col"
            style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 220 }}
          >
            <StatCard
              icon={<LuFlame size={18} />}
              label="Current Streak"
              value={lc.currentStreak}
              sub="consecutive days"
              color="var(--accent)"
              delay={0}
              animate={animate}
            />
            <StatCard
              icon={<LuCalendar size={18} />}
              label="Active Days"
              value={lc.totalActiveDays}
              sub="total active"
              color="var(--success)"
              delay={0.07}
              animate={animate}
            />
            <StatCard
              icon={<LuTrophy size={18} />}
              label="Max Streak"
              value={lc.maxStreak}
              sub="consecutive days"
              color="var(--warning)"
              delay={0.14}
              animate={animate}
            />
          </div>
        </div>

        {/* GitHub Heatmap Bento */}
        <MagicBento style={{ padding: 26 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 18,
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-serif), Georgia, serif",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                GitHub Activities
              </h3>
              <span
                style={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "0.72rem",
                  color: "var(--text-muted)",
                }}
              >
                @kunalgupta016
                {ghTotal > 0 ? ` · ${ghTotal.toLocaleString()} contributions in the last year` : ""}
              </span>
            </div>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.74rem",
                color: "var(--text-muted)",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              Profile <LuArrowUpRight size={13} />
            </a>
          </div>

          {loading || !ghContributions.length ? (
            <div
              style={{
                height: 112,
                borderRadius: "var(--radius-md)",
                background:
                  "linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)",
                backgroundSize: "200% 100%",
                animation: "shimmer 1.5s infinite",
              }}
            />
          ) : (
            <GithubHeatmap contributions={ghContributions} palette={ghPalette} />
          )}
        </MagicBento>
      </div>

      <style jsx global>{`
        @media (max-width: 820px) {
          .lc-row {
            flex-direction: column !important;
          }
          .lc-stat-col {
            flex-direction: row !important;
            flex-wrap: wrap !important;
            min-width: unset !important;
          }
        }
      `}</style>
    </section>
  );
}
