"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useWorldTransition } from "@/components/WorldTransition";

type BitPose = "sit" | "blink" | "groom";

interface BitMessage {
  text: string;
  ctaLabel?: string;
}

const POSE_SPRITES: Record<BitPose, string> = {
  sit: "/images/bit/bit-cat.webp",
  blink: "/images/bit/bit-cat-blink.webp",
  groom: "/images/bit/bit-cat-lick.webp",
};

const SECTION_LINES: Record<string, BitMessage> = {
  experience: {
    text: "Work Experience: where Tisee built backend services, automation workflows, and web apps.",
  },
  capabilities: {
    text: "Core Stack: the languages, frameworks, and tools Tisee works with day to day.",
  },
  projects: {
    text: "Featured Projects: selected software and AI builds. Tisee also builds playable web games.",
    ctaLabel: "Try the Arcade",
  },
  contact: {
    text: "Reach Out: want to collaborate or hire Tisee? Email and social links are right here.",
    ctaLabel: "Take a quick game break",
  },
};

const TOP_RETURN_MESSAGE: BitMessage = {
  text: "Back at the top. Read the intro, open the resume, or hop into the hidden Arcade.",
  ctaLabel: "Play something fun",
};

const IDLE_MESSAGES: BitMessage[] = [
  {
    text: "Still browsing? Take your time, I will just groom my paws right here.",
    ctaLabel: "Play something fun",
  },
  {
    text: "Fun fact: there is a secret game room tucked behind this portfolio.",
    ctaLabel: "Open Arcade",
  },
  {
    text: "Need a quick break from reading resumes? Three playable games are waiting.",
    ctaLabel: "Play now",
  },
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

function MiniPlayIcon() {
  return (
    <svg
      aria-hidden="true"
      width="9"
      height="9"
      viewBox="0 0 12 12"
      fill="currentColor"
      className="shrink-0"
    >
      <path d="M3 2.1a.65.65 0 0 1 .98-.56l6.4 3.9a.65.65 0 0 1 0 1.12l-6.4 3.9A.65.65 0 0 1 3 9.9V2.1Z" />
    </svg>
  );
}

function MiniArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 transition-transform duration-150 group-hover/cta:translate-x-0.5"
    >
      <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" />
    </svg>
  );
}

