"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { NanoBitSprite } from "@/components/PixelSprites";

type PetMood = "idle1" | "idle2" | "blink" | "curious" | "happy" | "sleep";

const QUIPS = [
  "beep. QA ready",
  "try Tag or Flag!",
  "0 bugs on shift",
  "pixel dot online",
];

export default function NanoPixelPet() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [sleeping, setSleeping] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mood, setMood] = useState<PetMood>("idle1");
  const [petCount, setPetCount] = useState(0);
  const [quip, setQuip] = useState<string | null>(null);

  const moodTimerRef = useRef<number | null>(null);
  const quipTimerRef = useRef<number | null>(null);

  // Subtle breathing + occasional blink loop when awake
  useEffect(() => {
    if (sleeping || shouldReduceMotion) return;

    let step = 0;
    const interval = window.setInterval(() => {
      step = (step + 1) % 8;
      setMood((current) => {
        if (current === "happy" || current === "curious") return current;
        if (step === 6) return "blink";
        return step % 2 === 0 ? "idle1" : "idle2";
      });
    }, 620);

    return () => window.clearInterval(interval);
  }, [sleeping, shouldReduceMotion]);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      if (quipTimerRef.current !== null) window.clearTimeout(quipTimerRef.current);
    };
  }, []);

  const showQuickQuip = (text: string) => {
    setQuip(text);
    if (quipTimerRef.current !== null) window.clearTimeout(quipTimerRef.current);
    quipTimerRef.current = window.setTimeout(() => setQuip(null), 2600);
  };

  const handlePet = () => {
    if (sleeping) {
      setSleeping(false);
      setMood("happy");
      showQuickQuip("awake!");
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      moodTimerRef.current = window.setTimeout(() => setMood("idle1"), 1100);
      return;
    }

    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setMood("happy");
    setExpanded((prev) => !prev);
    showQuickQuip(
      pathname === "/play"
        ? `shift cheer +${nextCount}`
        : QUIPS[(nextCount - 1) % QUIPS.length],
    );

    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => setMood("idle1"), 1200);
  };

  const toggleSleep = () => {
    const nextSleeping = !sleeping;
    setSleeping(nextSleeping);
    setExpanded(false);
    setMood(nextSleeping ? "sleep" : "idle1");
    setQuip(null);
  };

  const displayMood: PetMood = sleeping ? "sleep" : shouldReduceMotion ? "idle1" : mood;

  return (
    <div
      className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2 sm:bottom-6 sm:left-6"
      aria-label="Bit nano pixel companion"
    >
      {/* Compact speech/action card only when toggled open */}
      {expanded && !sleeping && (
        <div
          role="dialog"
          aria-label="Nano pixel companion menu"
          className="w-52 rounded-2xl border border-zinc-200 bg-white/95 p-3 shadow-[0_14px_36px_rgba(24,24,27,0.12)] backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              BIT · PIXEL PET
            </span>
            <span className="font-mono text-[10px] tabular-nums text-blue-600">
              ♥ {petCount}
            </span>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            {pathname === "/play"
              ? "Good luck on your QA shift. Sort fast, catch edge cases."
              : "Tiny 1-bit desk companion. Want to test a 60s playable?"}
          </p>

          <div className="mt-2.5 flex items-center gap-1.5">
            {pathname !== "/play" && (
              <Link
                href="/play"
                onClick={() => setExpanded(false)}
                className="inline-flex min-h-8 flex-1 items-center justify-center rounded-lg bg-zinc-950 px-2.5 font-mono text-[11px] font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1"
              >
                Open /play
              </Link>
            )}
            <button
              type="button"
              onClick={toggleSleep}
              className="inline-flex min-h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1"
            >
              Sleep
            </button>
          </div>
        </div>
      )}

      {/* Brief floating micro-quip pill */}
      {quip && !expanded && (
        <div
          aria-live="polite"
          className="pointer-events-none rounded-lg border border-zinc-200 bg-white/95 px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-800 shadow-sm backdrop-blur-sm"
        >
          {quip}
        </div>
      )}

      {/* Compact ChatGPT-dot-sized nano pixel dock */}
      <div className="flex items-center gap-1 rounded-full border border-zinc-200/90 bg-white/95 p-1 shadow-[0_8px_24px_rgba(24,24,27,0.1)] backdrop-blur-sm">
        <button
          type="button"
          onClick={handlePet}
          onMouseEnter={() => {
            if (!sleeping && mood !== "happy") setMood("curious");
          }}
          onMouseLeave={() => {
            if (!sleeping && mood === "curious") setMood("idle1");
          }}
          aria-label={sleeping ? "Wake up Bit pixel pet" : "Interact with Bit nano pixel pet"}
          aria-expanded={expanded}
          title={sleeping ? "Wake Bit" : "Pet Bit"}
          className="group inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-zinc-50 transition-transform duration-150 hover:bg-zinc-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          <NanoBitSprite
            mood={displayMood}
            size={22}
            className={
              sleeping || shouldReduceMotion
                ? ""
                : "transition-transform duration-150 group-hover:-translate-y-0.5"
            }
          />
        </button>

        {!sleeping && pathname !== "/play" && (
          <Link
            href="/play"
            className="hidden items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-3 font-mono text-[11px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
            <span>Play</span>
          </Link>
        )}
      </div>
    </div>
  );
}
