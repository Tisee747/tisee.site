"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ArcadeBackdropProps {
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
}

const PARTICLE_COLORS = [
  "251, 191, 36", // warm cabinet amber
  "253, 224, 71", // soft lantern gold
  "192, 132, 252", // shelf violet
  "56, 189, 248", // vending cyan
];

export default function ArcadeBackdrop({ paused = false }: ArcadeBackdropProps) {
  const shouldReduceMotion = useReducedMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Subtle GPU-accelerated pointer parallax on desktop (zero React re-renders)
  useEffect(() => {
    if (shouldReduceMotion || paused) return;

    const layer = parallaxRef.current;
    if (!layer) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      targetX = -nx * 18;
      targetY = -ny * 10;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      layer.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) scale(1.06)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, paused]);

  // Ambient floating arcade dust motes & cabinet light sparks
  useEffect(() => {
    if (shouldReduceMotion || paused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const particles: Particle[] = [];

    const spawnParticle = (initialY?: number): Particle => {
      // Bias more motes toward left & right arcade wings on wide viewports
      const laneRoll = Math.random();
      let xNorm: number;
      if (laneRoll < 0.42) {
        xNorm = Math.random() * 0.34;
      } else if (laneRoll < 0.84) {
        xNorm = 0.66 + Math.random() * 0.34;
      } else {
        xNorm = 0.34 + Math.random() * 0.32;
      }

      const colorIdx =
        Math.random() < 0.62 ? (Math.random() < 0.6 ? 0 : 1) : Math.random() < 0.55 ? 2 : 3;

      return {
        x: xNorm * width,
        y: initialY !== undefined ? initialY : height + Math.random() * 60,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.16 + Math.random() * 0.36),
        size: 1.1 + Math.random() * 2.1,
        alpha: 0.22 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.02,
        color: PARTICLE_COLORS[colorIdx],
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 22 : 42;
      particles.length = 0;
      for (let i = 0; i < count; i += 1) {
        particles.push(spawnParticle(Math.random() * height));
      }
    };

    const render = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.speed;
        p.x += p.vx + Math.sin(p.phase) * 0.14;
        p.y += p.vy;

        if (p.y < -20 || p.x < -20 || p.x > width + 20) {
          particles[i] = spawnParticle();
          continue;
        }

        const flicker = 0.65 + 0.35 * Math.sin(p.phase * 1.4);
        const alpha = p.alpha * flicker;

        // Soft halo
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.22).toFixed(3)})`;
        ctx.fill();

        // Crisp core spark
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, paused]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090811]"
    >
      {/* Layer 1: Illustrated dark micro-arcade hall with smooth parallax */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.06)" }}
      >
        <Image
          src="/images/arcade/arcade-bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-80"
        />
      </div>

      {/* Layer 2: Breathing warm cabinet light spill along left & right arcade rows */}
      <div
        className="arcade-ambient-glow absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 58% at 10% 58%, rgba(245, 158, 11, 0.22) 0%, transparent 72%), radial-gradient(46% 58% at 90% 58%, rgba(245, 158, 11, 0.22) 0%, transparent 72%), radial-gradient(38% 42% at 22% 38%, rgba(168, 85, 247, 0.14) 0%, transparent 70%), radial-gradient(38% 42% at 78% 38%, rgba(56, 189, 248, 0.14) 0%, transparent 70%)",
        }}
      />

      {/* Layer 3: Balanced depth vignette so side cabinets stay vivid while center card pops */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 74% at 50% 50%, rgba(9, 8, 17, 0.38) 0%, rgba(9, 8, 17, 0.56) 66%, rgba(6, 5, 12, 0.78) 100%)",
        }}
      />

      {/* Layer 4: Ambient drifting dust motes & warm sparks */}
      {!shouldReduceMotion && !paused && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
