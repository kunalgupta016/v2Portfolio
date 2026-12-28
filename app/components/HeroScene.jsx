"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useInView } from "../../lib/useInView";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import { useTheme } from "./ThemeProvider";

/**
 * Interactive 3D Hero Stage:
 * - Renders the studio-lit 3D stylized developer character (/images/kunal-3d-character.jpg)
 *   with cursor-tracking 3D perspective & click-to-bounce spring physics.
 * - Layers a live Three.js WebGL Quantum Bloch-Sphere orbit ring + floating qubits
 *   around the character, paused automatically when scrolled off-screen.
 * - Automatically falls back to an editorial monogram if the character asset is missing.
 */
export default function HeroScene() {
  const mountRef = useRef(null);
  const [containerRef, inView] = useInView({ threshold: 0, rootMargin: "80px" });
  const prefersReducedMotion = usePrefersReducedMotion();
  const { theme } = useTheme();
  const [imgFailed, setImgFailed] = useState(false);
  const [waving, setWaving] = useState(false);

  const ringMatRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 18 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 18 });

  const rotateY = useTransform(smoothX, [-1, 1], [-9, 9]);
  const rotateX = useTransform(smoothY, [-1, 1], [7, -7]);

  useEffect(() => {
    if (ringMatRef.current) {
      ringMatRef.current.color.setHex(theme === "dark" ? 0xea580c : 0xc2410c);
    }
  }, [theme]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff7ed, 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.0);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.35, -0.15, 0.28);
    scene.add(orbitGroup);

    const ringMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === "dark" ? 0xea580c : 0xc2410c,
      roughness: 0.3,
      metalness: 0.35,
      transparent: true,
      opacity: 0.8,
    });
    ringMatRef.current = ringMat;

    const mainRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.016, 12, 80),
      ringMat
    );
    mainRing.rotation.x = Math.PI / 2;
    orbitGroup.add(mainRing);

    const secondaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.01, 10, 64),
      new THREE.MeshStandardMaterial({
        color: 0x78716c,
        transparent: true,
        opacity: 0.42,
        roughness: 0.4,
      })
    );
    secondaryRing.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    orbitGroup.add(secondaryRing);

    const qubitMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xc2410c,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });

    const qubitA = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), qubitMat);
    qubitA.position.set(1.62, 0, 0);
    orbitGroup.add(qubitA);

    const qubitB = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), qubitMat);
    qubitB.position.set(-1.38, 0.72, -0.2);
    scene.add(qubitB);

    const qubitC = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), ringMat);
    qubitC.position.set(1.32, -0.78, -0.2);
    scene.add(qubitC);

    const onPointerMove = (e) => {
      const rect = mount.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      pointerX.set(THREE.MathUtils.clamp(nx, -1, 1));
      pointerY.set(THREE.MathUtils.clamp(ny, -1, 1));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const applySize = () => {
      const w = mount.clientWidth || 400;
      const h = mount.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    applySize();
    window.addEventListener("resize", applySize);

    let frameId;
    let paused = false;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (paused) return;

      elapsed += dt;
      orbitGroup.rotation.y += dt * 0.48;
      secondaryRing.rotation.z -= dt * 0.34;
      qubitB.rotation.y += dt * 1.1;
      qubitB.position.y = 0.72 + Math.sin(elapsed * 2) * 0.08;
      qubitC.rotation.x += dt * 0.85;
      qubitC.rotation.y += dt * 0.7;
      qubitC.position.y = -0.78 + Math.cos(elapsed * 1.8) * 0.08;

      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(animate);

    mount._setPaused = (v) => {
      paused = v;
    };

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", applySize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion, pointerX, pointerY]);

  useEffect(() => {
    if (mountRef.current?._setPaused) {
      mountRef.current._setPaused(!inView);
    }
  }, [inView]);

  const handleInteract = () => {
    setWaving(true);
    setTimeout(() => setWaving(false), 1400);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleInteract}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleInteract();
        }
      }}
      aria-label="Interactive 3D developer character stage"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 420,
        height: "clamp(320px, 40vw, 430px)",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {/* Subtle Paper Backdrop Ring */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "78%",
          aspectRatio: "1 / 1",
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--accent-dim) 0%, transparent 72%)",
          border: "1px dashed var(--border)",
          pointerEvents: "none",
        }}
      />

      {/* Stylized 3D Character Portrait with Cursor 3D Tilt */}
      <motion.div
        style={{
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
          width: "74%",
          aspectRatio: "1 / 1",
          borderRadius: "50%",
          overflow: "hidden",
          border: "1px solid var(--border)",
          background: "#FAF9F6",
          boxShadow: "var(--card-shadow-hover)",
          position: "relative",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        animate={waving ? { scale: [1, 1.05, 0.98, 1], rotateZ: [0, -3, 3, 0] } : { scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/images/kunal-3d-character.jpg"
            alt="Kunal Gupta 3D stylized developer character"
            onError={() => setImgFailed(true)}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-serif), Georgia, serif",
                fontStyle: "italic",
                fontSize: "4.5rem",
                fontWeight: 700,
                color: "#C2410C",
                lineHeight: 1,
              }}
            >
              KG
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.66rem",
                color: "#57534E",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              3D Avatar
            </span>
          </div>
        )}
      </motion.div>

      {/* Three.js Quantum Orbit Rings & Qubits Overlay */}
      {!prefersReducedMotion && (
        <div
          ref={mountRef}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 2,
          }}
        />
      )}

      {/* Interactive Badge Pill */}
      <div
        style={{
          position: "absolute",
          bottom: 4,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "5px 12px",
          borderRadius: "var(--radius-full)",
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          fontFamily: "var(--font-mono), monospace",
          fontSize: "0.66rem",
          color: "var(--text-muted)",
          whiteSpace: "nowrap",
          zIndex: 3,
          boxShadow: "var(--card-shadow)",
        }}
      >
        {waving ? "👋 Hey! Thanks for visiting!" : "Move cursor · Click to interact"}
      </div>
    </div>
  );
}
