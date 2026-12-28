"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";

interface TransitionOrigin {
  x: number;
  y: number;
}

type TransitionMode = "to-arcade" | "to-site";
type TransitionPhase = "idle" | "covering" | "revealing";

interface TransitionState {
  id: number;
  mode: TransitionMode;
  phase: TransitionPhase;
  origin: TransitionOrigin;
  portalScale: number;
  targetPath: string;
}

interface WorldTransitionContextValue {
  enterArcade: (origin?: TransitionOrigin) => void;
  exitArcade: (origin?: TransitionOrigin) => void;
  isTransitioning: boolean;
}

const PORTAL_BASE_SIZE = 512;
const PORTAL_BASE_RADIUS = PORTAL_BASE_SIZE / 2;

const ARCADE_PORTAL_EASE = "cubic-bezier(0.32, 0.04, 0.18, 1)";
const SITE_PORTAL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FADE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const WorldTransitionContext = createContext<WorldTransitionContextValue>({
  enterArcade: () => {},
  exitArcade: () => {},
  isTransitioning: false,
});

export function useWorldTransition() {
  return useContext(WorldTransitionContext);
}

interface PortalOverlayProps {
  state: TransitionState;
}

function PortalOverlay({ state }: PortalOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const ring3Ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const isToArcade = state.mode === "to-arcade";
  const left = state.origin.x - PORTAL_BASE_RADIUS;
  const top = state.origin.y - PORTAL_BASE_RADIUS;

  // Start all covering animations synchronously before first paint using pure GPU-composited
  // transform (scale3d) + opacity via Web Animations API so they run off the main thread.
  useLayoutEffect(() => {
    const animations: Animation[] = [];
    const endScale = `scale3d(${state.portalScale.toFixed(4)}, ${state.portalScale.toFixed(4)}, 1)`;
    const startScale = "scale3d(0.01, 0.01, 1)";

    if (discRef.current) {
      animations.push(
        discRef.current.animate(
          [{ transform: startScale }, { transform: endScale }],
          {
            duration: isToArcade ? 950 : 420,
            easing: isToArcade ? ARCADE_PORTAL_EASE : SITE_PORTAL_EASE,
            fill: "forwards",
          },
        ),
      );
    }

    if (isToArcade) {
      if (ring1Ref.current) {
        animations.push(
          ring1Ref.current.animate(
            [
              { transform: startScale, opacity: 0.95, offset: 0 },
              { opacity: 0.95, offset: 0.25 },
              { opacity: 0.78, offset: 0.82 },
              { transform: endScale, opacity: 0, offset: 1 },
            ],
            {
              duration: 950,
              easing: ARCADE_PORTAL_EASE,
              fill: "forwards",
            },
          ),
        );
      }

      if (ring2Ref.current) {
        animations.push(
          ring2Ref.current.animate(
            [
              { transform: startScale, opacity: 0, offset: 0 },
              { opacity: 0.8, offset: 0.16 },
              { opacity: 0.52, offset: 0.78 },
              { transform: endScale, opacity: 0, offset: 1 },
            ],
            {
              duration: 980,
              delay: 140,
              easing: ARCADE_PORTAL_EASE,
              fill: "both",
            },
          ),
        );
      }

      if (ring3Ref.current) {
        animations.push(
          ring3Ref.current.animate(
            [
              { transform: startScale, opacity: 0, offset: 0 },
              { opacity: 0.44, offset: 0.16 },
              { opacity: 0.22, offset: 0.75 },
              { transform: endScale, opacity: 0, offset: 1 },
            ],
            {
              duration: 1020,
              delay: 260,
              easing: ARCADE_PORTAL_EASE,
              fill: "both",
            },
          ),
        );
      }

      if (labelRef.current) {
        animations.push(
          labelRef.current.animate(
            [
              { opacity: 0, transform: "scale3d(0.92, 0.92, 1)" },
              { opacity: 1, transform: "scale3d(1, 1, 1)" },
            ],
            {
              duration: 420,
              delay: 340,
              easing: FADE_EASE,
              fill: "both",
            },
          ),
        );
      }
    } else {
      if (ring1Ref.current) {
        animations.push(
          ring1Ref.current.animate(
            [
              { transform: startScale, opacity: 0.85, offset: 0 },
              { transform: endScale, opacity: 0, offset: 1 },
            ],
            {
              duration: 480,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "forwards",
            },
          ),
        );
      }

      if (labelRef.current) {
        animations.push(
          labelRef.current.animate(
            [
              { opacity: 0, transform: "scale3d(0.95, 0.95, 1)" },
              { opacity: 1, transform: "scale3d(1, 1, 1)" },
            ],
            {
              duration: 200,
              delay: 100,
              easing: "ease-out",
              fill: "forwards",
            },
          ),
        );
      }
    }

    return () => {
      animations.forEach((anim) => anim.cancel());
    };
  }, [state.id, state.portalScale, isToArcade]);

  // Smooth compositor-thread opacity reveal once the target route is ready
  useEffect(() => {
    if (state.phase !== "revealing") return;

    const animations: Animation[] = [];
    const duration = isToArcade ? 460 : 300;

    if (labelRef.current) {
      animations.push(
        labelRef.current.animate(
          [
            { opacity: 1, transform: "scale3d(1, 1, 1)" },
            { opacity: 0, transform: "scale3d(1.04, 1.04, 1)" },
          ],
          {
            duration: Math.round(duration * 0.65),
            easing: "ease-out",
            fill: "forwards",
          },
        ),
      );
    }

    if (rootRef.current) {
      animations.push(
        rootRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration,
          easing: FADE_EASE,
          fill: "forwards",
        }),
      );
    }

    return () => {
      animations.forEach((anim) => anim.cancel());
    };
  }, [state.phase, isToArcade]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={
        state.phase === "revealing"
          ? "pointer-events-none fixed inset-0 z-[100] overflow-hidden will-change-[opacity] [contain:strict]"
          : "pointer-events-auto fixed inset-0 z-[100] overflow-hidden will-change-[opacity] [contain:strict]"
      }
    >
      {/* Solid GPU-composited circular portal disc */}
      <div
        ref={discRef}
        className={
          isToArcade
            ? "fixed rounded-full bg-[#080711] will-change-transform [backface-visibility:hidden]"
            : "fixed rounded-full bg-white will-change-transform [backface-visibility:hidden]"
        }
        style={{
          left,
          top,
          width: PORTAL_BASE_SIZE,
          height: PORTAL_BASE_SIZE,
          transform: "scale3d(0.01, 0.01, 1)",
        }}
      />

      {/* Primary golden beam + soft amber halo (static 512x512 SVG rasterized once on GPU) */}
      <div
        ref={ring1Ref}
        className="pointer-events-none fixed will-change-[transform,opacity] [backface-visibility:hidden]"
        style={{
          left,
          top,
          width: PORTAL_BASE_SIZE,
          height: PORTAL_BASE_SIZE,
          transform: "scale3d(0.01, 0.01, 1)",
          opacity: 0,
        }}
      >
        <svg
          width={PORTAL_BASE_SIZE}
          height={PORTAL_BASE_SIZE}
          viewBox="0 0 512 512"
          fill="none"
          aria-hidden="true"
        >
          {isToArcade ? (
            <>
              <circle
                cx="256"
                cy="256"
                r="252"
                stroke="#F59E0B"
                strokeOpacity="0.24"
                strokeWidth="4.5"
              />
              <circle
                cx="256"
                cy="256"
                r="252"
                stroke="#FDE68A"
                strokeWidth="1.2"
              />
            </>
          ) : (
            <circle
              cx="256"
              cy="256"
              r="252"
              stroke="#18181B"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
          )}
        </svg>
      </div>

      {/* Secondary & third trailing golden lines for Arcade entry */}
      {isToArcade && (
        <>
          <div
            ref={ring2Ref}
            className="pointer-events-none fixed will-change-[transform,opacity] [backface-visibility:hidden]"
            style={{
              left,
              top,
              width: PORTAL_BASE_SIZE,
              height: PORTAL_BASE_SIZE,
              transform: "scale3d(0.01, 0.01, 1)",
              opacity: 0,
            }}
          >
            <svg
              width={PORTAL_BASE_SIZE}
              height={PORTAL_BASE_SIZE}
              viewBox="0 0 512 512"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="256"
                cy="256"
                r="252"
                stroke="#FCD34D"
                strokeWidth="0.9"
              />
            </svg>
          </div>

          <div
            ref={ring3Ref}
            className="pointer-events-none fixed will-change-[transform,opacity] [backface-visibility:hidden]"
            style={{
              left,
              top,
              width: PORTAL_BASE_SIZE,
              height: PORTAL_BASE_SIZE,
              transform: "scale3d(0.01, 0.01, 1)",
              opacity: 0,
            }}
          >
            <svg
              width={PORTAL_BASE_SIZE}
              height={PORTAL_BASE_SIZE}
              viewBox="0 0 512 512"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="256"
                cy="256"
                r="252"
                stroke="#FDE68A"
                strokeWidth="0.65"
              />
            </svg>
          </div>
        </>
      )}

      {/* Centered portal title */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div
          ref={labelRef}
          className="will-change-[transform,opacity]"
          style={{ opacity: 0 }}
        >
          {isToArcade ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="font-arcade-display text-3xl tracking-[0.16em] text-[#FDE68A] [text-shadow:0_3px_0_rgba(120,53,15,0.85),0_8px_28px_rgba(245,158,11,0.35)] sm:text-5xl">
                ARCADE
              </span>
              <span className="font-arcade-sans text-xs font-medium uppercase tracking-[0.26em] text-amber-100/60">
                Entering arcade
              </span>
            </div>
          ) : (
            <div className="font-mono text-xs font-medium uppercase tracking-[0.24em] text-zinc-500">
              tisee.site
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function WorldTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [state, setState] = useState<TransitionState | null>(null);
  const isTransitioningRef = useRef(false);
  const nextIdRef = useRef(1);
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

  // Transition from covering -> revealing once the target route mounts and settles
  useEffect(() => {
    if (activePhase !== "covering" || pathname !== activeTargetPath) return;

    const holdMs = activeMode === "to-arcade" ? 380 : 100;
    const timer = window.setTimeout(() => {
      // Reveal also enables pointer events on the destination. Accept a return
      // trip immediately, even while the previous overlay is fading out.
      clearTimers();
      isTransitioningRef.current = false;
      setState((curr) => (curr ? { ...curr, phase: "revealing" } : null));
    }, holdMs);

    return () => window.clearTimeout(timer);
  }, [activeMode, activePhase, activeTargetPath, clearTimers, pathname]);

  // Unmount portal overlay cleanly right after the reveal fade finishes
  useEffect(() => {
    if (activePhase !== "revealing") return;

    const fadeMs = activeMode === "to-arcade" ? 490 : 320;
    const timer = window.setTimeout(() => {
      setState((curr) => (curr?.phase === "revealing" ? null : curr));
    }, fadeMs);

    return () => window.clearTimeout(timer);
  }, [activeMode, activePhase]);

  useEffect(() => {
    return () => {
      isTransitioningRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const startTransition = useCallback(
    (mode: TransitionMode, targetPath: string, origin?: TransitionOrigin) => {
      if (pathname === targetPath || isTransitioningRef.current) return;

      if (shouldReduceMotion || typeof Element.prototype.animate !== "function") {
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
      const maxRadius = Math.ceil(Math.hypot(maxDx, maxDy) + 96);
      const portalScale = Math.max(1, maxRadius / PORTAL_BASE_RADIUS);

      const id = nextIdRef.current;
      nextIdRef.current += 1;

      setState({
        id,
        mode,
        phase: "covering",
        origin: resolvedOrigin,
        portalScale,
        targetPath,
      });

      // Push /play AFTER the 950ms dark portal fully seals the viewport so route mount
      // never competes with the opening sweep frames.
      const navDelayMs = mode === "to-arcade" ? 980 : 360;
      navTimerRef.current = window.setTimeout(() => {
        router.push(targetPath);
      }, navDelayMs);

      const failsafeMs = mode === "to-arcade" ? 3600 : 1800;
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

  return (
    <WorldTransitionContext.Provider
      value={{
        enterArcade,
        exitArcade,
        isTransitioning: state !== null,
      }}
    >
      {children}
      {state && <PortalOverlay key={state.id} state={state} />}
    </WorldTransitionContext.Provider>
  );
}
