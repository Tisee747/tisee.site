"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ArcadeGame } from "@/data/arcadeGames";
import { cn } from "@/lib/utils";

interface ArcadeBitProps {
  game: ArcadeGame;
  hidden?: boolean;
  placement?: "desktop-corner" | "mobile-inline";
}

const POKE_LINES = [
  "Hey, watch the shades.",
  "Relax. Click Start, not me.",
  "Yeah, yeah, the jacket's cool. Now play something.",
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

export default function ArcadeBit({
  game,
  hidden = false,
  placement = "desktop-corner",
}: ArcadeBitProps) {
  const shouldReduceMotion = useReducedMotion();

  const [commentIndex, setCommentIndex] = useState(0);
  const [pokeOverride, setPokeOverride] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [adjustingShades, setAdjustingShades] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [bubbleOnLeft, setBubbleOnLeft] = useState(false);

  const pokeCountRef = useRef(0);
  const pokeTimerRef = useRef<number | null>(null);
  const shadesTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const offsetXRef = useRef(0);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const movedDuringDragRef = useRef(false);

  const comments = game.bitComments;
  const currentLine =
    pokeOverride ??
    comments[commentIndex % Math.max(1, comments.length)] ??
    "Pick a game already.";

  const triggerShadesPose = useCallback((durationMs = 1500) => {
    if (shadesTimerRef.current !== null) {
      window.clearTimeout(shadesTimerRef.current);
    }
    setAdjustingShades(true);
    shadesTimerRef.current = window.setTimeout(() => {
      setAdjustingShades(false);
      shadesTimerRef.current = null;
    }, durationMs);
  }, []);

  // Calmly rotate Cool Bit's commentary & trigger periodic shades-adjust idle animation
  useEffect(() => {
    if (hidden) return;

    const commentInterval =
      !dismissed && comments.length > 1
        ? window.setInterval(() => {
            setPokeOverride(null);
            setCommentIndex((prev) => (prev + 1) % comments.length);
            if (!shouldReduceMotion) triggerShadesPose(1400);
          }, 10500)
        : null;

    const idleShadesInterval = !shouldReduceMotion
      ? window.setInterval(() => {
          if (!document.hidden && !draggingRef.current) {
            triggerShadesPose(1550);
          }
        }, 7800)
      : null;

    return () => {
      if (commentInterval !== null) window.clearInterval(commentInterval);
      if (idleShadesInterval !== null) window.clearInterval(idleShadesInterval);
    };
  }, [comments.length, dismissed, hidden, shouldReduceMotion, triggerShadesPose]);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current !== null) window.clearTimeout(pokeTimerRef.current);
      if (shadesTimerRef.current !== null) window.clearTimeout(shadesTimerRef.current);
    };
  }, []);

  const handlePoke = useCallback(() => {
    setDismissed(false);
    if (!shouldReduceMotion) triggerShadesPose(1400);

    if (pokeTimerRef.current !== null) {
      window.clearTimeout(pokeTimerRef.current);
      pokeTimerRef.current = null;
    }

    pokeCountRef.current += 1;

    if (pokeCountRef.current % 3 === 0) {
      const idx = Math.floor(pokeCountRef.current / 3 - 1) % POKE_LINES.length;
      setPokeOverride(POKE_LINES[idx]);
      pokeTimerRef.current = window.setTimeout(() => {
        setPokeOverride(null);
      }, 4500);
    } else {
      setPokeOverride(null);
      setCommentIndex((prev) => (prev + 1) % Math.max(1, comments.length));
    }
  }, [comments.length, shouldReduceMotion, triggerShadesPose]);

  const handleDesktopPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    draggingRef.current = true;
    movedDuringDragRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = offsetXRef.current;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDesktopPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragStartXRef.current;
    if (!movedDuringDragRef.current && Math.abs(dx) >= 10) {
      movedDuringDragRef.current = true;
      setIsDragging(true);
    }
    if (movedDuringDragRef.current) {
      const maxX = Math.max(0, window.innerWidth - 120);
      const nextX = Math.max(0, Math.min(maxX, dragStartOffsetRef.current + dx));
      offsetXRef.current = nextX;
      setOffsetX(nextX);
      setBubbleOnLeft(nextX > window.innerWidth * 0.52);
    }
  };

  const handleDesktopPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (movedDuringDragRef.current) {
      setIsDragging(false);
      return;
    }
    handlePoke();
  };

  if (hidden) return null;

  const spriteSrc = adjustingShades
    ? "/images/bit/bit-cat-cool-shades.webp"
    : "/images/bit/bit-cat-cool.webp";

  if (placement === "mobile-inline") {
    return (
      <div
        className="mt-6 flex w-[min(324px,calc(100vw-2rem))] items-end gap-3 sm:w-[340px] lg:hidden"
        aria-label="Cool Bit arcade host"
      >
        <button
          type="button"
          onClick={handlePoke}
          aria-label="Talk to Cool Bit"
          title="Tap Bit for another take"
          className="group relative flex h-16 w-16 shrink-0 cursor-pointer flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <Image
            src={spriteSrc}
            alt="Cool Bit wearing sunglasses and a dark bomber jacket"
            width={68}
            height={68}
            priority
            className="h-16 w-16 select-none object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.6)] transition-transform duration-200 group-active:scale-95"
          />
        </button>

        <AnimatePresence mode="wait">
          {!dismissed && (
            <motion.div
              key={currentLine}
              initial={shouldReduceMotion ? false : { opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -4 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
              role="status"
              aria-live="polite"
              className="relative flex-1 rounded-2xl rounded-bl-sm border border-amber-200/20 bg-[#141122]/90 py-2.5 pl-3.5 pr-7 text-[13px] font-medium leading-[1.42] text-amber-50/95 shadow-[0_12px_30px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              <p className="m-0">{currentLine}</p>

              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss Bit comment"
                className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-white/45 transition-colors hover:bg-[#E81123] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <DismissIcon />
              </button>

              <span
                aria-hidden="true"
                className="absolute -left-[6px] bottom-3.5 h-3 w-3 rotate-45 border-b border-l border-amber-200/20 bg-[#141122]"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "pointer-events-none fixed bottom-5 left-5 z-30 hidden items-end gap-3 lg:flex",
        bubbleOnLeft && "flex-row-reverse",
      )}
      style={{
        transform: `translate3d(${offsetX}px, 0, 0)`,
      }}
      aria-label="Cool Bit arcade host"
    >
      <button
        type="button"
        onPointerDown={handleDesktopPointerDown}
        onPointerMove={handleDesktopPointerMove}
        onPointerUp={handleDesktopPointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
          setIsDragging(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handlePoke();
          }
        }}
        aria-label="Talk to Cool Bit"
        title="Click Bit for another take, or drag to move"
        className={cn(
          "pointer-events-auto group relative flex h-[84px] w-[84px] shrink-0 touch-none select-none flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#07060D]",
          isDragging ? "cursor-grabbing" : "cursor-pointer",
        )}
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : adjustingShades
                ? { y: [0, -2, 0], rotate: [0, -1.5, 0] }
                : { y: [0, -3, 0] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: adjustingShades ? 0.9 : 3, repeat: Infinity, ease: "easeInOut" }
          }
          className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
        >
          <Image
            src={spriteSrc}
            alt="Cool Bit wearing sunglasses and a dark bomber jacket"
            width={88}
            height={88}
            priority
            draggable={false}
            className="h-[80px] w-[80px] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-11 rounded-full bg-amber-400/20 blur-[3px]"
        />
      </button>

      {/* Preload shades-adjust frame for instant switching */}
      <span className="sr-only" aria-hidden="true">
        <Image src="/images/bit/bit-cat-cool-shades.webp" alt="" width={16} height={16} />
      </span>

      {/* Speech bubble positioned cleanly to the RIGHT of Cool Bit */}
      <AnimatePresence mode="wait">
        {!dismissed && (
          <motion.div
            key={currentLine}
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
              "pointer-events-auto relative mb-2 max-w-[285px] rounded-2xl border border-amber-200/20 bg-[#141122]/92 py-2.5 pl-3.5 pr-8 text-[13.5px] font-medium leading-[1.45] text-amber-50/95 shadow-[0_14px_38px_rgba(0,0,0,0.68)] backdrop-blur-md",
              bubbleOnLeft ? "rounded-br-sm" : "rounded-bl-sm",
            )}
          >
            <p className="m-0">{currentLine}</p>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss Bit comment"
              className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-white/45 transition-colors hover:bg-[#E81123] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <DismissIcon />
            </button>

            <span
              aria-hidden="true"
              className={cn(
                "absolute bottom-3.5 h-3 w-3 rotate-45 bg-[#141122]",
                bubbleOnLeft
                  ? "-right-[6px] border-r border-t border-amber-200/20"
                  : "-left-[6px] border-b border-l border-amber-200/20",
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
