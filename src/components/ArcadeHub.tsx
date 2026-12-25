"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ARCADE_GAMES, type ArcadeGame } from "@/data/arcadeGames";
import { cn } from "@/lib/utils";

function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
    >
      <path d="M4.2 2.7a.75.75 0 0 1 1.14-.64l8.1 5.3a.75.75 0 0 1 0 1.26l-8.1 5.3A.75.75 0 0 1 4.2 13.3V2.7Z" />
    </svg>
  );
}

function BackArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3.5L5.5 8L10 12.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M4 4L12 12M12 4L4 12" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10L10 4M10 4H5.5M10 4V8.5" />
    </svg>
  );
}

export default function ArcadeHub() {
  const shouldReduceMotion = useReducedMotion();

  const [activeGame, setActiveGame] = useState<ArcadeGame | null>(null);
  const [aboutGame, setAboutGame] = useState<ArcadeGame | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const startGame = useCallback((game: ArcadeGame) => {
    setAboutGame(null);
    setActiveGame(game);
    setIframeKey((k) => k + 1);
  }, []);

  const exitGame = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setActiveGame(null);
  }, []);

  const restartGame = useCallback(() => {
    setIframeKey((k) => k + 1);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const container = stageRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API unavailable on some mobile browsers
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Close popup or active game with Escape key
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (aboutGame) {
        setAboutGame(null);
        return;
      }
      if (activeGame && !document.fullscreenElement) {
        exitGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [aboutGame, activeGame, exitGame]);

  // Lightweight localStorage bridge for Sekai HTML5 games
  useEffect(() => {
    if (!activeGame) return;

    const storageKey = `tisee_arcade_state_${activeGame.id}`;

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;

      const msgType = typeof data.type === "string" ? data.type : "";
      if (msgType === "get_app_states" || msgType === "load_state") {
        let saved: unknown = null;
        try {
          const raw = window.localStorage.getItem(storageKey);
          saved = raw ? JSON.parse(raw) : null;
        } catch {
          saved = null;
        }
        iframeRef.current?.contentWindow?.postMessage(
          { type: "app_states", id: data.id, data: saved, state: saved },
          "*",
        );
      } else if (msgType === "save_app_states" || msgType === "save_state") {
        try {
          window.localStorage.setItem(
            storageKey,
            JSON.stringify(data.data ?? data.state ?? {}),
          );
        } catch {
          // ignore storage quota errors
        }
      } else if (msgType === "gen_vibration" && typeof navigator !== "undefined") {
        try {
          navigator.vibrate?.(18);
        } catch {
          // ignore unsupported vibration
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [activeGame]);

  const ambientGame = activeGame ?? aboutGame ?? ARCADE_GAMES[0];
  const isSingleGame = ARCADE_GAMES.length === 1;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#07070B] text-white selection:bg-amber-400/30 selection:text-amber-100">
      {/* Subtle obsidian dot-grid */}
      <div
        aria-hidden="true"
        className="arcade-dot-grid pointer-events-none fixed inset-0 z-0 opacity-55"
      />

      {/* Soft ambient background lighting */}
      {ambientGame && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background: `radial-gradient(560px circle at 25% 20%, ${ambientGame.glowHex}24 0%, transparent 62%), radial-gradient(480px circle at 78% 80%, ${ambientGame.accentHex}18 0%, transparent 62%)`,
          }}
        />
      )}

      {/* Standalone Minimal Arcade Top Bar (No portfolio navbar) */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white">
            TISEE ARCADE
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80 transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <BackArrowIcon />
          <span>Back to tisee.site</span>
        </Link>
      </header>

      {/* Main Centered Arcade Body */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-16 pt-2 sm:px-8">
        <AnimatePresence mode="wait">
          {activeGame ? (
            /* LIVE PLAYABLE GAME CABINET */
            <motion.section
              key={`play-${activeGame.id}`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
              aria-label={`Playing ${activeGame.title}`}
              className="flex flex-col items-center"
            >
              <div
                ref={stageRef}
                className={cn(
                  "flex w-full flex-col overflow-hidden border border-white/15 bg-[#0D0D14] shadow-[0_28px_90px_rgba(0,0,0,0.75)]",
                  isFullscreen
                    ? "h-dvh max-w-none rounded-none"
                    : "max-w-[440px] rounded-[1.75rem]",
                )}
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur-md">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white">
                      {activeGame.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={restartGame}
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-white/15 bg-white/[0.06] px-2.5 font-mono text-[11px] font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-white/15 bg-white/[0.06] px-2.5 font-mono text-[11px] font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      {isFullscreen ? "Window" : "Fullscreen"}
                    </button>
                    <button
                      type="button"
                      onClick={exitGame}
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-red-400/30 bg-red-500/15 px-2.5 font-mono text-[11px] font-medium text-red-200 transition-colors hover:bg-red-500/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div
                  className={cn(
                    "relative w-full bg-black",
                    isFullscreen
                      ? "flex flex-1 items-center justify-center"
                      : "aspect-[9/16] max-h-[78dvh]",
                  )}
                >
                  <iframe
                    key={iframeKey}
                    ref={iframeRef}
                    src={activeGame.embedPath}
                    title={`${activeGame.title} HTML5 game`}
                    allow="autoplay; fullscreen"
                    className={cn(
                      "border-0 bg-black",
                      isFullscreen
                        ? "h-full aspect-[9/16] max-w-full"
                        : "h-full w-full",
                    )}
                  />
                </div>
              </div>
            </motion.section>
          ) : (
            /* FLEXIBLE CLEAN GAME LIBRARY GRID (ZERO PLACEHOLDERS) */
            <motion.section
              key="arcade-grid"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
              aria-label="Playable games"
              className="flex flex-col items-center"
            >
              <div className="mb-10 text-center">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  Play a Game
                </h1>
                <p className="mt-2.5 text-sm text-white/60 sm:text-base">
                  Browser games built by Tisee. Pick one and play directly here.
                </p>
              </div>

              <div
                className={cn(
                  "grid w-full gap-6",
                  isSingleGame
                    ? "max-w-[320px] grid-cols-1"
                    : ARCADE_GAMES.length === 2
                      ? "max-w-2xl grid-cols-1 sm:grid-cols-2"
                      : "max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
                )}
              >
                {ARCADE_GAMES.map((game) => (
                  <article
                    key={game.id}
                    className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-white/20"
                  >
                    {/* Game Screenshot */}
                    <button
                      type="button"
                      onClick={() => startGame(game)}
                      aria-label={`Start ${game.title}`}
                      className="relative block aspect-[9/14] w-full cursor-pointer overflow-hidden rounded-[1.1rem] border border-white/10 bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <Image
                        src={game.coverImage}
                        alt={`${game.title} screenshot`}
                        fill
                        sizes="(min-width: 1024px) 320px, 90vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        priority
                      />
                    </button>

                    {/* Title + Start & About Buttons Only */}
                    <div className="mt-4 px-1">
                      <h2 className="text-center text-lg font-semibold tracking-tight text-white">
                        {game.title}
                      </h2>

                      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => startGame(game)}
                          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                        >
                          <PlayIcon className="h-3.5 w-3.5" />
                          <span>Start</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAboutGame(game)}
                          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] px-4 text-sm font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                        >
                          About
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* IN-PAGE ABOUT POPUP MODAL */}
      <AnimatePresence>
        {aboutGame && (
          <motion.div
            key="about-backdrop"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            onClick={() => setAboutGame(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="about-game-title"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md overscroll-contain rounded-3xl border border-white/15 bg-[#101018] p-6 text-white shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-400">
                    About Game
                  </p>
                  <h2
                    id="about-game-title"
                    className="mt-1 text-2xl font-semibold tracking-tight text-white"
                  >
                    {aboutGame.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setAboutGame(null)}
                  aria-label="Close about dialog"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm leading-relaxed">
                <div>
                  <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                    Description
                  </h3>
                  <p className="mt-1.5 text-white/85">{aboutGame.description}</p>
                </div>

                <div>
                  <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                    How to Play
                  </h3>
                  <p className="mt-1.5 text-white/85">{aboutGame.howToPlay}</p>
                </div>

                <div>
                  <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                    Tech Stack
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {aboutGame.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-white/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => startGame(aboutGame)}
                  className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <PlayIcon className="h-3.5 w-3.5" />
                  <span>Start Game</span>
                </button>

                {aboutGame.sekaiUrl && (
                  <a
                    href={aboutGame.sekaiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-sm font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <span>Sekai</span>
                    <ExternalIcon />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
