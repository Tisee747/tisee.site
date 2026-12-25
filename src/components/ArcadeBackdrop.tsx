"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ArcadeBackdropProps {
  paused?: boolean;
  coverImage?: string;
  accentHex?: string;
  glowHex?: string;
}

interface FallingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  kind: "dot" | "pixel" | "diamond";
  color: string;
}

const PARTICLE_PALETTE = [
  "253, 230, 138", // warm marquee cream-gold
  "245, 158, 11", // arcade amber
  "196, 181, 253", // soft indigo-violet
  "125, 211, 252", // crisp cool cyan
];

export default function ArcadeBackdrop({
  paused = false,
  coverImage,
  accentHex = "#F59E0B",
  glowHex = "#A855F7",
}: ArcadeBackdropProps) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudFrameRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-accelerated parallax on the architectural framing layer
  useEffect(() => {
    if (shouldReduceMotion || paused) return;

    const frame = hudFrameRef.current;
    if (!frame) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      targetX = (event.clientX / window.innerWidth - 0.5) * -14;
      targetY = (event.clientY / window.innerHeight - 0.5) * -9;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      frame.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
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

  // Procedural console stage: gliding 3D horizon grid + gently falling interactive pixel sparks
  useEffect(() => {
    if (paused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let gridScroll = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const particles: FallingParticle[] = [];

    const spawnParticle = (initialY?: number): FallingParticle => {
      const roll = Math.random();
      const kind: FallingParticle["kind"] =
        roll < 0.55 ? "dot" : roll < 0.85 ? "pixel" : "diamond";

      const colorIdx =
        Math.random() < 0.64
          ? Math.random() < 0.55
            ? 0
            : 1
          : Math.random() < 0.6
            ? 2
            : 3;

      return {
        x: Math.random() * width,
        y: initialY !== undefined ? initialY : -12 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 0.18,
        vy: 0.24 + Math.random() * 0.48,
        size: kind === "diamond" ? 2.4 + Math.random() * 2.2 : 1.3 + Math.random() * 2.1,
        alpha: 0.24 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        kind,
        color: PARTICLE_PALETTE[colorIdx],
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 34 : 72;
      particles.length = 0;
      for (let i = 0; i < count; i += 1) {
        particles.push(spawnParticle(Math.random() * height));
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const drawPerspectiveGrid = () => {
      const horizonY = height * 0.6;
      const floorH = height - horizonY;
      const cx = width * 0.5;

      ctx.save();

      // Soft horizon light seam
      const seamGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      seamGrad.addColorStop(0, "rgba(245, 158, 11, 0)");
      seamGrad.addColorStop(0.22, "rgba(245, 158, 11, 0.14)");
      seamGrad.addColorStop(0.5, "rgba(253, 230, 138, 0.2)");
      seamGrad.addColorStop(0.78, "rgba(168, 85, 247, 0.14)");
      seamGrad.addColorStop(1, "rgba(168, 85, 247, 0)");

      ctx.strokeStyle = seamGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Vertical perspective spokes radiating across left & right floor wings
      const spokeCount = width < 640 ? 10 : 18;
      const spread = Math.max(width * 1.45, 1400);

      for (let i = -spokeCount; i <= spokeCount; i += 1) {
        const t = i / spokeCount;
        const topX = cx + t * width * 0.52;
        const bottomX = cx + t * spread;

        const edgeFade = Math.max(0, 1 - Math.abs(t) * 0.85);
        const lineGrad = ctx.createLinearGradient(topX, horizonY, bottomX, height);
        lineGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.015 * edgeFade).toFixed(3)})`);
        lineGrad.addColorStop(0.45, `rgba(251, 191, 36, ${(0.11 * edgeFade).toFixed(3)})`);
        lineGrad.addColorStop(1, `rgba(168, 85, 247, ${(0.16 * edgeFade).toFixed(3)})`);

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      // Exponentially spaced horizontal grid lines gliding toward viewer
      const rowCount = 12;
      for (let i = 0; i < rowCount; i += 1) {
        const raw = (i + gridScroll) / rowCount;
        const depth = raw * raw; // quadratic perspective spacing
        const y = horizonY + depth * floorH;
        const alpha = Math.sin(raw * Math.PI) * 0.15;

        ctx.strokeStyle = `rgba(253, 230, 138, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawParticles = () => {
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!shouldReduceMotion) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.16;
          p.y += p.vy;

          // Subtle cursor ripple push on desktop
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < 15000) {
              const force = (1 - Math.sqrt(distSq) / 122) * 0.65;
              p.x += (dx / Math.sqrt(distSq)) * force;
              p.y += (dy / Math.sqrt(distSq)) * force;
            }
          }

          if (p.y > height + 20 || p.x < -24 || p.x > width + 24) {
            particles[i] = spawnParticle();
            continue;
          }
        }

        const twinkle = shouldReduceMotion ? 0.8 : 0.62 + 0.38 * Math.sin(p.phase * 1.35);
        const alpha = p.alpha * twinkle;

        // Soft luminous aura
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.18).toFixed(3)})`;
        ctx.fill();

        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;

        if (p.kind === "pixel") {
          const s = p.size * 1.5;
          ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        } else if (p.kind === "diamond") {
          const r = p.size * 1.35;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r * 0.72, p.y);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r * 0.72, p.y);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      drawPerspectiveGrid();
      drawParticles();
    };

    const loop = () => {
      if (!document.hidden) {
        gridScroll = (gridScroll + 0.0045) % 1;
        renderFrame();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });

    if (shouldReduceMotion) {
      renderFrame();
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [shouldReduceMotion, paused]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07060D]"
    >
      {/* Layer 1: Console-style dynamic blurred ambient glow derived from the real game cover */}
      {coverImage && (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <Image
            src={coverImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="scale-125 object-cover blur-[88px] saturate-150"
          />
        </div>
      )}

      {/* Layer 2: Deep atmospheric color balance & left/right studio spotlight depth */}
      <div
        className="arcade-ambient-glow absolute inset-0"
        style={{
          background: `radial-gradient(52% 62% at 14% 48%, ${accentHex}20 0%, transparent 70%), radial-gradient(52% 62% at 86% 48%, ${glowHex}24 0%, transparent 70%), radial-gradient(64% 50% at 50% 0%, rgba(253, 230, 138, 0.09) 0%, transparent 65%)`,
        }}
      />

      {/* Layer 3: Subtle architectural console rings & wing accents (desktop depth without clutter) */}
      <div
        ref={hudFrameRef}
        className="absolute inset-0 hidden will-change-transform lg:block"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-[0.14]"
          fill="none"
        >
          {/* Centered geometric depth rings framing the card stage */}
          <circle
            cx="720"
            cy="455"
            r="340"
            stroke="url(#arcadeRingLeft)"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle
            cx="720"
            cy="455"
            r="510"
            stroke="url(#arcadeRingRight)"
            strokeWidth="1"
            strokeOpacity="0.65"
          />

          {/* Left wing subtle console rail & corner brackets */}
          <path d="M88 180 V720" stroke="#FDE68A" strokeOpacity="0.3" strokeWidth="1" />
          <path d="M76 180 H100 M76 720 H100" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M126 300 L152 300 L152 326" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M126 600 L152 600 L152 574" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1.2" />

          {/* Right wing mirrored console rail & corner brackets */}
          <path d="M1352 180 V720" stroke="#C4B5FD" strokeOpacity="0.3" strokeWidth="1" />
          <path d="M1340 180 H1364 M1340 720 H1364" stroke="#C4B5FD" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M1314 300 L1288 300 L1288 326" stroke="#C4B5FD" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M1314 600 L1288 600 L1288 574" stroke="#C4B5FD" strokeOpacity="0.35" strokeWidth="1.2" />

          <defs>
            <linearGradient id="arcadeRingLeft" x1="380" y1="115" x2="1060" y2="795" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" stopOpacity="0.6" />
              <stop offset="0.5" stopColor="#F59E0B" stopOpacity="0.1" />
              <stop offset="1" stopColor="#C4B5FD" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="arcadeRingRight" x1="210" y1="455" x2="1230" y2="455" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="1" stopColor="#A855F7" stopOpacity="0.45" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Layer 4: Live Canvas2D 3D gliding horizon floor grid + falling interactive sparks */}
      {!paused && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}

      {/* Layer 5: Dark radial focus vignette keeping center card razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 76% at 50% 48%, rgba(7, 6, 13, 0.14) 0%, rgba(7, 6, 13, 0.56) 68%, rgba(5, 4, 10, 0.88) 100%)",
        }}
      />
    </div>
  );
}
