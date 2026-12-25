"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ARCADE_GAMES, type ArcadeGame } from "@/data/arcadeGames";
import { cn } from "@/lib/utils";

function PlayTriangleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
    >
      <path d="M4.2 2.7a.75.75 0 0 1 1.14-.64l8.1 5.3a.75.75 0 0 1 0 1.26l-8.1 5.3A.75.75 0 0 1 4.2 13.3V2.7Z" />
    </svg>
  );
}

function LockPixelIcon() {
  return (
    <svg
      aria-hidden="true"
      width="28"
      height="28"
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className="text-zinc-500"
    >
      <rect x="5" y="2" width="6" height="2" fill="currentColor" />
      <rect x="4" y="4" width="2" height="3" fill="currentColor" />
      <rect x="10" y="4" width="2" height="3" fill="currentColor" />
      <rect x="3" y="7" width="10" height="7" fill="currentColor" />
      <rect x="7" y="9" width="2" height="3" fill="#09090B" />
    </svg>
  );
}

export default function ArcadeHub() {
  const shouldReduceMotion = useReducedMotion();

  const [selectedId, setSelectedId] = useState<string>(ARCADE_GAMES[0].id);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const selectedGame: ArcadeGame =
    ARCADE_GAMES.find((g) => g.id === selectedId) ?? ARCADE_GAMES[0];
  const activeGame = activeGameId
    ? ARCADE_GAMES.find((g) => g.id === activeGameId) ?? null
    : null;

  const launchGame = useCallback((game: ArcadeGame) => {
    if (game.status !== "playable" || !game.embedPath) return;
    setSelectedId(game.id);
    setActiveGameId(game.id);
    setIframeKey((k) => k + 1);
  }, []);

  const closeGame = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setActiveGameId(null);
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
      // Fullscreen API unavailable on some mobile Safari builds
    }
  }, []);

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Lightweight Sekai runtime iframe bridge (localStorage backed, zero DB needed)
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

  // Keyboard shelf navigation when browsing cartridges (Left/Right + Enter)
  useEffect(() => {
    if (activeGame) {
      const onEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !document.fullscreenElement) {
          closeGame();
        }
      };
      window.addEventListener("keydown", onEsc);
      return () => window.removeEventListener("keydown", onEsc);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = ARCADE_GAMES.findIndex((g) => g.id === selectedId);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedId(ARCADE_GAMES[(idx + 1) % ARCADE_GAMES.length].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedId(
          ARCADE_GAMES[(idx - 1 + ARCADE_GAMES.length) % ARCADE_GAMES.length].id,
        );
      } else if (e.key === "Enter" && selectedGame.status === "playable") {
        e.preventDefault();
        launchGame(selectedGame);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeGame, selectedId, selectedGame, launchGame, closeGame]);

  const playableCount = ARCADE_GAMES.filter((g) => g.status === "playable").length;

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#07070B] text-zinc-100 selection:bg-amber-400/30 selection:text-amber-100">
      {/* Subtle obsidian dot-grid texture */}
      <div
        aria-hidden="true"
        className="arcade-dot-grid pointer-events-none fixed inset-0 z-0 opacity-60"
      />

      {/* Dynamic Ambient Lighting tinted to the currently focused cartridge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(620px circle at 22% 24%, ${selectedGame.glowHex}26 0%, transparent 62%), radial-gradient(520px circle at 82% 72%, ${selectedGame.accentHex}1c 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 pb-20 pt-20 sm:px-8 sm:pt-24">
        {/* Compact Arcade Status Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-300">
              TISEE ARCADE
            </span>
            <span className="font-mono text-[11px] text-zinc-600">/</span>
            <span className="font-mono text-[11px] text-zinc-400">
              {playableCount} LIVE · {ARCADE_GAMES.length} SLOTS
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 font-mono text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span aria-hidden="true">←</span>
            <span>Portfolio</span>
          </Link>
        </div>

        {/* MAIN STAGE: Either Active Live Game Cabinet OR Cartridge Spotlight */}
        <AnimatePresence mode="wait">
          {activeGame && activeGame.embedPath ? (
            <motion.section
              key={`cabinet-${activeGame.id}`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              aria-label={`Playing ${activeGame.title}`}
              className="flex flex-col items-center"
            >
              <div
                ref={stageRef}
                className={cn(
                  "flex w-full flex-col overflow-hidden border border-white/15 bg-[#0D0D14] shadow-[0_28px_90px_rgba(0,0,0,0.75)]",
                  isFullscreen
                    ? "h-dvh max-w-none rounded-none"
                    : "max-w-[460px] rounded-[2rem]",
                )}
              >
                {/* Cabinet Hardware Control Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur-md">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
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
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-white/10 bg-white/[0.06] px-2.5 font-mono text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-white/10 bg-white/[0.06] px-2.5 font-mono text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      {isFullscreen ? "Window" : "Full"}
                    </button>
                    <button
                      type="button"
                      onClick={closeGame}
                      className="inline-flex min-h-8 cursor-pointer items-center rounded-lg border border-red-400/30 bg-red-500/15 px-2.5 font-mono text-[11px] font-medium text-red-200 transition-colors hover:bg-red-500/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      Exit
                    </button>
                  </div>
                </div>

                {/* Sandboxed HTML5 Game Viewport (9:16 portrait cabinet) */}
                <div
                  className={cn(
                    "relative w-full bg-black",
                    isFullscreen
                      ? "flex flex-1 items-center justify-center"
                      : "aspect-[9/16] max-h-[76dvh]",
                  )}
                >
                  <iframe
                    key={iframeKey}
                    ref={iframeRef}
                    src={activeGame.embedPath}
                    title={`${activeGame.title} playable HTML5 game`}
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

              {/* Compact Controls Reminder Below Cabinet */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-400">
                {activeGame.controls.map((c) => (
                  <span key={c.key} className="inline-flex items-center gap-1.5">
                    <kbd className="rounded border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200">
                      {c.key}
                    </kbd>
                    <span>{c.action}</span>
                  </span>
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.section
              key={`spotlight-${selectedGame.id}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              aria-label="Featured arcade game spotlight"
              className="grid items-center gap-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:gap-12 lg:p-10"
            >
              {/* Left: Portrait Cartridge Visual Bezel */}
              <div className="mx-auto w-full max-w-[280px] lg:max-w-none">
                {selectedGame.status === "playable" && selectedGame.coverImage ? (
                  <button
                    type="button"
                    onClick={() => launchGame(selectedGame)}
                    aria-label={`Play ${selectedGame.title} now`}
                    className="group relative block aspect-[9/14] w-full cursor-pointer overflow-hidden rounded-[1.5rem] border border-white/15 bg-zinc-950 shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-amber-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#07070B]"
                  >
                    <Image
                      src={selectedGame.coverImage}
                      alt={`${selectedGame.title} cover art`}
                      fill
                      sizes="(min-width: 1024px) 310px, 280px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      priority
                    />
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/95 text-zinc-950 shadow-[0_12px_36px_rgba(245,158,11,0.55)]">
                        <PlayTriangleIcon className="ml-0.5 h-5 w-5" />
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="flex aspect-[9/14] w-full flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-dashed border-white/15 bg-white/[0.02] p-6 text-center">
                    <LockPixelIcon />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                      CARTRIDGE {selectedGame.slotCode} LOCKED
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Clean, Zero-Bloat Game Details & Launch Controls */}
              <div className="flex flex-col items-start">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          selectedGame.status === "playable"
                            ? "#34D399"
                            : selectedGame.accentHex,
                      }}
                      aria-hidden="true"
                    />
                    CARTRIDGE {selectedGame.slotCode} ·{" "}
                    {selectedGame.status === "playable" ? "PLAYABLE NOW" : "COMING SOON"}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                    {selectedGame.genre}
                  </span>
                </div>

                <h1 className="mt-5 text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
                  {selectedGame.title}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                  {selectedGame.tagline}
                </p>

                {/* Compact Spec + Controls Row */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {selectedGame.controls.map((c) => (
                    <div
                      key={c.key}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-zinc-300"
                    >
                      <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        {c.key}
                      </kbd>
                      <span>{c.action}</span>
                    </div>
                  ))}
                  <div className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-zinc-400">
                    {selectedGame.engine}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {selectedGame.status === "playable" ? (
                    <button
                      type="button"
                      onClick={() => launchGame(selectedGame)}
                      className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-amber-400 px-7 text-sm font-semibold text-zinc-950 shadow-[0_12px_32px_rgba(245,158,11,0.3)] transition-[transform,background-color] hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070B]"
                    >
                      <PlayTriangleIcon className="h-3.5 w-3.5" />
                      <span>Play in Browser</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-7 text-sm font-medium text-zinc-500"
                    >
                      Coming Soon
                    </button>
                  )}

                  {selectedGame.sekaiUrl && (
                    <a
                      href={selectedGame.sekaiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      <span>Play on Sekai</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* MULTI-GAME CARTRIDGE SELECTOR SHELF (Switch / Steam Deck Ergonomics) */}
        <section aria-label="Select a game cartridge" className="mt-10 sm:mt-12">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              SELECT CARTRIDGE
            </h2>
            <span className="hidden font-mono text-[10px] text-zinc-500 sm:inline">
              ← / → SWITCH · ENTER LAUNCH
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {ARCADE_GAMES.map((game) => {
              const isSelected = game.id === selectedId;
              const isPlaying = game.id === activeGameId;
              const isPlayable = game.status === "playable";

              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(game.id);
                    if (activeGameId && isPlayable) {
                      launchGame(game);
                    } else if (activeGameId && !isPlayable) {
                      closeGame();
                    }
                  }}
                  aria-pressed={isSelected}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-4 rounded-2xl border p-3.5 text-left transition-[transform,border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
                    isSelected
                      ? "border-amber-400/60 bg-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
                      : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]",
                  )}
                >
                  {/* Cartridge Mini Thumbnail */}
                  <div className="relative flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
                    {game.coverImage ? (
                      <Image
                        src={game.coverImage}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <LockPixelIcon />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                        {game.slotCode}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em]",
                          isPlaying
                            ? "bg-emerald-400/20 text-emerald-300"
                            : isPlayable
                              ? "bg-amber-400/15 text-amber-300"
                              : "bg-white/[0.06] text-zinc-500",
                        )}
                      >
                        {isPlaying ? "Live" : isPlayable ? "Playable" : "Soon"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-sm font-semibold text-white">
                      {game.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      {game.genre}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
