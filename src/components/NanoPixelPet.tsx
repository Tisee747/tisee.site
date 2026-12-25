"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BitCompanionSprite, type BitMood } from "@/components/PixelSprites";

const SECTION_WHISPERS: Record<string, string> = {
  experience: "work timeline",
  capabilities: "tools & stack",
  projects: "selected builds",
  contact: "say hi to tisee",
};

const IDLE_WHISPERS = [
  "wanna play a game?",
  "tap me for arcade",
  "zzz",
];

const INTRO_KEY = "tisee_bit_intro_v2";

export default function NanoPixelPet() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const isPlayPage = pathname === "/play";

  const [mood, setMood] = useState<BitMood>("idle");
  const [whisper, setWhisper] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const petRef = useRef<HTMLButtonElement>(null);
  const lastSectionRef = useRef<string | null>(null);
  const whisperTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const idleIdxRef = useRef(0);
  const introActiveRef = useRef(false);

  const showWhisper = useCallback((text: string, durationMs = 3200, nextMood?: BitMood) => {
    if (whisperTimerRef.current !== null) {
      window.clearTimeout(whisperTimerRef.current);
    }
    setWhisper(text);
    if (nextMood) setMood(nextMood);

    whisperTimerRef.current = window.setTimeout(() => {
      setWhisper(null);
      setMood((curr) => (curr === "sleepy" ? "sleepy" : "idle"));
    }, durationMs);
  }, []);

  // Gentle cursor eye-tracking (ambient Codex/Oneko life without moving the sprite)
  useEffect(() => {
    if (shouldReduceMotion) return;

    const handlePointerMove = (event: PointerEvent) => {
      const el = petRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const nx = Math.abs(dx) < 36 ? 0 : dx > 0 ? 1 : -1;
      const ny = Math.abs(dy) < 36 ? 0 : dy > 0 ? 1 : -1;

      setEyeOffset((prev) => (prev.x === nx && prev.y === ny ? prev : { x: nx, y: ny }));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [shouldReduceMotion]);

  // Occasional natural blink
  useEffect(() => {
    if (shouldReduceMotion) return;

    const interval = window.setInterval(() => {
      setMood((curr) => {
        if (curr !== "idle") return curr;
        window.setTimeout(() => {
          setMood((inner) => (inner === "blink" ? "idle" : inner));
        }, 160);
        return "blink";
      });
    }, 4200);

    return () => window.clearInterval(interval);
  }, [shouldReduceMotion]);

  // Brief, unobtrusive first-visit intro (2 short whispers max, then quiet)
  useEffect(() => {
    lastSectionRef.current = null;
    if (whisperTimerRef.current !== null) {
      window.clearTimeout(whisperTimerRef.current);
    }

    if (isPlayPage) {
      const t = window.setTimeout(() => {
        showWhisper("arcade mode · tap to go home", 3200, "happy");
      }, 300);
      return () => window.clearTimeout(t);
    }

    let seenIntro = false;
    try {
      seenIntro = window.sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seenIntro = false;
    }

    if (seenIntro || pathname !== "/") {
      const t = window.setTimeout(() => setWhisper(null), 0);
      return () => window.clearTimeout(t);
    }

    introActiveRef.current = true;
    const t1 = window.setTimeout(() => {
      showWhisper("hi, i'm bit", 2400, "wave");
    }, 650);

    const t2 = window.setTimeout(() => {
      if (introActiveRef.current) {
        showWhisper("tap me to play games", 3400, "happy");
        introActiveRef.current = false;
        try {
          window.sessionStorage.setItem(INTRO_KEY, "1");
        } catch {
          // ignore
        }
      }
    }, 3300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, isPlayPage, showWhisper]);

  // Quiet scroll-aware micro-nudges on Homepage
  useEffect(() => {
    if (pathname !== "/") return;

    const ids = Object.keys(SECTION_WHISPERS);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visible.length) return;
        const id = visible[0].target.id;

        if (lastSectionRef.current === id) return;
        lastSectionRef.current = id;
        introActiveRef.current = false;

        try {
          window.sessionStorage.setItem(INTRO_KEY, "1");
        } catch {
          // ignore
        }

        const line = SECTION_WHISPERS[id];
        if (line) {
          showWhisper(line, 2800, "idle");
        }
      },
      {
        rootMargin: "-30% 0px -38% 0px",
        threshold: [0.25, 0.55],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, showWhisper]);

  // Subtle idle nudge only after 26 seconds of stillness (never spammy)
  useEffect(() => {
    if (isPlayPage) return;

    const resetIdle = () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      setMood((curr) => (curr === "sleepy" ? "idle" : curr));

      idleTimerRef.current = window.setTimeout(() => {
        const nextLine = IDLE_WHISPERS[idleIdxRef.current % IDLE_WHISPERS.length];
        idleIdxRef.current += 1;
        showWhisper(nextLine, 3400, nextLine === "zzz" ? "sleepy" : "idle");
        resetIdle();
      }, 26000);
    };

    resetIdle();
    window.addEventListener("scroll", resetIdle, { passive: true });
    window.addEventListener("pointerdown", resetIdle, { passive: true });
    window.addEventListener("keydown", resetIdle, { passive: true });

    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("scroll", resetIdle);
      window.removeEventListener("pointerdown", resetIdle);
      window.removeEventListener("keydown", resetIdle);
    };
  }, [isPlayPage, showWhisper]);

  useEffect(() => {
    return () => {
      if (whisperTimerRef.current !== null) window.clearTimeout(whisperTimerRef.current);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    introActiveRef.current = false;
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // ignore
    }
    router.push(isPlayPage ? "/" : "/play");
  };

  const activeText = hovered
    ? isPlayPage
      ? "back to portfolio"
      : "open arcade"
    : whisper;

  const displayMood: BitMood = shouldReduceMotion
    ? "idle"
    : hovered
      ? "happy"
      : mood;

  return (
    <div
      className={
        isPlayPage
          ? "pointer-events-none fixed bottom-5 left-5 z-40 hidden items-center gap-2.5 sm:flex"
          : "pointer-events-none fixed bottom-4 left-4 z-40 flex items-center gap-2.5 sm:bottom-6 sm:left-6"
      }
      aria-label="Bit companion"
    >
      {/* Free-floating Bit sprite — ZERO box, ZERO border frame, rock-solid hitbox */}
      <button
        ref={petRef}
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={isPlayPage ? "Click Bit to return to portfolio" : "Click Bit to open Tisee Arcade"}
        title={isPlayPage ? "Back to portfolio" : "Open Tisee Arcade"}
        className="pointer-events-auto group relative flex h-14 w-14 cursor-pointer flex-col items-center justify-center bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4 sm:h-16 sm:w-16"
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -4, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="transition-transform duration-200 group-hover:scale-110 group-active:scale-95"
        >
          <BitCompanionSprite
            mood={displayMood}
            size={52}
            eyeOffsetX={eyeOffset.x}
            eyeOffsetY={eyeOffset.y}
            darkSurface={isPlayPage}
            className="h-12 w-12 drop-shadow-[0_6px_12px_rgba(9,9,11,0.16)] sm:h-[54px] sm:w-[54px]"
          />
        </motion.div>

        {/* Subtle elliptical floor shadow beneath floating Bit */}
        <motion.span
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scaleX: [1, 0.78, 1],
                  opacity: [0.22, 0.12, 0.22],
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className={
            isPlayPage
              ? "mt-0.5 h-1.5 w-7 rounded-full bg-amber-400/50 blur-[2px]"
              : "mt-0.5 h-1.5 w-7 rounded-full bg-zinc-950/30 blur-[2px]"
          }
        />
      </button>

      {/* Ultra-minimal whisper pill beside Bit (auto-fades, zero clutter) */}
      <AnimatePresence mode="wait">
        {activeText && (
          <motion.span
            key={activeText}
            initial={shouldReduceMotion ? false : { opacity: 0, x: -6, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, x: -4, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className={
              isPlayPage
                ? "pointer-events-none rounded-full border border-white/15 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium tracking-tight text-zinc-100 shadow-lg backdrop-blur-md"
                : "pointer-events-none rounded-full border border-zinc-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium tracking-tight text-zinc-800 shadow-[0_6px_20px_rgba(24,24,27,0.08)] backdrop-blur-md"
            }
          >
            {activeText}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
