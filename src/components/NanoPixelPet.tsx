"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BitRobotSprite, type BitRobotMood } from "@/components/PixelSprites";

interface BitMessage {
  id: string;
  tag: string;
  text: string;
  ctaHint?: string;
  mood: BitRobotMood;
}

const INTRO_SEQUENCE: BitMessage[] = [
  {
    id: "intro-1",
    tag: "Hello",
    text: "Hi, welcome! I'm Bit — Tisee's personal assistant.",
    mood: "wave",
  },
  {
    id: "intro-2",
    tag: "Guide",
    text: "I'll accompany you as you surf through Tisee's portfolio and point out each stop.",
    mood: "talking",
  },
  {
    id: "intro-3",
    tag: "Secret Warp",
    text: "Psst… click me anytime to warp straight into Tisee's Playables & Games page!",
    ctaHint: "Tap Bit to launch →",
    mood: "excited",
  },
];

const HOME_SECTION_LINES: Record<string, BitMessage> = {
  hero: {
    id: "sec-hero",
    tag: "Overview",
    text: "Quick intro up top — GPA 3.66, 10+ builds, and a direct button to grab Tisee's resume.",
    mood: "idle",
  },
  experience: {
    id: "sec-experience",
    tag: "Experience",
    text: "This is Tisee's work timeline — from Lensza content ops & Indicator data QA to Medusa's virtual-world games.",
    mood: "talking",
  },
  capabilities: {
    id: "sec-capabilities",
    tag: "Tech Stack",
    text: "The toolkit under the hood: Python, Next.js, FastAPI, Flutter, PostgreSQL, and cloud infra.",
    mood: "curious",
  },
  "play-lab-callout": {
    id: "sec-play-callout",
    tag: "Playables",
    text: "Ooh, my favorite spot! Click me (or that card) to jump right into Tisee's interactive games.",
    ctaHint: "Tap Bit to play →",
    mood: "excited",
  },
  projects: {
    id: "sec-projects",
    tag: "Projects",
    text: "Selected highlights! Swipe or tap the arrows, then click any active card to open the repo or live demo.",
    mood: "talking",
  },
  contact: {
    id: "sec-contact",
    tag: "Contact",
    text: "Hiring or planning a collab? Email, LinkedIn, GitHub, or WhatsApp — Tisee replies fast!",
    mood: "wave",
  },
};

const IDLE_NPC_LINES: BitMessage[] = [
  {
    id: "idle-1",
    tag: "Idle Thought",
    text: "Still looking around? Clicking me warps you straight to Tisee's game arcade… just saying.",
    ctaHint: "Tap Bit to play →",
    mood: "curious",
  },
  {
    id: "idle-2",
    tag: "Fun Fact",
    text: "Fun fact: Tisee built anti-cheat racing and AI NPCs inside a 3D virtual world.",
    mood: "talking",
  },
  {
    id: "idle-3",
    tag: "Signal Check",
    text: "Beep boop. My pixel antenna detects good vibes — ready for a 60-second playable break?",
    ctaHint: "Tap Bit to play →",
    mood: "excited",
  },
  {
    id: "idle-4",
    tag: "Standby",
    text: "Just chilling on my bottom-left perch… zZz. Scroll anywhere and I'll wake right up!",
    mood: "sleepy",
  },
];

const INTRO_STORAGE_KEY = "tisee_bit_intro_seen_v1";