export default function NanoPixelPet() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { enterArcade } = useWorldTransition();

  const isPlayPage = pathname === "/play";

  const [message, setMessage] = useState<BitMessage | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pose, setPose] = useState<BitPose>("sit");

  const buttonRef = useRef<HTMLButtonElement>(null);
  const prefetchedRef = useRef(false);
  const hoveredRef = useRef(false);
  const lastSectionRef = useRef<string | null>(null);
  const visitedSectionRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const idleIdxRef = useRef(0);
  const introRunningRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  const prefetchArcade = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    router.prefetch("/play");
  }, [router]);

  const speak = useCallback((nextMessage: BitMessage, durationMs = 8200) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    setMessage(nextMessage);

    hideTimerRef.current = window.setTimeout(() => {
      setMessage(null);
      hideTimerRef.current = null;
    }, durationMs);
  }, []);

  const dismissMessage = useCallback(() => {
    introRunningRef.current = false;
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setMessage(null);
  }, []);

  // Gentle stationary cat idle loop: occasional blink & paw-licking grooming
  useEffect(() => {
    if (isPlayPage || shouldReduceMotion) return;

    let cancelled = false;
    let mainTimer: number | null = null;
    let subTimer: number | null = null;
    let cycleCount = 0;

    const scheduleNext = (delayMs: number) => {
      mainTimer = window.setTimeout(() => {
        if (cancelled) return;

        if (hoveredRef.current || document.hidden) {
          scheduleNext(2600);
          return;
        }

        cycleCount += 1;

        // Every 3rd cycle: cute paw-licking / grooming animation
        if (cycleCount % 3 === 0) {
          setPose("groom");
          subTimer = window.setTimeout(() => {
            if (cancelled) return;
            setPose("sit");
            scheduleNext(4200 + Math.round(Math.random() * 1600));
          }, 2300);
          return;
        }

        // Otherwise: quick natural blink
        setPose("blink");
        subTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPose("sit");
          scheduleNext(3400 + Math.round(Math.random() * 1800));
        }, 200);
      }, delayMs);
    };

    scheduleNext(2800);

    return () => {
      cancelled = true;
      if (mainTimer !== null) window.clearTimeout(mainTimer);
      if (subTimer !== null) window.clearTimeout(subTimer);
    };
  }, [isPlayPage, shouldReduceMotion]);

  // First-dialog greeting with clear interactive CTA pill so visitors recognize Bit opens the Arcade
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
          {
            text: "This is the full project archive. Filter by category to explore Tisee's work.",
            ctaLabel: "Play something fun",
          },
          9500,
        );
      }, 450);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => {
      if (introRunningRef.current) {
        speak(
          {
            text: "Hi! I'm Bit, Tisee's site guide. Scroll around or click me for a hidden surprise.",
            ctaLabel: "Play something fun",
          },
          11000,
        );
        introRunningRef.current = false;
      }
    }, 450);

    return () => {
      window.clearTimeout(t);
    };
  }, [pathname, isPlayPage, speak]);

  // Passive scroll section tracker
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
          speak(TOP_RETURN_MESSAGE, 8000);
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

      const nextMsg = SECTION_LINES[activeId];
      if (nextMsg) {
        speak(nextMsg, 8500);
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
        const nextMsg = IDLE_MESSAGES[idleIdxRef.current % IDLE_MESSAGES.length];
        idleIdxRef.current += 1;
        speak(nextMsg, 8000);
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

  if (isPlayPage) return null;

  const activePose: BitPose = shouldReduceMotion || hovered ? "sit" : pose;
  const displayMessage: BitMessage | null = hovered
    ? {
        text: "Curious? Click to unlock Tisee's hidden arcade.",
        ctaLabel: "Enter Arcade",
      }
    : message;

  const handleOpenArcade = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    enterArcade(
      rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : undefined,
    );
  };

  return (
    <div
      className="pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-[4.5rem] z-40 flex items-end gap-2 sm:bottom-5 sm:left-5 sm:right-24 sm:gap-2.5"
      aria-label="Bit site guide"
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleOpenArcade}
        onMouseEnter={() => {
          setHovered(true);
          prefetchArcade();
        }}
        onFocus={prefetchArcade}
        onMouseLeave={() => setHovered(false)}
        aria-label="Click Bit to open Tisee's Arcade"
        title="Click me to open Arcade"
        className="pointer-events-auto group relative flex h-[56px] w-[56px] shrink-0 cursor-pointer select-none flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 sm:h-[78px] sm:w-[78px]"
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : activePose === "groom"
                ? { y: [0, -1.5, 0], rotate: [0, -2, 1.5, 0] }
                : { y: [0, -2, 0] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : activePose === "groom"
                ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                : { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }
          className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
        >
          <Image
            src={POSE_SPRITES[activePose]}
            alt="Bit, Tisee's pixel cat guide"
            width={80}
            height={80}
            priority
            draggable={false}
            className="h-[52px] w-[52px] select-none object-contain drop-shadow-[0_6px_12px_rgba(9,9,11,0.16)] sm:h-[74px] sm:w-[74px]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-8 rounded-full bg-zinc-950/15 blur-[2px] sm:w-10"
        />
      </button>

      {/* Preload blink and grooming frames silently for instant swaps */}
      <span className="sr-only" aria-hidden="true">
        <Image src="/images/bit/bit-cat-blink.webp" alt="" width={16} height={16} />
        <Image src="/images/bit/bit-cat-lick.webp" alt="" width={16} height={16} />
      </span>

      {/* Speech bubble (when speaking) OR compact understated Play pill (when idle/dismissed) */}
      <AnimatePresence mode="wait">
        {displayMessage ? (
          <motion.div
            key={`${displayMessage.text}-${displayMessage.ctaLabel ?? ""}`}
            initial={shouldReduceMotion ? false : { opacity: 0, x: -6, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, x: -4, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative mb-1 min-w-0 max-w-[260px] rounded-2xl rounded-bl-sm border border-zinc-200/95 bg-white/95 py-2 pl-3 pr-7 text-[12.5px] font-normal leading-[1.4] text-zinc-800 shadow-[0_12px_32px_rgba(9,9,11,0.12)] backdrop-blur-md sm:mb-1.5 sm:max-w-[310px] sm:py-2.5 sm:pl-3.5 sm:pr-8 sm:text-[13.5px] sm:leading-[1.45]"
          >
            <p className="m-0">{displayMessage.text}</p>

            {displayMessage.ctaLabel && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleOpenArcade}
                  onMouseEnter={prefetchArcade}
                  onFocus={prefetchArcade}
                  className="group/cta inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-zinc-950 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white transition-colors hover:bg-zinc-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:px-3 sm:py-1 sm:text-[11.5px]"
                >
                  <MiniPlayIcon />
                  <span>{displayMessage.ctaLabel}</span>
                  <MiniArrowIcon />
                </button>
              </div>
            )}

            {!hovered && (
              <button
                type="button"
                onClick={dismissMessage}
                aria-label="Dismiss guide message"
                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-500/15 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                <DismissIcon />
              </button>
            )}

            <span
              aria-hidden="true"
              className="absolute -left-[6px] bottom-3.5 h-3 w-3 rotate-45 border-b border-l border-zinc-200/95 bg-white"
            />
          </motion.div>
        ) : (
          <motion.button
            key="bit-compact-play-cue"
            type="button"
            onClick={handleOpenArcade}
            onMouseEnter={prefetchArcade}
            onFocus={prefetchArcade}
            initial={shouldReduceMotion ? false : { opacity: 0, x: -4, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, x: -4, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: "easeOut" }}
            aria-label="Open Tisee's Arcade"
            className="pointer-events-auto group/cta mb-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200/95 bg-white/95 px-2.5 py-1 text-[11.5px] font-medium text-zinc-700 shadow-[0_8px_22px_rgba(9,9,11,0.1)] backdrop-blur-md transition-colors hover:border-zinc-400 hover:bg-zinc-950 hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:mb-3 sm:px-3 sm:py-1.5 sm:text-xs"
          >
            <MiniPlayIcon />
            <span>Play</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
