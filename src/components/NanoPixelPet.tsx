"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useWorldTransition } from "@/components/WorldTransition";

const SECTION_LINES: Record<string, string> = {
  experience:
    "Work Experience: where Tisee built backend services, automation workflows, and web apps.",
  capabilities:
    "Core Stack: the languages, frameworks, and tools Tisee works with day to day.",
  projects:
    "Featured Projects: selected software and AI builds you can inspect in detail.",
  contact:
    "Reach Out: want to collaborate or hire Tisee? Email and social links are right here.",
};

const TOP_RETURN_LINE =
  "Back at the top. You can read the intro or open Tisee's resume from here.";

const IDLE_LINES = [
  "Want a quick break? Click me to jump into the arcade and play WOBBLE HOP!",
  "I guard the only doorway to Tisee's game room. Click me whenever you want to play.",
  "Still browsing? Take your time, I will sit right here.",
];

function DismissIcon() {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" />
    </svg>
  );
}

export default function NanoPixelPet() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { enterArcade } = useWorldTransition();
  const prefetchedRef = useRef(false);

  const prefetchArcade = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    router.prefetch("/play");
  }, [router]);

  const isPlayPage = pathname === "/play";

  const [line, setLine] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastSectionRef = useRef<string | null>(null);
  const visitedSectionRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const idleIdxRef = useRef(0);
  const introRunningRef = useRef(false);

  const speak = useCallback((text: string, durationMs = 7200) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    setLine(text);

    hideTimerRef.current = window.setTimeout(() => {
      setLine(null);
      hideTimerRef.current = null;
    }, durationMs);
  }, []);

  const dismissLine = useCallback(() => {
    introRunningRef.current = false;
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setLine(null);
  }, []);

  // Greeting sequence on load (reliable across mobile and desktop)
  useEffect(() => {
    if (isPlayPage) return;

    lastSectionRef.current = null;
    visitedSectionRef.current = false;
    introRunningRef.current = true;

    if (pathname === "/projects") {
      const t = window.setTimeout(() => {
        if (!introRunningRef.current) return;
        introRunningRef.current = false;
        speak(
          "This is the full project archive. Filter by category, or click me anytime to open the arcade.",
          7200,
        );
      }, 500);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => {
      if (introRunningRef.current) {
        speak(
          "Hi! I'm Bit, Tisee's site guide. Scroll around and I'll walk you through each section.",
          5600,
        );
      }
    }, 500);

    const t2 = window.setTimeout(() => {
      if (introRunningRef.current) {
        speak(
          "Click me anytime to step into the arcade and play Tisee's browser games.",
          6800,
        );
        introRunningRef.current = false;
      }
    }, 6300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, isPlayPage, speak]);

  // Passive scroll section tracker (works identically on 360px mobile & desktop)
  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = Object.keys(SECTION_LINES);
    let rafId: number | null = null;

    const detectSection = () => {
      rafId = null;

      if (window.scrollY < 140) {
        if (visitedSectionRef.current && lastSectionRef.current !== "top") {
          lastSectionRef.current = "top";
          introRunningRef.current = false;
          speak(TOP_RETURN_LINE, 6000);
        }
        return;
      }

      const pivotY = window.innerHeight * 0.45;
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
      visitedSectionRef.current = true;
      lastSectionRef.current = activeId;
      introRunningRef.current = false;

      const nextText = SECTION_LINES[activeId];
      if (nextText) {
        speak(nextText, 7500);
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

  // Occasional NPC idle line after 20s of inactivity
  useEffect(() => {
    if (isPlayPage) return;

    const resetIdle = () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);

      idleTimerRef.current = window.setTimeout(() => {
        introRunningRef.current = false;
        const nextLine = IDLE_LINES[idleIdxRef.current % IDLE_LINES.length];
        idleIdxRef.current += 1;
        speak(nextLine, 6200);
        resetIdle();
      }, 20000);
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

  // Standalone arcade hides Bit; Bit lives on the portfolio as the only doorway to /play
  if (isPlayPage) return null;

  const displayText = hovered ? "Click me to enter the arcade!" : line;

  return (
    <div
      className="pointer-events-none fixed bottom-3.5 left-3.5 z-40 flex flex-col items-start sm:bottom-5 sm:left-5"
      aria-label="Bit site guide"
    >
      <AnimatePresence mode="wait">
        {displayText && (
          <motion.div
            key={displayText}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative mb-2.5 max-w-[min(280px,calc(100vw-2rem))] rounded-2xl rounded-bl-sm border border-zinc-200/95 bg-white/95 py-2.5 pl-3.5 pr-8 text-[13px] font-normal leading-[1.45] text-zinc-800 shadow-[0_12px_32px_rgba(9,9,11,0.12)] backdrop-blur-md sm:max-w-[300px] sm:text-[13.5px]"
          >
            <p className="m-0">{displayText}</p>

            {!hovered && (
              <button
                type="button"
                onClick={dismissLine}
                aria-label="Dismiss guide message"
                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-500/15 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                <DismissIcon />
              </button>
            )}

            {/* Speech bubble tail pointing down toward Bit */}
            <span
              aria-hidden="true"
              className="absolute -bottom-[6px] left-6 h-3 w-3 rotate-45 border-b border-r border-zinc-200/95 bg-white"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          const rect = buttonRef.current?.getBoundingClientRect();
          enterArcade(
            rect
              ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
              : undefined,
          );
        }}
        onMouseEnter={() => {
          setHovered(true);
          prefetchArcade();
        }}
        onFocus={prefetchArcade}
        onMouseLeave={() => setHovered(false)}
        aria-label="Click Bit to open the arcade"
        title="Click to play games"
        className="pointer-events-auto group relative flex h-[68px] w-[68px] shrink-0 cursor-pointer flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 sm:h-[78px] sm:w-[78px]"
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
          }
          className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
        >
          <Image
            src="/images/bit/bit-cat.webp"
            alt="Bit, Tisee's pixel cat guide"
            width={80}
            height={80}
            priority
            className="h-16 w-16 select-none object-contain drop-shadow-[0_6px_12px_rgba(9,9,11,0.16)] sm:h-[74px] sm:w-[74px]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-10 rounded-full bg-zinc-950/15 blur-[2px]"
        />
      </button>
    </div>
  );
}
