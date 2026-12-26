"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useWorldTransition } from "@/components/WorldTransition";
import { cn } from "@/lib/utils";

type BitPose = "sit" | "blink" | "groom" | "walk";

const POSE_SPRITES: Record<BitPose, string> = {
  sit: "/images/bit/bit-cat.webp",
  blink: "/images/bit/bit-cat-blink.webp",
  groom: "/images/bit/bit-cat-lick.webp",
  walk: "/images/bit/bit-cat-walk.webp",
};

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
  "Want a quick break? Click me to jump into the arcade and play 5 browser games!",
  "I guard the only doorway to Tisee's game room. Click me whenever you want to play.",
  "Still browsing? Take your time, I will just groom my paws right here.",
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

  const isPlayPage = pathname === "/play";

  const [line, setLine] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pose, setPose] = useState<BitPose>("sit");
  const [facing, setFacing] = useState<"right" | "left">("right");
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [walkDurationMs, setWalkDurationMs] = useState(0);
  const [bubbleOnLeft, setBubbleOnLeft] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const prefetchedRef = useRef(false);
  const lastSectionRef = useRef<string | null>(null);
  const visitedSectionRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const idleIdxRef = useRef(0);
  const introRunningRef = useRef(false);

  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const offsetXRef = useRef(0);
  const dragStartClientXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const movedDuringDragRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    offsetXRef.current = offsetX;
  }, [offsetX]);

  const prefetchArcade = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    router.prefetch("/play");
  }, [router]);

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

  // Clamp horizontal offset cleanly on viewport resize
  useEffect(() => {
    if (isPlayPage) return;

    const onResize = () => {
      const maxX = Math.max(0, window.innerWidth - 110);
      if (offsetXRef.current > maxX) {
        offsetXRef.current = maxX;
        setOffsetX(maxX);
      }
      setBubbleOnLeft(offsetXRef.current > window.innerWidth * 0.5);
    };

    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [isPlayPage]);

  // Living cat idle loop: natural blinks, paw grooming ("jilat tangan"), and short strolling
  useEffect(() => {
    if (isPlayPage || shouldReduceMotion) return;

    let cancelled = false;
    let mainTimer: number | null = null;
    let subTimer: number | null = null;
    let cycleCount = 0;

    const scheduleNext = (delayMs: number) => {
      mainTimer = window.setTimeout(() => {
        if (cancelled) return;

        if (draggingRef.current || hoveredRef.current || document.hidden) {
          scheduleNext(2600);
          return;
        }

        cycleCount += 1;

        // Every 5th cycle: gentle stroll along the safe bottom-left zone
        if (cycleCount % 5 === 0) {
          const maxPatrol = window.innerWidth < 640 ? 44 : Math.min(180, window.innerWidth * 0.16);
          const current = offsetXRef.current;
          const target =
            current > maxPatrol * 0.55
              ? Math.round(Math.random() * Math.max(12, maxPatrol * 0.35))
              : Math.round(maxPatrol * 0.55 + Math.random() * Math.max(16, maxPatrol * 0.45));
          const delta = target - current;

          if (Math.abs(delta) >= 14) {
            const duration = Math.min(2600, Math.max(1100, Math.round(Math.abs(delta) * 18)));
            setFacing(delta >= 0 ? "right" : "left");
            setPose("walk");
            setWalkDurationMs(duration);
            offsetXRef.current = target;
            setOffsetX(target);
            setBubbleOnLeft(target > window.innerWidth * 0.5);

            subTimer = window.setTimeout(() => {
              if (cancelled || draggingRef.current) return;
              setPose("sit");
              setWalkDurationMs(0);
              scheduleNext(3600 + Math.round(Math.random() * 1400));
            }, duration + 80);
            return;
          }
        }

        // Every 3rd cycle: adorable paw-licking / grooming animation
        if (cycleCount % 3 === 0) {
          setPose("groom");
          subTimer = window.setTimeout(() => {
            if (cancelled || draggingRef.current) return;
            setPose("sit");
            scheduleNext(3400 + Math.round(Math.random() * 1400));
          }, 2400);
          return;
        }

        // Otherwise: crisp natural blink
        setPose("blink");
        subTimer = window.setTimeout(() => {
          if (cancelled || draggingRef.current) return;
          setPose("sit");
          scheduleNext(3000 + Math.round(Math.random() * 1800));
        }, 210);
      }, delayMs);
    };

    scheduleNext(2600);

    return () => {
      cancelled = true;
      if (mainTimer !== null) window.clearTimeout(mainTimer);
      if (subTimer !== null) window.clearTimeout(subTimer);
    };
  }, [isPlayPage, shouldReduceMotion]);

  // Greeting sequence on load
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
          "Click me anytime to enter the arcade and play 5 browser games, or drag me around!",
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

  // Drag horizontally to move Bit; clean tap/click opens the Arcade
  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    draggingRef.current = true;
    movedDuringDragRef.current = false;
    dragStartClientXRef.current = event.clientX;
    dragStartOffsetRef.current = offsetXRef.current;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragStartClientXRef.current;
    if (!movedDuringDragRef.current && Math.abs(dx) >= 10) {
      movedDuringDragRef.current = true;
      setIsDragging(true);
      setWalkDurationMs(0);
      setPose("walk");
    }
    if (movedDuringDragRef.current) {
      const maxX = Math.max(0, window.innerWidth - 110);
      const nextX = Math.max(0, Math.min(maxX, dragStartOffsetRef.current + dx));
      if (Math.abs(nextX - offsetXRef.current) > 0.5) {
        setFacing(nextX >= offsetXRef.current ? "right" : "left");
      }
      offsetXRef.current = nextX;
      setOffsetX(nextX);
      setBubbleOnLeft(nextX > window.innerWidth * 0.5);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (movedDuringDragRef.current) {
      setIsDragging(false);
      setPose("sit");
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    enterArcade(
      rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : undefined,
    );
  };

  // Standalone arcade renders Cool Bit instead; regular Bit lives on the portfolio
  if (isPlayPage) return null;

  const activePose: BitPose = shouldReduceMotion ? "sit" : hovered && !isDragging ? "sit" : pose;
  const displayText = isDragging
    ? "Whoa, easy! Put me down wherever you like."
    : hovered
      ? "Click me to enter the arcade!"
      : line;

  return (
    <div
      className={cn(
        "pointer-events-none fixed bottom-3.5 left-3.5 z-40 flex items-end gap-2.5 sm:bottom-5 sm:left-5",
        bubbleOnLeft && "flex-row-reverse",
      )}
      style={{
        transform: `translate3d(${offsetX}px, 0, 0)`,
        transition:
          !isDragging && walkDurationMs > 0
            ? `transform ${walkDurationMs}ms linear`
            : "none",
      }}
      aria-label="Bit site guide"
    >
      <button
        ref={buttonRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
          setIsDragging(false);
          setPose("sit");
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const rect = buttonRef.current?.getBoundingClientRect();
            enterArcade(
              rect
                ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
                : undefined,
            );
          }
        }}
        onMouseEnter={() => {
          setHovered(true);
          prefetchArcade();
        }}
        onFocus={prefetchArcade}
        onMouseLeave={() => setHovered(false)}
        aria-label="Click Bit to open the arcade"
        title="Click to play games, or drag to move Bit"
        className={cn(
          "pointer-events-auto group relative flex h-[68px] w-[68px] shrink-0 touch-none select-none flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 sm:h-[78px] sm:w-[78px]",
          isDragging ? "cursor-grabbing" : "cursor-pointer",
        )}
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : activePose === "walk"
                ? { y: [0, -4, 0], rotate: [-2.5, 2.5, -2.5] }
                : activePose === "groom"
                  ? { y: [0, -1.5, 0], rotate: [0, -2, 1.5, 0] }
                  : { y: [0, -2, 0] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : activePose === "walk"
                ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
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
            style={{
              transform: activePose === "walk" && facing === "left" ? "scaleX(-1)" : undefined,
            }}
            className="h-16 w-16 select-none object-contain drop-shadow-[0_6px_12px_rgba(9,9,11,0.16)] sm:h-[74px] sm:w-[74px]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-10 rounded-full bg-zinc-950/15 blur-[2px]"
        />
      </button>

      {/* Preload idle animation frames silently so pose switches are instant */}
      <span className="sr-only" aria-hidden="true">
        <Image src="/images/bit/bit-cat-blink.webp" alt="" width={16} height={16} />
        <Image src="/images/bit/bit-cat-lick.webp" alt="" width={16} height={16} />
        <Image src="/images/bit/bit-cat-walk.webp" alt="" width={16} height={16} />
      </span>

      {/* Speech bubble positioned cleanly to the RIGHT of Bit (flips left if dragged far right) */}
      <AnimatePresence mode="wait">
        {displayText && (
          <motion.div
            key={displayText}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, x: bubbleOnLeft ? 6 : -6, scale: 0.96 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, x: bubbleOnLeft ? 4 : -4, scale: 0.96 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className={cn(
              "pointer-events-auto relative mb-1.5 max-w-[min(248px,calc(100vw-6.5rem))] rounded-2xl border border-zinc-200/95 bg-white/95 py-2.5 pl-3.5 pr-8 text-[13px] font-normal leading-[1.45] text-zinc-800 shadow-[0_12px_32px_rgba(9,9,11,0.12)] backdrop-blur-md sm:max-w-[292px] sm:text-[13.5px]",
              bubbleOnLeft ? "rounded-br-sm" : "rounded-bl-sm",
            )}
          >
            <p className="m-0">{displayText}</p>

            {!hovered && !isDragging && (
              <button
                type="button"
                onClick={dismissLine}
                aria-label="Dismiss guide message"
                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-500/15 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                <DismissIcon />
              </button>
            )}

            {/* Horizontal pointer tail pointing straight back at Bit */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute bottom-3.5 h-3 w-3 rotate-45 bg-white",
                bubbleOnLeft
                  ? "-right-[6px] border-r border-t border-zinc-200/95"
                  : "-left-[6px] border-b border-l border-zinc-200/95",
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
