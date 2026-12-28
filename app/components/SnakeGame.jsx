"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { LuTrophy, LuGamepad2 } from "react-icons/lu";

const GRID_SIZE = 20;

const getRandomPosition = () => ({
  x: Math.floor(Math.random() * GRID_SIZE),
  y: Math.floor(Math.random() * GRID_SIZE),
});

export default function SnakeGame() {
  const canvasRef = useRef(null);
  const directionRef = useRef({ x: 0, y: -1 });
  const touchStartRef = useRef(null);

  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState(getRandomPosition());
  const [direction, setDirection] = useState({ x: 0, y: -1 });
  const [speed, setSpeed] = useState(190);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [cellSize, setCellSize] = useState(15);
  const [isMobile, setIsMobile] = useState(false);

  const [playerName, setPlayerName] = useState("");
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const computeSize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      const maxCanvasWidth = mobile
        ? Math.min(window.innerWidth - 64, 300)
        : 300;
      setCellSize(Math.floor(maxCanvasWidth / GRID_SIZE));
    };
    computeSize();
    window.addEventListener("resize", computeSize);
    return () => window.removeEventListener("resize", computeSize);
  }, []);

  const canvasWidth = GRID_SIZE * cellSize;
  const canvasHeight = GRID_SIZE * cellSize;

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const changeDirection = useCallback(
    (newDir) => {
      const current = directionRef.current;
      if (snake.length > 1 && newDir.x === -current.x && newDir.y === -current.y) {
        return;
      }
      setDirection(newDir);
      if (!gameStarted) setGameStarted(true);
    },
    [snake.length, gameStarted]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      let newDirection;
      switch (e.key) {
        case "ArrowUp":
          newDirection = { x: 0, y: -1 };
          break;
        case "ArrowDown":
          newDirection = { x: 0, y: 1 };
          break;
        case "ArrowLeft":
          newDirection = { x: -1, y: 0 };
          break;
        case "ArrowRight":
          newDirection = { x: 1, y: 0 };
          break;
        default:
          return;
      }
      e.preventDefault();
      changeDirection(newDirection);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e) => {
      if (!touchStartRef.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

      const newDirection =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? { x: 1, y: 0 }
            : { x: -1, y: 0 }
          : dy > 0
            ? { x: 0, y: 1 }
            : { x: 0, y: -1 };
      changeDirection(newDirection);
      touchStartRef.current = null;
    };

    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvas.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [changeDirection]);

  useEffect(() => {
    if (gameOver || !gameStarted) return;

    const moveSnake = () => {
      const newSnake = [...snake];
      const head = {
        x: newSnake[0].x + direction.x,
        y: newSnake[0].y + direction.y,
      };

      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        return;
      }

      for (let i = 1; i < newSnake.length; i++) {
        if (newSnake[i].x === head.x && newSnake[i].y === head.y) {
          setGameOver(true);
          return;
        }
      }

      newSnake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        setScore((s) => s + 10);
        setFood(getRandomPosition());
        if (speed > 55) setSpeed((s) => s - 5);
      } else {
        newSnake.pop();
      }

      setSnake(newSnake);
    };

    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [snake, direction, food, gameOver, speed, gameStarted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#141210";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = "rgba(245, 245, 244, 0.05)";
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvasHeight);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvasWidth, i * cellSize);
      ctx.stroke();
    }

    // Terracotta food
    ctx.fillStyle = "#EA580C";
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Forest-emerald snake
    snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? "#4ADE80" : "#16A34A";
      const padding = 1;
      ctx.beginPath();
      ctx.roundRect(
        part.x * cellSize + padding,
        part.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2,
        index === 0 ? 4 : 2
      );
      ctx.fill();
    });
  }, [snake, food, cellSize, canvasWidth, canvasHeight]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(getRandomPosition());
    setDirection({ x: 0, y: -1 });
    directionRef.current = { x: 0, y: -1 };
    setSpeed(190);
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
    setSubmitted(false);
    setPlayerName("");
  };

  const LEADERBOARD_KEY = "snake-leaderboard";

  const readLocalLeaderboard = () => {
    try {
      const raw = window.localStorage.getItem(LEADERBOARD_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const fetchLeaderboard = () => {
    setLeaderboard(readLocalLeaderboard());
  };

  const submitScore = () => {
    if (!playerName.trim() || submitting) return;
    setSubmitting(true);
    try {
      const entry = { name: playerName.trim().substring(0, 20), score };
      const updated = [...readLocalLeaderboard(), entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
      window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
      setSubmitted(true);
      setLeaderboard(updated);
    } finally {
      setSubmitting(false);
    }
  };

  const dpadBtnStyle = {
    width: 44,
    height: 44,
    borderRadius: 10,
    border: "1px solid var(--border)",
    backgroundColor: "var(--bg-elevated)",
    color: "var(--text-primary)",
    fontSize: "1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    userSelect: "none",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        touchAction: "none",
      }}
    >
      <div
        style={{
          color: "var(--text-primary)",
          fontFamily: "var(--font-mono), monospace",
          fontSize: "0.92rem",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <LuGamepad2 size={17} style={{ color: "var(--accent)" }} /> Score: {score}
      </div>

      <div style={{ position: "relative" }}>
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          style={{
            border: "1px solid var(--border)",
            borderRadius: 10,
            display: "block",
          }}
        />

        {(gameOver || !gameStarted) && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(20, 18, 16, 0.9)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#F5F5F4",
              borderRadius: 10,
              padding: 16,
              textAlign: "center",
            }}
          >
            {gameOver ? (
              <>
                <h2
                  style={{
                    fontFamily: "var(--font-serif), serif",
                    color: "#EA580C",
                    marginBottom: 4,
                    fontSize: "1.4rem",
                  }}
                >
                  Game Over
                </h2>
                <p style={{ color: "#A8A29E", marginBottom: 10, fontSize: "0.86rem" }}>
                  Final Score: {score}
                </p>
                {!submitted ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 12,
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Your name"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === "Enter") submitScore();
                      }}
                      maxLength={20}
                      style={{
                        padding: "7px 12px",
                        borderRadius: 8,
                        border: "1px solid #44403C",
                        backgroundColor: "#1C1917",
                        color: "#F5F5F4",
                        fontSize: "0.84rem",
                        outline: "none",
                        width: 170,
                        textAlign: "center",
                      }}
                    />
                    <button
                      type="button"
                      onClick={submitScore}
                      disabled={!playerName.trim() || submitting}
                      className="btn-editorial-primary"
                      style={{ padding: "7px 16px", fontSize: "0.8rem" }}
                    >
                      Save Score
                    </button>
                  </div>
                ) : (
                  <p style={{ color: "#4ADE80", fontSize: "0.82rem", marginBottom: 10 }}>
                    Score saved!
                  </p>
                )}
              </>
            ) : (
              <h2
                style={{
                  fontFamily: "var(--font-serif), serif",
                  color: "#F5F5F4",
                  marginBottom: 6,
                  fontSize: "1.4rem",
                }}
              >
                Snake
              </h2>
            )}

            <p style={{ marginBottom: 12, fontSize: "0.75rem", color: "#A8A29E" }}>
              {isMobile ? "Swipe or use controls below" : "Use arrow keys to play"}
            </p>

            <button
              type="button"
              onClick={() => {
                resetGame();
                setGameStarted(true);
              }}
              className="btn-editorial-primary"
              style={{ padding: "8px 20px", fontSize: "0.84rem" }}
            >
              {gameOver ? "Play Again" : "Start Game"}
            </button>
          </div>
        )}
      </div>

      {isMobile && gameStarted && !gameOver && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <button type="button" onClick={() => changeDirection({ x: 0, y: -1 })} style={dpadBtnStyle}>
            ▲
          </button>
          <div style={{ display: "flex", gap: 4 }}>
            <button type="button" onClick={() => changeDirection({ x: -1, y: 0 })} style={dpadBtnStyle}>
              ◀
            </button>
            <button type="button" onClick={() => changeDirection({ x: 0, y: 1 })} style={dpadBtnStyle}>
              ▼
            </button>
            <button type="button" onClick={() => changeDirection({ x: 1, y: 0 })} style={dpadBtnStyle}>
              ▶
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setShowLeaderboard((prev) => {
            if (!prev) fetchLeaderboard();
            return !prev;
          });
        }}
        className="pill-prompt-btn"
      >
        <LuTrophy size={13} /> {showLeaderboard ? "Hide Leaderboard" : "Leaderboard"}
      </button>

      {showLeaderboard && (
        <div
          style={{
            width: "100%",
            maxWidth: canvasWidth,
            backgroundColor: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: "0.72rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--accent)",
              textAlign: "center",
              marginBottom: 8,
            }}
          >
            Top 10 Local Scores
          </div>
          {leaderboard.length === 0 ? (
            <p style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
              No scores yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 180, overflowY: "auto" }}>
              {leaderboard.map((entry, i) => (
                <div
                  key={`${entry.name}-${i}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "5px 8px",
                    borderRadius: 6,
                    background: i === 0 ? "var(--accent-dim)" : "transparent",
                    fontSize: "0.8rem",
                  }}
                >
                  <span style={{ color: "var(--text-primary)" }}>
                    #{i + 1} {entry.name}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono), monospace",
                      fontWeight: 700,
                      color: "var(--accent)",
                    }}
                  >
                    {entry.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
