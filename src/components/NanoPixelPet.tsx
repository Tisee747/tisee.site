"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BitCatSprite, type BitMood } from "@/components/PixelSprites";

const SECTION_LINES: Record<string, string> = {
  experience: "Tisee's work experience.",
  capabilities: "Tools Tisee builds with.",
  projects: "Selected software projects.",
  contact: "Say hello to Tisee.",
};

const IDLE_LINES = [
  "Want to play a game?",
  "Tap me to open the arcade.",
  "Still browsing?",
];

export default function NanoPixelPet() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const isPlayPage = pathname === "/play";

  const [mood, setMood] = useState<BitMood>("idle");
  const [tailUp, setTailUp] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const petRef = useRef<HTMLButtonElement>(null);
  const lastSectionRef = useRef<string | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const idleIdxRef = useRef(0);
  const introRunningRef = useRef(false);

  const speak = useCallback((text: string, durationMs = 4200, nextMood?: BitMood) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    setLine(text);
    if (nextMood) setMood(nextMood);

    hideTimerRef.current = window.setTimeout(() => {
      setLine(null);
      setMood((curr) => (curr === "sleepy" ? "sleepy" : "idle"));
    }, durationMs);
  }, []);

  // Gentle cursor eye-tracking on desktop pointers
  useEffect(() => {
    if (shouldReduceMotion || isPlayPage) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const el = petRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const nx = Math.abs(dx) < 36 ? 0 : dx > 0 ? 1 : -1;
      const ny = dy > 24 ? 1 : 0;

      setEyeOffset((prev) => (prev.x === nx && prev.y === ny ? prev : { x: nx, y: ny }));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [shouldReduceMotion, isPlayPage]);

  // Natural blink + subtle tail wag
  useEffect(() => {
    if (shouldReduceMotion || isPlayPage) return;

    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 1;
      setTailUp((prev) => !prev);

      if (tick % 5 === 0) {
        setMood((curr) => {
          if (curr !== "idle") return curr;
          window.setTimeout(() => {
            setMood((inner) => (inner === "blink" ? "idle" : inner));
          }, 170);
          return "blink";
        });
      }
    }, 900);

    return () => window.clearInterval(interval);
  }, [shouldReduceMotion, isPlayPage]);

  // Reliable greeting on both mobile and desktop (never skipped silently)
  useEffect(() => {
    if (isPlayPage) return;

    lastSectionRef.current = null;
    introRunningRef.current = true;

    if (pathname === "/projects") {
      const t = window.setTimeout(() => {
        introRunningRef.current = false;
        speak("Full project archive. Tap me to play games.", 4500, "happy");
      }, 600);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => {
      if (introRunningRef.current) {
        speak("Hi, I'm Bit.", 3600, "happy");
      }
    }, 650);

    const t2 = window.setTimeout(() => {
      if (introRunningRef.current) {
        speak("Tap me to play Tisee's games.", 4800, "happy");
        introRunningRef.current = false;
      }
    }, 4400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, isPlayPage, speak]);

  // Rock-solid scroll section detection (works identically on 360px mobile & desktop)
  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = Object.keys(SECTION_LINES);
    let rafId: number | null = null;

    const detectSection = () => {
      rafId = null;
      if (window.scrollY < 140) {
        lastSectionRef.current = null;
        return;
      }

      const pivotY = window.innerHeight * 0.48;
      let activeId: string | null = null;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= pivotY && rect.bottom >= pivotY) {
          activeId = id;
          break;
        }
      }

      if (!activeId || activeId === lastSectionRef.current) return;
      lastSectionRef.current = activeId;
      introRunningRef.current = false;

      const nextText = SECTION_LINES[activeId];
      if (nextText) {
        speak(nextText, 3800, "idle");
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(detectSection);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, speak]);

  // Occasional gentle idle line after 18s of stillness
  useEffect(() => {
    if (isPlayPage) return;

    const resetIdle = () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      setMood((curr) => (curr === "sleepy" ? "idle" : curr));

      idleTimerRef.current = window.setTimeout(() => {
        introRunningRef.current = false;
        const nextLine = IDLE_LINES[idleIdxRef.current % IDLE_LINES.length];
        idleIdxRef.current += 1;
        speak(nextLine, 4200, idleIdxRef.current % 3 === 0 ? "sleepy" : "idle");
        resetIdle();
      }, 18000);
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
  }, [isPlayPage, speak]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  // Arcade is standalone; Bit lives on the portfolio as the secret gateway to /play
  if (isPlayPage) return null;

  const displayText = hovered ? "Open arcade" : line;
  const displayMood: BitMood = shouldReduceMotion ? "idle" : hovered ? "happy" : mood;

  return (
    <div
      className="pointer-events-none fixed bottom-3.5 left-3.5 z-40 flex max-w-[calc(100vw-4.5rem)] items-end gap-2 sm:bottom-5 sm:left-5 sm:max-w-xs"
      aria-label="Bit companion"
    >
      <button
        ref={petRef}
        type="button"
        onClick={() => router.push("/play")}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Click Bit to open Tisee Arcade"
        title="Play games"
        className="pointer-events-auto group relative flex h-14 w-14 shrink-0 cursor-pointer flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 sm:h-16 sm:w-16"
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, -2.5, 0] }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
          }
          className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
        >
          <BitCatSprite
            mood={displayMood}
            size={60}
            eyeOffsetX={eyeOffset.x}
            eyeOffsetY={eyeOffset.y}
            tailUp={tailUp}
            className="h-[52px] w-[52px] drop-shadow-[0_4px_8px_rgba(9,9,11,0.14)] sm:h-[60px] sm:w-[60px]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-8 rounded-full bg-zinc-950/15 blur-[2px]"
        />
      </button>

      <AnimatePresence mode="wait">
        {displayText && (
          <motion.div
            key={displayText}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="pointer-events-none mb-2 rounded-2xl rounded-bl-sm border border-zinc-200/90 bg-white/95 px-3 py-1.5 text-xs font-medium leading-snug text-zinc-800 shadow-[0_8px_24px_rgba(24,24,27,0.1)] backdrop-blur-md"
          >
            {displayText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