export default function NanoPixelPet() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const isPlayPage = pathname === "/play";
  const isProjectsPage = pathname === "/projects";

  const [bubbleMuted, setBubbleMuted] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [activeMessage, setActiveMessage] = useState<BitMessage | null>(null);
  const [mood, setMood] = useState<BitRobotMood>("wave");
  const [mouthOpen, setMouthOpen] = useState(false);
  const [warping, setWarping] = useState(false);

  const introFinishedRef = useRef(false);
  const lastSectionRef = useRef<string | null>(null);
  const idleCountRef = useRef(0);
  const typingTimerRef = useRef<number | null>(null);
  const hideBubbleTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const introTimersRef = useRef<number[]>([]);

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((t) => window.clearTimeout(t));
    introTimersRef.current = [];
  }, []);

  const scheduleAutoHide = useCallback((durationMs = 7000) => {
    if (hideBubbleTimerRef.current !== null) {
      window.clearTimeout(hideBubbleTimerRef.current);
    }
    hideBubbleTimerRef.current = window.setTimeout(() => {
      setBubbleVisible(false);
    }, durationMs);
  }, []);

  const deliverMessage = useCallback(
    (msg: BitMessage, instant = false, autoHideMs = 7000) => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }

      setBubbleVisible(true);

      if (instant || shouldReduceMotion) {
        setIsTyping(false);
        setActiveMessage(msg);
        setMood(msg.mood);
        scheduleAutoHide(autoHideMs);
        return;
      }

      setIsTyping(true);
      setMood("talking");
      typingTimerRef.current = window.setTimeout(() => {
        setIsTyping(false);
        setActiveMessage(msg);
        setMood(msg.mood);
        scheduleAutoHide(autoHideMs);
      }, 280);
    },
    [shouldReduceMotion, scheduleAutoHide],
  );

  // Subtle pixel blink + talking mouth animation loop
  useEffect(() => {
    if (shouldReduceMotion) return;

    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 1;
      setMouthOpen((open) => !open);

      if (tick % 11 === 0) {
        setMood((current) => (current === "idle" ? "blink" : current));
        window.setTimeout(() => {
          setMood((current) => (current === "blink" ? "idle" : current));
        }, 180);
      }
    }, 340);

    return () => window.clearInterval(interval);
  }, [shouldReduceMotion]);

  // Route-aware greeting & first-visit intro tour
  useEffect(() => {
    clearIntroTimers();
    lastSectionRef.current = null;

    if (isPlayPage) {
      introFinishedRef.current = true;
      const t = window.setTimeout(() => {
        deliverMessage(
          {
            id: "route-play",
            tag: "Arcade Mode",
            text: "Welcome to Tisee's Play Lab! Try the 60s QA mini-game — click me anytime to head back to the portfolio.",
            ctaHint: "Tap Bit → Home",
            mood: "excited",
          },
          true,
        );
      }, 150);
      introTimersRef.current.push(t);
      return clearIntroTimers;
    }

    if (isProjectsPage) {
      introFinishedRef.current = true;
      const t = window.setTimeout(() => {
        deliverMessage(
          {
            id: "route-projects",
            tag: "Archive",
            text: "This is the full Project Archive! Filter by AI/ML, Fullstack, Mobile, or Backend — or click me to play games.",
            ctaHint: "Tap Bit to play →",
            mood: "talking",
          },
          true,
        );
      }, 150);
      introTimersRef.current.push(t);
      return clearIntroTimers;
    }

    // Home route: check if visitor already saw the 3-step intro this session
    let alreadyIntroduced = false;
    try {
      alreadyIntroduced = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
    } catch {
      alreadyIntroduced = false;
    }

    if (alreadyIntroduced) {
      introFinishedRef.current = true;
      const t = window.setTimeout(() => {
        deliverMessage(
          {
            id: "welcome-back",
            tag: "Welcome Back",
            text: "Back on the main deck! Scroll around for a quick tour, or click me anytime to warp to the Play Lab.",
            ctaHint: "Tap Bit to play →",
            mood: "wave",
          },
          true,
        );
      }, 180);
      introTimersRef.current.push(t);
      return clearIntroTimers;
    }

    introFinishedRef.current = false;
    const t1 = window.setTimeout(() => {
      deliverMessage(INTRO_SEQUENCE[0], true);
    }, 550);
    const t2 = window.setTimeout(() => {
      if (!introFinishedRef.current) deliverMessage(INTRO_SEQUENCE[1]);
    }, 4200);
    const t3 = window.setTimeout(() => {
      if (!introFinishedRef.current) {
        deliverMessage(INTRO_SEQUENCE[2]);
        introFinishedRef.current = true;
        try {
          window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        } catch {
          // ignore storage blocks
        }
      }
    }, 8400);

    introTimersRef.current = [t1, t2, t3];
    return clearIntroTimers;
  }, [pathname, isPlayPage, isProjectsPage, clearIntroTimers, deliverMessage]);

  // Scroll-aware section guide on Homepage via IntersectionObserver
  useEffect(() => {
    if (pathname !== "/" || bubbleMuted) return;

    const sectionIds = Object.keys(HOME_SECTION_LINES);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visible.length) return;
        const targetId = visible[0].target.id;

        // Don't interrupt the initial top-of-page intro before user scrolls past hero
        if (!introFinishedRef.current && targetId === "hero") return;

        if (targetId !== "hero" && !introFinishedRef.current) {
          introFinishedRef.current = true;
          clearIntroTimers();
          try {
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
          } catch {
            // ignore
          }
        }

        if (lastSectionRef.current === targetId) return;
        lastSectionRef.current = targetId;

        const nextLine = HOME_SECTION_LINES[targetId];
        if (nextLine) {
          deliverMessage(nextLine);
        }
      },
      {
        rootMargin: "-25% 0px -35% 0px",
        threshold: [0.2, 0.45, 0.7],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, bubbleMuted, clearIntroTimers, deliverMessage]);

  // Idle NPC chatter when user stops scrolling/interacting for 15s
  useEffect(() => {
    if (bubbleMuted || isPlayPage) return;

    const scheduleIdle = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        introFinishedRef.current = true;
        const line = IDLE_NPC_LINES[idleCountRef.current % IDLE_NPC_LINES.length];
        idleCountRef.current += 1;
        deliverMessage(line);
        scheduleIdle();
      }, 15000);
    };

    const handleActivity = () => {
      scheduleIdle();
    };

    scheduleIdle();
    window.addEventListener("scroll", handleActivity, { passive: true });
    window.addEventListener("pointerdown", handleActivity, { passive: true });
    window.addEventListener("keydown", handleActivity, { passive: true });

    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("scroll", handleActivity);
      window.removeEventListener("pointerdown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
    };
  }, [bubbleMuted, isPlayPage, deliverMessage]);

  useEffect(() => {
    return () => {
      clearIntroTimers();
      if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
      if (hideBubbleTimerRef.current !== null) window.clearTimeout(hideBubbleTimerRef.current);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, [clearIntroTimers]);

  const handleWarpClick = () => {
    if (warping) return;
    setWarping(true);
    setMood("excited");
    clearIntroTimers();
    introFinishedRef.current = true;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ignore
    }

    const destination = isPlayPage ? "/" : "/play";
    setBubbleVisible(true);
    setActiveMessage({
      id: "warp-now",
      tag: isPlayPage ? "Returning" : "Warping",
      text: isPlayPage ? "Heading back to Tisee's portfolio…" : "Launching Tisee's Playables Lab…",
      mood: "excited",
    });

    window.setTimeout(() => {
      setWarping(false);
      router.push(destination);
    }, 220);
  };

  return (
    <div
      className="pointer-events-none fixed bottom-3.5 left-3.5 z-40 flex max-w-[calc(100vw-5.5rem)] flex-col items-start gap-2 sm:bottom-5 sm:left-5 sm:max-w-[300px]"
      aria-label="Bit personal assistant"
    >
      {/* WhatsApp / Telegram-style crisp chat bubble */}
      <AnimatePresence mode="wait">
        {!bubbleMuted && bubbleVisible && (isTyping || activeMessage) && (
          <motion.div
            key={isTyping ? "typing" : activeMessage?.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative rounded-2xl rounded-bl-sm border border-zinc-200/90 bg-white/95 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(24,24,27,0.11)] backdrop-blur-md"
          >
            {/* Bubble header like Telegram/WhatsApp assistant */}
            <div className="mb-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-zinc-950">Bit</span>
                {!isTyping && activeMessage?.tag && (
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">
                    · {activeMessage.tag}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setBubbleMuted(true);
                }}
                aria-label="Hide Bit chat bubble"
                title="Hide chat bubble"
                className="-mr-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                <span aria-hidden="true" className="text-xs leading-none">
                  ×
                </span>
              </button>
            </div>

            {isTyping ? (
              <div className="flex items-center gap-1 py-1" aria-label="Bit is typing">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:240ms]" />
              </div>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-zinc-700 sm:text-[13px]">
                  {activeMessage?.text}
                </p>
                {activeMessage?.ctaHint && (
                  <button
                    type="button"
                    onClick={handleWarpClick}
                    className="mt-1.5 inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:underline"
                  >
                    {activeMessage.ctaHint}
                  </button>
                )}
              </>
            )}

            {/* Clean subtle chat tail */}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-5 h-3 w-3 rotate-45 border-b border-r border-zinc-200/90 bg-white/95"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bigger, unmistakable Bit pixel-robot button (stationary hitbox + animated inner sprite) */}
      <div className="pointer-events-auto flex items-end gap-2">
        <button
          type="button"
          onClick={handleWarpClick}
          onMouseEnter={() => {
            if (!warping) {
              setMood("excited");
              if (!bubbleMuted && activeMessage) {
                setBubbleVisible(true);
                scheduleAutoHide(6500);
              }
            }
          }}
          onMouseLeave={() => {
            if (!warping) setMood(activeMessage?.mood ?? "idle");
          }}
          aria-label={
            isPlayPage
              ? "Click Bit to return to Tisee portfolio home"
              : "Click Bit to open Tisee Playables & Games page"
          }
          title={isPlayPage ? "Back to Portfolio" : "Click Bit to open Games Page"}
          className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-[1.5px] border-zinc-950 bg-white shadow-[0_10px_28px_rgba(24,24,27,0.16)] transition-[transform,box-shadow] duration-200 hover:scale-105 hover:shadow-[0_14px_34px_rgba(37,99,235,0.22)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:h-16 sm:w-16"
        >
          <motion.div
            animate={shouldReduceMotion ? undefined : { y: [0, -2.5, 0] }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
            }
            className="flex items-center justify-center"
          >
            <BitRobotSprite
              mood={shouldReduceMotion ? "idle" : mood}
              size={48}
              mouthOpen={mouthOpen}
              className="h-11 w-11 sm:h-[52px] sm:w-[52px]"
            />
          </motion.div>

          {/* Tiny live online indicator dot */}
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-blue-600"
          />
        </button>

        {bubbleMuted && (
          <button
            type="button"
            onClick={() => {
              setBubbleMuted(false);
              deliverMessage(
                {
                  id: `unmute-${Date.now()}`,
                  tag: "Online",
                  text: isPlayPage
                    ? "Bit back online! Click me anytime to jump back to the portfolio."
                    : "Bit back online! Scroll to continue the tour, or click me to launch games.",
                  ctaHint: isPlayPage ? "Tap Bit → Home" : "Tap Bit to play →",
                  mood: "wave",
                },
                true,
              );
            }}
            aria-label="Show Bit chat bubble"
            title="Show Bit messages"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-white/95 px-2.5 font-mono text-[10px] font-medium text-zinc-600 shadow-sm backdrop-blur-sm transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          >
            <span>Chat</span>
          </button>
        )}
      </div>
    </div>
  );
}
