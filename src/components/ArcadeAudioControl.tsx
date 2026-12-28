"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

interface ArcadeAudioControlProps {
  /** Pauses lobby BGM automatically while an embedded game is active */
  suspended?: boolean;
}

const STORAGE_KEY = "tisee_arcade_bgm_muted";
const TARGET_VOLUME = 0.24;

let sessionMute: boolean | undefined;
const muteListeners = new Set<() => void>();

function subscribeMute(callback: () => void) {
  muteListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      sessionMute = undefined;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    muteListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getMuteSnapshot(): boolean {
  if (sessionMute !== undefined) return sessionMute;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getMuteServerSnapshot(): boolean {
  return false;
}

function writeStoredMute(nextMuted: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, nextMuted ? "1" : "0");
    sessionMute = undefined;
  } catch {
    // Private browsing or a full quota should not disable the mute button.
    sessionMute = nextMuted;
  }
  muteListeners.forEach((listener) => listener());
}

function SpeakerOnIcon() {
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
      <path d="M2.5 6h2.6L8.5 3.2v9.6L5.1 10H2.5a.8.8 0 0 1-.8-.8V6.8a.8.8 0 0 1 .8-.8Z" />
      <path d="M11 5.6a3.4 3.4 0 0 1 0 4.8" />
      <path d="M12.9 3.8a5.9 5.9 0 0 1 0 8.4" />
    </svg>
  );
}

function SpeakerOffIcon() {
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
      <path d="M2.5 6h2.6L8.5 3.2v9.6L5.1 10H2.5a.8.8 0 0 1-.8-.8V6.8a.8.8 0 0 1 .8-.8Z" />
      <path d="M11 6l3.5 4M14.5 6L11 10" />
    </svg>
  );
}

export default function ArcadeAudioControl({ suspended = false }: ArcadeAudioControlProps) {
  const muted = useSyncExternalStore(
    subscribeMute,
    getMuteSnapshot,
    getMuteServerSnapshot,
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRafRef = useRef<number | null>(null);
  const mutedRef = useRef(muted);
  const suspendedRef = useRef(suspended);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  const stopFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, to: number, durationMs: number, onComplete?: () => void) => {
      stopFade();

      const from = audio.volume;
      if (durationMs <= 0 || Math.abs(to - from) < 0.005) {
        audio.volume = Math.max(0, Math.min(1, to));
        onComplete?.();
        return;
      }

      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * progress));
        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onComplete?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [stopFade],
  );

  const tryPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || mutedRef.current || suspendedRef.current || document.hidden) return false;

    try {
      if (audio.paused) {
        audio.volume = 0;
        await audio.play();
      }
      if (audioRef.current !== audio || mutedRef.current || suspendedRef.current || document.hidden) {
        audio.pause();
        return false;
      }
      rampVolume(audio, TARGET_VOLUME, 420);
      return true;
    } catch {
      // Browser autoplay policy blocked direct URL open; will unlock on first user gesture
      return false;
    }
  }, [rampVolume]);

  const fadeOutAndPause = useCallback(
    (durationMs = 220) => {
      const audio = audioRef.current;
      if (!audio || audio.paused) return;
      rampVolume(audio, 0, durationMs, () => {
        audio.pause();
      });
    },
    [rampVolume],
  );

  useEffect(() => {
    if (muted || suspended) {
      fadeOutAndPause(200);
      return;
    }

    let disposed = false;
    let unlockAttached = false;

    const handleFirstGesture = () => {
      if (mutedRef.current || suspendedRef.current) return;
      void tryPlay().then((started) => {
        if (started && unlockAttached) {
          unlockAttached = false;
          window.removeEventListener("pointerdown", handleFirstGesture);
          window.removeEventListener("keydown", handleFirstGesture);
        }
      });
    };

    void tryPlay().then((started) => {
      if (!disposed && !started && !mutedRef.current && !suspendedRef.current) {
        unlockAttached = true;
        window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
        window.addEventListener("keydown", handleFirstGesture, { passive: true });
      }
    });

    return () => {
      disposed = true;
      if (unlockAttached) {
        window.removeEventListener("pointerdown", handleFirstGesture);
        window.removeEventListener("keydown", handleFirstGesture);
      }
    };
  }, [muted, suspended, tryPlay, fadeOutAndPause]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Background tabs can freeze animation frames before a fade completes.
        fadeOutAndPause(0);
      } else if (!mutedRef.current && !suspendedRef.current) {
        void tryPlay();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopFade();
    };
  }, [fadeOutAndPause, stopFade, tryPlay]);

  const toggleMute = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    writeStoredMute(nextMuted);

    if (nextMuted) {
      fadeOutAndPause(160);
    } else if (!suspended) {
      void tryPlay();
    }
  };

  const activeVisual = !muted && isPlaying && !suspended;

  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="auto"
        aria-hidden="true"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source src="/audio/arcade-bgm.ogg" type="audio/ogg" />
        <source src="/audio/arcade-bgm.mp3" type="audio/mpeg" />
      </audio>

      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={activeVisual}
        aria-label={muted ? "Unmute arcade music" : "Mute arcade music"}
        title={muted ? "Turn on arcade music" : "Mute arcade music"}
        className={cn(
          "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-medium tracking-wide backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
          activeVisual
            ? "border-amber-300/35 bg-amber-400/12 text-amber-100 hover:border-amber-300/55 hover:bg-amber-400/20"
            : "border-white/15 bg-[#0D0B16]/70 text-white/75 hover:border-white/30 hover:bg-white/12 hover:text-white",
        )}
      >
        {muted ? <SpeakerOffIcon /> : <SpeakerOnIcon />}
        <span>{muted ? "Muted" : activeVisual ? "BGM On" : "Music"}</span>
      </button>
    </>
  );
}
