"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo, useReducedMotion } from "framer-motion";
import ArcadeAudioControl from "@/components/ArcadeAudioControl";
import ArcadeBackdrop from "@/components/ArcadeBackdrop";
import ArcadeBit from "@/components/ArcadeBit";
import { useWorldTransition } from "@/components/WorldTransition";
import { ARCADE_GAMES, type ArcadeGame } from "@/data/arcadeGames";
import { cn } from "@/lib/utils";

const MAX_GAME_STATE_BYTES = 65_536;
// The games have fixed-size controls that overlap below this 9:16 viewport.
const MIN_GAME_WIDTH = 270;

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
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3.5L5.5 8L10 12.5" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.5 4.5L7 10L12.5 15.5" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7.5 4.5L13 10L7.5 15.5" />
    </svg>
  );
}

function RestartIcon() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 8a5 5 0 1 1-1.35-3.42" />
      <path d="M13 3.2v2.9h-2.9" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 2.5h3.5V6" />
      <path d="M6 13.5H2.5V10" />
      <path d="M13.5 2.5L9.5 6.5" />
      <path d="M2.5 13.5L6.5 9.5" />
    </svg>
  );
}

function RestoreIcon() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.5 6.5V3m0 3.5H13" />
      <path d="M6.5 9.5V13m0-3.5H3" />
      <path d="M13.5 2.5L9.5 6.5" />
      <path d="M2.5 13.5L6.5 9.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M3.75 3.75L12.25 12.25M12.25 3.75L3.75 12.25" />
    </svg>
  );
}

