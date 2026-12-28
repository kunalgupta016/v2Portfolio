"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInView } from "../../lib/useInView";
import { usePrefersReducedMotion } from "../../lib/hooks/usePrefersReducedMotion";
import { useTheme } from "./ThemeProvider";

const MOBILE_BREAKPOINT = 768;

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function sampleTextPoints(text, { width = 1000, height = 260, stride = 4 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.floor(height * 0.72)}px Georgia, serif`;
  ctx.fillText(text, width / 2, height / 2 + height * 0.03);

  const { data } = ctx.getImageData(0, 0, width, height);
  const points = [];
  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 120) {
        points.push({
          x: (x - width / 2) / width,
          y: -(y - height / 2) / height,
        });
      }
    }
  }
  return points;
}

function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}

/**
 * Three.js particle field that assembles into "KUNAL" on load and disperses
 * as the user scrolls past the hero. Paused off-screen via IntersectionObserver.
 */
export default function HeroScene() {
  const mountRef = useRef(null);
  const [sectionRef, inView] = useInView({ threshold: 0, rootMargin: "0px" });
  const prefersReducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const { theme } = useTheme();
  const materialRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const skipWebGL = prefersReducedMotion || isMobile;

  useEffect(() => {
    if (!materialRef.current) return;
    const isDark = theme === "dark";
    materialRef.current.color.setHex(isDark ? 0xea580c : 0xc2410c);
    materialRef.current.opacity = isDark ? 0.42 : 0.26;
    materialRef.current.blending = isDark
      ? THREE.AdditiveBlending
      : THREE.NormalBlending;
    materialRef.current.needsUpdate = true;
  }, [theme]);

  useEffect(() => {
    if (skipWebGL) return;
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    mount.appendChild(renderer.domElement);

    const rawPoints = sampleTextPoints("KUNAL", {
      width: 1000,
      height: 260,
      stride: 4,
    });
    const maxPoints = 1600;
    const step = Math.max(1, Math.floor(rawPoints.length / maxPoints));
    const sampled = rawPoints.filter((_, i) => i % step === 0);
    const count = sampled.length;

    const formed = new Float32Array(count * 3);
    const scattered = new Float32Array(count * 3);
    const current = new Float32Array(count * 3);

    sampled.forEach((_, i) => {
      scattered[i * 3] = (Math.random() - 0.5) * 9;
      scattered[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      scattered[i * 3 + 2] = (Math.random() - 0.5) * 6;
      current[i * 3] = scattered[i * 3];
      current[i * 3 + 1] = scattered[i * 3 + 1];
      current[i * 3 + 2] = scattered[i * 3 + 2];
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(current, 3));

    const isDark = themeRef.current === "dark";
    const material = new THREE.PointsMaterial({
      color: isDark ? 0xea580c : 0xc2410c,
      size: 0.03,
      transparent: true,
      opacity: isDark ? 0.42 : 0.26,
      sizeAttenuation: true,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
    });
    materialRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const posAttr = geometry.attributes.position;
    const drivers = { entranceAmount: 0, scrollAmount: 0 };

    function applyScatter() {
      const scatterAmount = Math.max(
        1 - drivers.entranceAmount,
        drivers.scrollAmount
      );
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        posAttr.array[i3] =
          formed[i3] + (scattered[i3] - formed[i3]) * scatterAmount;
        posAttr.array[i3 + 1] =
          formed[i3 + 1] + (scattered[i3 + 1] - formed[i3 + 1]) * scatterAmount;
        posAttr.array[i3 + 2] =
          formed[i3 + 2] + (scattered[i3 + 2] - formed[i3 + 2]) * scatterAmount;
      }
      posAttr.needsUpdate = true;
    }

    function fitTextToViewport(width, height) {
      const aspect = width / Math.max(height, 1);
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const visibleHeight = 2 * camera.position.z * Math.tan(vFovRad / 2);
      const visibleWidth = visibleHeight * aspect;
      const scaleX = visibleWidth * 0.84;
      const scaleY = scaleX * (260 / 1000);

      sampled.forEach((p, i) => {
        formed[i * 3] = p.x * scaleX;
        formed[i * 3 + 1] = p.y * scaleY + 0.48;
        formed[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      });
      applyScatter();
    }

    const entrance = gsap.to(drivers, {
      entranceAmount: 1,
      duration: 1.8,
      delay: 0.4,
      ease: "power3.out",
      onUpdate: applyScatter,
    });

    const heroSectionEl = mount.closest("section");
    const scrollTrigger = heroSectionEl
      ? ScrollTrigger.create({
          trigger: heroSectionEl,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            drivers.scrollAmount = self.progress;
            applyScatter();
          },
        })
      : null;

    let frameId;
    let paused = false;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (paused) return;
      renderer.render(scene, camera);
    };
    animate();

    const applySize = () => {
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      fitTextToViewport(w, h);
    };
    applySize();
    window.addEventListener("resize", applySize);

    mount._setPaused = (value) => {
      paused = value;
    };

    return () => {
      window.removeEventListener("resize", applySize);
      cancelAnimationFrame(frameId);
      entrance.kill();
      scrollTrigger?.kill();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [skipWebGL]);

  useEffect(() => {
    if (mountRef.current?._setPaused) {
      mountRef.current._setPaused(!inView);
    }
  }, [inView]);

  if (skipWebGL) {
    return (
      <div
        ref={sectionRef}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, var(--accent-dim) 0%, transparent 68%)",
          pointerEvents: "none",
        }}
      />
    );
  }

  return (
    <div
      ref={sectionRef}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}
    >
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
