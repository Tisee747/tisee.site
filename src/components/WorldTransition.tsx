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
  targetPath: string;
}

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

  // Prefetch opposite world route so portal transition never stalls
  useEffect(() => {
    if (pathname === "/play") {
      router.prefetch("/");
    } else {
      router.prefetch("/play");
    }
  }, [pathname, router]);

  const activePhase = state?.phase ?? "idle";
  const activeTargetPath = state?.targetPath ?? "";

  // Transition from covering -> revealing once the target route mounts
  useEffect(() => {
    if (activePhase !== "covering" || pathname !== activeTargetPath) return;

    const timer = window.setTimeout(() => {
      setState((curr) => (curr ? { ...curr, phase: "revealing" } : null));
    }, 120);

    return () => window.clearTimeout(timer);
  }, [activePhase, activeTargetPath, pathname]);

  // Unmount portal overlay cleanly right after the reveal fade finishes
  useEffect(() => {
    if (activePhase !== "revealing") return;

    const timer = window.setTimeout(() => {
      setState(null);
    }, 340);

    return () => window.clearTimeout(timer);
  }, [activePhase]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startTransition = useCallback(
    (mode: TransitionMode, targetPath: string, origin?: TransitionOrigin) => {
      if (pathname === targetPath) return;

      if (shouldReduceMotion) {
        router.push(targetPath);
        return;
      }

      clearTimers();

      const fallbackOrigin: TransitionOrigin =
        mode === "to-arcade"
          ? { x: 56, y: Math.max(80, window.innerHeight - 56) }
          : { x: 96, y: 42 };

      setState({
        mode,
        phase: "covering",
        origin: origin ?? fallbackOrigin,
        targetPath,
      });

      // Push route right as the expanding portal covers the viewport
      navTimerRef.current = window.setTimeout(() => {
        router.push(targetPath);
      }, 360);

      // Safety fallback: never allow the overlay to linger if navigation stalls
      failsafeTimerRef.current = window.setTimeout(() => {
        setState(null);
      }, 1800);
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
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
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
                clipPath: `circle(155vmax at ${state.origin.x}px ${state.origin.y}px)`,
              }}
              transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Subtle center pulse inside the dark portal when warping into Arcade */}
              {isToArcade ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: state.phase === "covering" ? 1 : 0,
                    scale: state.phase === "covering" ? 1 : 1.06,
                  }}
                  transition={{ duration: 0.22, delay: 0.14, ease: "easeOut" }}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span className="font-arcade-display text-3xl tracking-[0.16em] text-[#FDE68A] [text-shadow:0_3px_0_rgba(120,53,15,0.85),0_8px_28px_rgba(245,158,11,0.35)] sm:text-5xl">
                    ARCADE
                  </span>
                  <span className="font-arcade-sans text-xs font-medium uppercase tracking-[0.26em] text-amber-100/60">
                    Loading cabinet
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

            {/* Crisp shockwave ring bursting from Bit / Back button */}
            <motion.span
              className={
                isToArcade
                  ? "pointer-events-none fixed rounded-full border-2 border-amber-300/80 shadow-[0_0_24px_rgba(251,191,36,0.55)]"
                  : "pointer-events-none fixed rounded-full border border-zinc-900/20"
              }
              style={{
                left: state.origin.x,
                top: state.origin.y,
                width: 48,
                height: 48,
                marginLeft: -24,
                marginTop: -24,
              }}
              initial={{ scale: 0.5, opacity: 0.95 }}
              animate={{ scale: 18, opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </WorldTransitionContext.Provider>
  );
}
