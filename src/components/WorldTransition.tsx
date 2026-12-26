"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface TransitionOrigin {
  x: number;
  y: number;
}

type TransitionMode = "to-arcade" | "to-site";
type TransitionPhase = "idle" | "covering" | "revealing";

interface TransitionState {
  mode: TransitionMode;
  phase: TransitionPhase;
  origin: TransitionOrigin;
  maxRadius: number;
  targetPath: string;
}

const ARCADE_PORTAL_EASE: [number, number, number, number] = [0.35, 0.05, 0.2, 1];
const SITE_PORTAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface WorldTransitionContextValue {
  enterArcade: (origin?: TransitionOrigin) => void;
  exitArcade: (origin?: TransitionOrigin) => void;
  isTransitioning: boolean;
}

const WorldTransitionContext = createContext<WorldTransitionContextValue>({
  enterArcade: () => {},
  exitArcade: () => {},
  isTransitioning: false,
});

export function useWorldTransition() {
  return useContext(WorldTransitionContext);
}

export function WorldTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [state, setState] = useState<TransitionState | null>(null);
  const isTransitioningRef = useRef(false);
  const navTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  // Prefetch / only while inside /play; /play is prefetched on Bit hover/focus to protect homepage LCP
  useEffect(() => {
    if (pathname === "/play") {
      router.prefetch("/");
    }
  }, [pathname, router]);

  const activeMode = state?.mode ?? null;
  const activePhase = state?.phase ?? "idle";
  const activeTargetPath = state?.targetPath ?? "";

  // Transition from covering -> revealing once the target route mounts
  useEffect(() => {
    if (activePhase !== "covering" || pathname !== activeTargetPath) return;

    const holdMs = activeMode === "to-arcade" ? 420 : 120;
    const timer = window.setTimeout(() => {
      setState((curr) => (curr ? { ...curr, phase: "revealing" } : null));
    }, holdMs);

    return () => window.clearTimeout(timer);
  }, [activeMode, activePhase, activeTargetPath, pathname]);

  // Unmount portal overlay cleanly right after the reveal fade finishes
  useEffect(() => {
    if (activePhase !== "revealing") return;

    const fadeMs = activeMode === "to-arcade" ? 580 : 340;
    const timer = window.setTimeout(() => {
      clearTimers();
      isTransitioningRef.current = false;
      setState(null);
    }, fadeMs);

    return () => window.clearTimeout(timer);
  }, [activeMode, activePhase, clearTimers]);

  useEffect(() => {
    return () => {
      isTransitioningRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const startTransition = useCallback(
    (mode: TransitionMode, targetPath: string, origin?: TransitionOrigin) => {
      if (pathname === targetPath || isTransitioningRef.current) return;

      if (shouldReduceMotion) {
        router.push(targetPath);
        return;
      }

      clearTimers();
      isTransitioningRef.current = true;

      const resolvedOrigin: TransitionOrigin =
        origin ??
        (mode === "to-arcade"
          ? { x: 56, y: Math.max(80, window.innerHeight - 56) }
          : { x: 96, y: 42 });

      const maxDx = Math.max(resolvedOrigin.x, window.innerWidth - resolvedOrigin.x);
      const maxDy = Math.max(resolvedOrigin.y, window.innerHeight - resolvedOrigin.y);
      const maxRadius = Math.ceil(Math.hypot(maxDx, maxDy) + 40);

      setState({
        mode,
        phase: "covering",
        origin: resolvedOrigin,
        maxRadius,
        targetPath,
      });

      const navDelayMs = mode === "to-arcade" ? 940 : 360;
      navTimerRef.current = window.setTimeout(() => {
        router.push(targetPath);
      }, navDelayMs);

      const failsafeMs = mode === "to-arcade" ? 3500 : 1800;
      failsafeTimerRef.current = window.setTimeout(() => {
        isTransitioningRef.current = false;
        setState(null);
      }, failsafeMs);
    },
    [clearTimers, pathname, router, shouldReduceMotion],
  );

  const enterArcade = useCallback(
    (origin?: TransitionOrigin) => startTransition("to-arcade", "/play", origin),
    [startTransition],
  );

  const exitArcade = useCallback(
    (origin?: TransitionOrigin) => startTransition("to-site", "/", origin),
    [startTransition],
  );

  const isToArcade = state?.mode === "to-arcade";

  return (
    <WorldTransitionContext.Provider
      value={{
        enterArcade,
        exitArcade,
        isTransitioning: state !== null,
      }}
    >
      {children}

      <AnimatePresence>
        {state && (
          <motion.div
            key={`${state.mode}-${state.targetPath}`}
            aria-hidden="true"
            className={
              state.phase === "revealing"
                ? "pointer-events-none fixed inset-0 z-[100] overflow-hidden"
                : "pointer-events-auto fixed inset-0 z-[100] overflow-hidden"
            }
            initial={{ opacity: 1 }}
            animate={{ opacity: state.phase === "revealing" ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: isToArcade ? 0.55 : 0.32,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* Expanding circular world portal from exact click origin */}
            <motion.div
              className={
                isToArcade
                  ? "absolute inset-0 flex items-center justify-center bg-[#080711]"
                  : "absolute inset-0 flex items-center justify-center bg-white"
              }
              initial={{
                clipPath: `circle(0px at ${state.origin.x}px ${state.origin.y}px)`,
              }}
              animate={{
                clipPath: isToArcade
                  ? `circle(${state.maxRadius}px at ${state.origin.x}px ${state.origin.y}px)`
                  : `circle(155vmax at ${state.origin.x}px ${state.origin.y}px)`,
              }}
              transition={{
                duration: isToArcade ? 1.05 : 0.44,
                ease: isToArcade ? ARCADE_PORTAL_EASE : SITE_PORTAL_EASE,
              }}
            >
              {/* Center pulse inside the dark portal when warping into Arcade */}
              {isToArcade ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: state.phase === "covering" ? 1 : 0,
                    scale: state.phase === "covering" ? 1 : 1.06,
                  }}
                  transition={{
                    duration: state.phase === "covering" ? 0.48 : 0.32,
                    delay: state.phase === "covering" ? 0.38 : 0,
                    ease: "easeOut",
                  }}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span className="font-arcade-display text-3xl tracking-[0.16em] text-[#FDE68A] [text-shadow:0_3px_0_rgba(120,53,15,0.85),0_8px_28px_rgba(245,158,11,0.35)] sm:text-5xl">
                    ARCADE
                  </span>
                  <span className="font-arcade-sans text-xs font-medium uppercase tracking-[0.26em] text-amber-100/60">
                    Entering arcade
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{
                    opacity: state.phase === "covering" ? 1 : 0,
                    scale: state.phase === "covering" ? 1 : 1.03,
                  }}
                  transition={{ duration: 0.2, delay: 0.1, ease: "easeOut" }}
                  className="font-mono text-xs font-medium uppercase tracking-[0.24em] text-zinc-500"
                >
                  tisee.site
                </motion.div>
              )}
            </motion.div>

            {/* Razor-sharp golden wave lines synced to the opening Arcade portal */}
            {isToArcade ? (
              <svg
                className="pointer-events-none fixed inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* Soft amber halo riding the exact leading edge of the dark portal */}
                <motion.circle
                  cx={state.origin.x}
                  cy={state.origin.y}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={10}
                  initial={{ r: 0, opacity: 0 }}
                  animate={{ r: state.maxRadius, opacity: [0, 0.24, 0.18, 0] }}
                  transition={{
                    r: { duration: 1.05, ease: ARCADE_PORTAL_EASE },
                    opacity: { duration: 1.05, times: [0, 0.12, 0.8, 1], ease: "linear" },
                  }}
                />
                {/* Primary crisp golden line locked 1:1 to the dark portal opening edge */}
                <motion.circle
                  cx={state.origin.x}
                  cy={state.origin.y}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={2.5}
                  initial={{ r: 0, opacity: 0.95 }}
                  animate={{ r: state.maxRadius, opacity: [0.95, 0.95, 0.78, 0] }}
                  transition={{
                    r: { duration: 1.05, ease: ARCADE_PORTAL_EASE },
                    opacity: { duration: 1.05, times: [0, 0.2, 0.82, 1], ease: "linear" },
                  }}
                />
                {/* Secondary trailing golden line sweeping across the dark portal */}
                <motion.circle
                  cx={state.origin.x}
                  cy={state.origin.y}
                  fill="none"
                  stroke="#FCD34D"
                  strokeWidth={1.5}
                  initial={{ r: 0, opacity: 0 }}
                  animate={{ r: state.maxRadius, opacity: [0, 0.8, 0.55, 0] }}
                  transition={{
                    r: { duration: 1.12, delay: 0.16, ease: ARCADE_PORTAL_EASE },
                    opacity: {
                      duration: 1.12,
                      delay: 0.16,
                      times: [0, 0.16, 0.78, 1],
                      ease: "linear",
                    },
                  }}
                />
                {/* Delicate third echo line completing the opening ripple */}
                <motion.circle
                  cx={state.origin.x}
                  cy={state.origin.y}
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth={1}
                  initial={{ r: 0, opacity: 0 }}
                  animate={{ r: state.maxRadius, opacity: [0, 0.45, 0.26, 0] }}
                  transition={{
                    r: { duration: 1.18, delay: 0.3, ease: ARCADE_PORTAL_EASE },
                    opacity: {
                      duration: 1.18,
                      delay: 0.3,
                      times: [0, 0.16, 0.75, 1],
                      ease: "linear",
                    },
                  }}
                />
              </svg>
            ) : (
              /* Snappy subtle shockwave ring when returning to tisee.site */
              <motion.span
                className="pointer-events-none fixed rounded-full border border-zinc-900/20"
                style={{
                  left: state.origin.x,
                  top: state.origin.y,
                  width: 48,
                  height: 48,
                  marginLeft: -24,
                  marginTop: -24,
                }}
                initial={{ scale: 0.45, opacity: 0.9 }}
                animate={{ scale: 18, opacity: 0 }}
                transition={{
                  duration: 0.52,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </WorldTransitionContext.Provider>
  );
}