export default function ArcadeHub() {
  const shouldReduceMotion = useReducedMotion();
  const { exitArcade } = useWorldTransition();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [activeGame, setActiveGame] = useState<ArcadeGame | null>(null);
  const [aboutGame, setAboutGame] = useState<ArcadeGame | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const swipeRef = useRef({ startX: 0, dragging: false });
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const aboutButtonRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const attachGameFrame = useCallback((frame: HTMLIFrameElement | null) => {
    if (!frame?.parentElement) return;
    iframeRef.current = frame;
    // On short landscape screens shrink the whole game, keeping its internal
    // layout and pointer coordinates intact. Resize without navigating the iframe.
    const observer = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      const small = width > 0 && width < MIN_GAME_WIDTH;
      frame.style.width = small ? `${MIN_GAME_WIDTH}px` : "";
      frame.style.height = small ? `${MIN_GAME_WIDTH * 16 / 9}px` : "";
      frame.style.transform = small ? `scale(${width / MIN_GAME_WIDTH})` : "";
    });
    observer.observe(frame.parentElement);
    return () => {
      observer.disconnect();
      iframeRef.current = null;
    };
  }, []);

  const totalGames = ARCADE_GAMES.length;
  const hasMultipleGames = totalGames > 1;
  const currentGame = ARCADE_GAMES[selectedIndex] ?? ARCADE_GAMES[0];
  const prevGame = hasMultipleGames
    ? ARCADE_GAMES[(selectedIndex - 1 + totalGames) % totalGames]
    : null;
  const nextGame = hasMultipleGames
    ? ARCADE_GAMES[(selectedIndex + 1) % totalGames]
    : null;

  const stepSlide = useCallback(
    (delta: number) => {
      if (totalGames <= 1) return;
      setSlideDirection(delta > 0 ? 1 : -1);
      setSelectedIndex((prev) => (prev + delta + totalGames) % totalGames);
    },
    [totalGames],
  );

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!hasMultipleGames) return;
      if (info.offset.x < -50 || info.velocity.x < -280) {
        stepSlide(1);
      } else if (info.offset.x > 50 || info.velocity.x > 280) {
        stepSlide(-1);
      }
    },
    [hasMultipleGames, stepSlide],
  );

  const closeAbout = useCallback(() => {
    setAboutGame(null);
    aboutButtonRef.current?.focus({ preventScroll: true });
  }, []);

  const startGame = useCallback((game: ArcadeGame) => {
    setAboutGame(null);
    setIsExpanded(false);
    setActiveGame(game);
    setIframeKey((k) => k + 1);
  }, []);

  const exitGame = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setIsExpanded(false);
    setActiveGame(null);
  }, []);

  const restartGame = useCallback(() => {
    setIframeKey((k) => k + 1);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const container = stageRef.current;

    iframeRef.current?.focus({ preventScroll: true });
    if (isExpanded) {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore exit failure
        }
      }
      setIsExpanded(false);
      return;
    }

    setIsExpanded(true);
    if (container && typeof container.requestFullscreen === "function") {
      try {
        await container.requestFullscreen();
      } catch {
        // Fallback: CSS fixed full-viewport expansion stays active on mobile/unsupported browsers
      }
    }
  }, [isExpanded]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsExpanded(false);
      } else {
        setIsExpanded(true);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (aboutGame) {
          closeAbout();
          return;
        }
        if (isExpanded && !document.fullscreenElement) {
          setIsExpanded(false);
          return;
        }
        if (activeGame && !document.fullscreenElement) {
          exitGame();
        }
        return;
      }

      if (!activeGame && !aboutGame && hasMultipleGames) {
        if (event.key === "ArrowRight") stepSlide(1);
        if (event.key === "ArrowLeft") stepSlide(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [aboutGame, activeGame, closeAbout, exitGame, hasMultipleGames, isExpanded, stepSlide]);

  // Origin-verified localStorage bridge for first-party HTML5 games
  useEffect(() => {
    if (!activeGame) return;

    const storageKey = `tisee_arcade_state_${activeGame.id}`;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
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
          window.location.origin,
        );
      } else if (msgType === "save_app_states" || msgType === "save_state") {
        try {
          const serialized = JSON.stringify(data.data ?? data.state ?? {});
          if (serialized.length <= MAX_GAME_STATE_BYTES) {
            window.localStorage.setItem(storageKey, serialized);
          }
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

  return (
    <div className="font-arcade-sans relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#07060D] text-white selection:bg-amber-400/30 selection:text-amber-100">
      <ArcadeBackdrop
        paused={Boolean(activeGame)}
        accentHex={(activeGame ?? currentGame)?.accentHex}
        glowHex={(activeGame ?? currentGame)?.glowHex}
        stageWashHex={(activeGame ?? currentGame)?.stageWashHex}
      />

      {/* Minimal Floating Top Controls (Back Portal + Smart Arcade BGM Toggle) */}
      {!isExpanded && (
        <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8 sm:py-6">
          <button
            ref={backButtonRef}
            type="button"
            onClick={() => {
              if (document.fullscreenElement) {
                void document.exitFullscreen().catch(() => {});
              }
              const rect = backButtonRef.current?.getBoundingClientRect();
              exitArcade(
                rect
                  ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
                  : undefined,
              );
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#0D0B16]/70 px-3.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <BackArrowIcon />
            <span>Back to tisee.site</span>
          </button>

          <ArcadeAudioControl suspended={Boolean(activeGame)} />
        </header>
      )}

      {/* Main Stage */}
      <div
        className={cn(
          "relative z-10 mx-auto flex w-full flex-1 flex-col items-center justify-center",
          isExpanded ? "p-0" : "max-w-6xl px-4 pb-10 pt-1 sm:px-8 xl:pb-20 2xl:pb-12",
        )}
      >
        <AnimatePresence mode="wait">
          {activeGame ? (
            /* LIVE PLAYABLE GAME WINDOW (IDE-STYLE ICON CONTROLS + ZERO-CROP FULLSCREEN) */
            <motion.section
              key={`play-${activeGame.id}`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              aria-label={`Playing ${activeGame.title}`}
              className={cn(
                "flex items-center justify-center",
                isExpanded ? "fixed inset-0 z-50 h-dvh w-screen" : "w-full",
              )}
            >
              <div
                ref={stageRef}
                className={cn(
                  "flex flex-col overflow-hidden bg-[#0E0D16]",
                  isExpanded
                    ? "h-dvh w-screen rounded-none border-0"
                    : "w-fit max-w-full rounded-[1.25rem] border border-white/15 shadow-[0_32px_100px_rgba(0,0,0,0.88)]",
                )}
              >
                <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#14131E] pl-4 pr-1.5">
                  <span className="font-arcade-sans truncate text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
                    {activeGame.title}
                  </span>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={restartGame}
                      aria-label="Restart game"
                      title="Restart"
                      className="inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-md bg-transparent text-white/55 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <RestartIcon />
                    </button>

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label={isExpanded ? "Exit fullscreen" : "Enter fullscreen"}
                      title={isExpanded ? "Restore window" : "Fullscreen"}
                      className="inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-md bg-transparent text-white/55 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      {isExpanded ? <RestoreIcon /> : <ExpandIcon />}
                    </button>

                    <button
                      type="button"
                      onClick={exitGame}
                      aria-label="Close game"
                      title="Close"
                      className="inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-md bg-transparent text-white/55 transition-colors hover:bg-[#E81123] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                </div>

                {/* Keep the same iframe mounted when resizing so the game keeps its state. */}
                <div
                  className={cn(
                    "flex min-h-0 flex-col overflow-hidden bg-black",
                    isExpanded && "w-full flex-1 p-2 sm:p-3",
                  )}
                >
                  <div
                    className="relative flex min-h-0 flex-1 items-center justify-center"
                    style={isExpanded ? { containerType: "size" } : undefined}
                  >
                    <div
                      className="relative aspect-[9/16] overflow-hidden bg-black"
                      style={{
                        width: isExpanded
                          ? "min(100cqw, calc(100cqh * 9 / 16))"
                          : "min(calc(100vw - 2rem), 416px, calc((100dvh - 9.5rem) * 9 / 16))",
                      }}
                    >
                      <iframe
                        key={iframeKey}
                        ref={attachGameFrame}
                        src={activeGame.embedPath}
                        title={`${activeGame.title} HTML5 game`}
                        allow="autoplay; fullscreen"
                        onLoad={(event) => event.currentTarget.focus({ preventScroll: true })}
                        className="absolute inset-0 block h-full w-full origin-top-left border-0 bg-black"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          ) : (
            /* 5-GAME COVER-FLOW CARD SLIDER STAGE */
            <motion.section
              key="arcade-slider"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
              aria-label="Playable games"
              className="flex w-full flex-col items-center"
            >
              {/* Distinctive Solid Marquee Title */}
              <div className="mb-6 text-center sm:mb-8">
                <h1 className="font-arcade-display text-4xl tracking-[0.12em] text-[#FDE68A] [text-shadow:0_3px_0_rgba(120,53,15,0.8),0_10px_30px_rgba(245,158,11,0.34)] sm:text-6xl">
                  ARCADE
                </h1>
                <p className="mt-2 text-sm font-medium tracking-wide text-amber-100/75 sm:text-base">
                  Pick a game and jump straight in.
                </p>
              </div>

              {/* Cover-Flow Slider Row: Prev Peek + Active Card + Next Peek */}
              <div className="relative flex w-full items-center justify-center gap-4 lg:gap-5 xl:gap-8">
                {hasMultipleGames && (
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label="Previous game"
                    className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120F1C]/80 text-white/80 backdrop-blur-md transition-colors hover:border-amber-300/45 hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:inline-flex"
                  >
                    <ChevronLeftIcon />
                  </button>
                )}

                {/* Left Neighbor Peek Card (Tablet Landscape & Desktop) */}
                {prevGame && (
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label={`Switch to ${prevGame.title}`}
                    className="group hidden w-[190px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#120F1D]/65 p-2.5 opacity-50 backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-white/25 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:flex xl:w-[205px] 2xl:w-[230px]"
                  >
                    <div className="relative aspect-[9/14] w-full overflow-hidden rounded-[0.95rem] border border-white/10 bg-black">
                      <Image
                        src={prevGame.coverImage}
                        alt={prevGame.title}
                        fill
                        sizes="230px"
                        className="object-cover"
                      />
                    </div>
                    <span className="font-arcade-display mt-3 truncate text-center text-sm tracking-[0.06em] text-white/80 group-hover:text-white">
                      {prevGame.title}
                    </span>
                  </button>
                )}

                {/* Center Active Hero Game Card (Swipeable) */}
                <div className="relative flex w-[min(308px,calc(100vw-2rem))] shrink-0 justify-center sm:w-[324px]">
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    {currentGame && (
                      <motion.article
                        key={currentGame.id}
                        custom={slideDirection}
                        initial={
                          shouldReduceMotion
                            ? false
                            : { opacity: 0, x: slideDirection * 42, scale: 0.96 }
                        }
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={
                          shouldReduceMotion
                            ? undefined
                            : { opacity: 0, x: slideDirection * -42, scale: 0.96 }
                        }
                        transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
                        drag={hasMultipleGames ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onPointerDownCapture={(event) => {
                          swipeRef.current = { startX: event.clientX, dragging: false };
                        }}
                        onDragStart={() => { swipeRef.current.dragging = true; }}
                        onDragEnd={handleDragEnd}
                        onClickCapture={(event) => {
                          if (event.detail === 0) return; // keyboard activation
                          const { startX, dragging } = swipeRef.current;
                          // A quick swipe can finish before Motion's first animation frame.
                          // Otherwise onDragEnd already handles the slide change.
                          if (!dragging) {
                            const delta = event.clientX - startX;
                            if (Math.abs(delta) <= 50) return;
                            stepSlide(delta < 0 ? 1 : -1);
                          }
                          event.stopPropagation();
                        }}
                        className="group relative flex w-full flex-col overflow-hidden rounded-[1.5rem] border border-amber-200/22 bg-[#120F1D]/86 p-3 shadow-[0_30px_90px_rgba(0,0,0,0.82),0_0_52px_rgba(245,158,11,0.1)] backdrop-blur-xl transition-colors hover:border-amber-200/38"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/50 to-transparent"
                        />

                        <button
                          type="button"
                          onClick={() => startGame(currentGame)}
                          aria-label={`Start ${currentGame.title}`}
                          className="relative block aspect-[9/14] w-full cursor-pointer overflow-hidden rounded-[1.1rem] border border-white/10 bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <Image
                            src={currentGame.coverImage}
                            alt={`${currentGame.title} screenshot`}
                            draggable={false}
                            fill
                            sizes="(min-width: 640px) 324px, 88vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            priority
                          />
                        </button>

                        <div className="mt-4 px-1 pb-0.5">
                          <h2 className="font-arcade-display text-center text-xl tracking-[0.06em] text-white">
                            {currentGame.title}
                          </h2>

                          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => startGame(currentGame)}
                              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 text-sm font-bold tracking-wide text-black shadow-[0_8px_22px_rgba(245,158,11,0.28)] transition-all hover:from-amber-200 hover:to-amber-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                            >
                              <PlayIcon className="h-3.5 w-3.5" />
                              <span>Start</span>
                            </button>

                            <button
                              type="button"
                              ref={aboutButtonRef}
                              onClick={() => setAboutGame(currentGame)}
                              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-semibold tracking-wide text-white/90 transition-colors hover:border-white/30 hover:bg-white/[0.13] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                            >
                              About
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right Neighbor Peek Card (Tablet Landscape & Desktop) */}
                {nextGame && (
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label={`Switch to ${nextGame.title}`}
                    className="group hidden w-[190px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#120F1D]/65 p-2.5 opacity-50 backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-white/25 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:flex xl:w-[205px] 2xl:w-[230px]"
                  >
                    <div className="relative aspect-[9/14] w-full overflow-hidden rounded-[0.95rem] border border-white/10 bg-black">
                      <Image
                        src={nextGame.coverImage}
                        alt={nextGame.title}
                        fill
                        sizes="230px"
                        className="object-cover"
                      />
                    </div>
                    <span className="font-arcade-display mt-3 truncate text-center text-sm tracking-[0.06em] text-white/80 group-hover:text-white">
                      {nextGame.title}
                    </span>
                  </button>
                )}

                {hasMultipleGames && (
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next game"
                    className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120F1C]/80 text-white/80 backdrop-blur-md transition-colors hover:border-amber-300/45 hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:inline-flex"
                  >
                    <ChevronRightIcon />
                  </button>
                )}
              </div>

              {/* Slider Controls & Indicators (Mobile prev/next buttons + clean progress pills) */}
              {hasMultipleGames && (
                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label="Previous game"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120F1C]/80 text-white/80 backdrop-blur-md transition-colors hover:border-amber-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:hidden"
                  >
                    <ChevronLeftIcon />
                  </button>

                  <div className="flex items-center gap-2" role="tablist" aria-label="Choose game">
                    {ARCADE_GAMES.map((game, idx) => (
                      <button
                        key={game.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === selectedIndex}
                        aria-label={`Select ${game.title}`}
                        onClick={() => {
                          setSlideDirection(idx > selectedIndex ? 1 : -1);
                          setSelectedIndex(idx);
                        }}
                        className={cn(
                          "h-2 cursor-pointer rounded-full transition-all",
                          idx === selectedIndex
                            ? "w-7 bg-amber-400"
                            : "w-2 bg-white/25 hover:bg-white/45",
                        )}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next game"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120F1C]/80 text-white/80 backdrop-blur-md transition-colors hover:border-amber-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:hidden"
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
              )}

              {/* Mobile & Tablet inline Cool Bit below the game card */}
              {currentGame && (
                <ArcadeBit
                  key={`mobile-${currentGame.id}`}
                  game={currentGame}
                  placement="mobile-inline"
                  hidden={Boolean(activeGame || aboutGame)}
                />
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Viewport-Anchored Cool Bit Arcade Host (Bubble cleanly to the RIGHT) */}
      {currentGame && (
        <ArcadeBit
          key={`desktop-${currentGame.id}`}
          game={currentGame}
          placement="desktop-corner"
          hidden={Boolean(activeGame || aboutGame)}
        />
      )}

      {/* IN-PAGE ABOUT MODAL POPUP */}
      <AnimatePresence>
        {aboutGame && (
          <motion.div
            key="about-backdrop"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            onClick={closeAbout}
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
              onKeyDown={(event) => {
                if (event.key !== "Tab") return;
                const buttons = event.currentTarget.querySelectorAll("button");
                const first = buttons[0];
                const last = buttons[buttons.length - 1];
                if (event.target === (event.shiftKey ? first : last)) {
                  event.preventDefault();
                  (event.shiftKey ? last : first).focus();
                }
              }}
              className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-amber-200/20 bg-[#12101C]/95 p-6 text-white shadow-[0_28px_80px_rgba(0,0,0,0.82)] backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                    About Game
                  </p>
                  <h2
                    id="about-game-title"
                    className="font-arcade-display mt-1 text-2xl tracking-[0.06em] text-white"
                  >
                    {aboutGame.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeAbout}
                  autoFocus
                  aria-label="Close about dialog"
                  title="Close"
                  className="inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-md bg-transparent text-white/55 transition-colors hover:bg-[#E81123] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm leading-relaxed">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    Description
                  </h3>
                  <p className="mt-1.5 text-white/85">{aboutGame.description}</p>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    How to Play
                  </h3>
                  <p className="mt-1.5 text-white/85">{aboutGame.howToPlay}</p>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    Tech Stack
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {aboutGame.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-white/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => startGame(aboutGame)}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 px-5 text-sm font-bold tracking-wide text-black transition-all hover:from-amber-200 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <PlayIcon className="h-3.5 w-3.5" />
                  <span>Start Game</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
