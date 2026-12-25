"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ArcadeGame } from "@/data/arcadeGames";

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

  const pokeCountRef = useRef(0);
  const pokeTimerRef = useRef<number | null>(null);

  const comments = game.bitComments;
  const currentLine =
    pokeOverride ??
    comments[commentIndex % Math.max(1, comments.length)] ??
    "Pick a game already.";

  // Calmly rotate Cool Bit's commentary while browsing
  useEffect(() => {
    if (hidden || dismissed || comments.length <= 1) return;

    const interval = window.setInterval(() => {
      setPokeOverride(null);
      setCommentIndex((prev) => (prev + 1) % comments.length);
    }, 10500);

    return () => window.clearInterval(interval);
  }, [comments.length, dismissed, hidden]);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current !== null) {
        window.clearTimeout(pokeTimerRef.current);
      }
    };
  }, []);

  const handlePoke = useCallback(() => {
    setDismissed(false);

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
  }, [comments.length]);

  if (hidden) return null;

  if (placement === "mobile-inline") {
    return (
      <div
        className="mt-6 flex w-[min(316px,calc(100vw-2rem))] items-end gap-3 sm:w-[332px] lg:hidden"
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
            src="/images/bit/bit-cat-cool.webp"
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
              initial={shouldReduceMotion ? false : { opacity: 0, x: -4 }}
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed bottom-6 left-6 z-30 hidden flex-col items-start lg:flex"
      aria-label="Cool Bit arcade host"
    >
      <AnimatePresence mode="wait">
        {!dismissed && (
          <motion.div
            key={currentLine}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative mb-3 max-w-[292px] rounded-2xl rounded-bl-sm border border-amber-200/20 bg-[#141122]/92 py-2.5 pl-3.5 pr-8 text-[13.5px] font-medium leading-[1.45] text-amber-50/95 shadow-[0_14px_38px_rgba(0,0,0,0.68)] backdrop-blur-md"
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
              className="absolute -bottom-[6px] left-7 h-3 w-3 rotate-45 border-b border-r border-amber-200/20 bg-[#141122]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={handlePoke}
        aria-label="Talk to Cool Bit"
        title="Click Bit for another take"
        className="pointer-events-auto group relative flex h-[84px] w-[84px] shrink-0 cursor-pointer flex-col items-center justify-end bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#07060D]"
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }
          className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
        >
          <Image
            src="/images/bit/bit-cat-cool.webp"
            alt="Cool Bit wearing sunglasses and a dark bomber jacket"
            width={88}
            height={88}
            priority
            className="h-[80px] w-[80px] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="-mt-1 h-1.5 w-11 rounded-full bg-amber-400/20 blur-[3px]"
        />
      </button>
    </div>
  );
}
