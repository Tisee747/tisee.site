"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PLAYABLE_GENRES,
  TAG_OR_FLAG_CASES,
  type ModerationAction,
  type PlayableGenre,
  type TagOrFlagCase,
} from "@/data/contentOpsData";
import { PixelBadgeArt } from "@/components/PixelSprites";
import { cn } from "@/lib/utils";

type GamePhase = "ready" | "playing" | "summary";
type GameMode = "timed" | "untimed";

interface DecisionRecord {
  item: TagOrFlagCase;
  pickedGenre: PlayableGenre;
  pickedAction: ModerationAction;
  genreCorrect: boolean;
  actionCorrect: boolean;
  elapsedSec: number;
}

const ACTION_META: Record<
  ModerationAction,
  { label: string; short: string; keycap: string; stamp: string; badgeClass: string }
> = {
  approve: {
    label: "Approve",
    short: "Approve",
    keycap: "A",
    stamp: "APPROVED",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  fix_metadata: {
    label: "Fix Metadata",
    short: "Fix Meta",
    keycap: "M",
    stamp: "META FIXED",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  flag: {
    label: "Flag / Escalate",
    short: "Flag",
    keycap: "F",
    stamp: "FLAGGED",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
};

function playMicroTone(
  audioCtxRef: React.MutableRefObject<AudioContext | null>,
  enabled: boolean,
  type: "tap" | "good" | "miss" | "finish",
) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === "tap") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
      return;
    }

    if (type === "good") {
      osc.type = "square";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.06);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (type === "miss") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.14);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.08);
    osc.frequency.setValueAtTime(783.99, now + 0.16);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  } catch {
    // Audio playback is purely optional micro-feedback
  }
}

export default function TagOrFlagGame() {
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [mode, setMode] = useState<GameMode>("timed");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedGenre, setSelectedGenre] = useState<PlayableGenre>(
    TAG_OR_FLAG_CASES[0].submittedGenre,
  );
  const [records, setRecords] = useState<DecisionRecord[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<{
    record: DecisionRecord;
    perfect: boolean;
  } | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(true);

  const cardStartedAtRef = useRef<number>(0);
  const advanceTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const currentCase = TAG_OR_FLAG_CASES[currentIdx];

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const finishShift = useCallback(() => {
    clearAdvanceTimer();
    setFeedback(null);
    setPhase("summary");
    playMicroTone(audioCtxRef, sfxEnabled, "finish");
  }, [clearAdvanceTimer, sfxEnabled]);

  const startShift = useCallback(
    (chosenMode: GameMode = mode) => {
      clearAdvanceTimer();
      setMode(chosenMode);
      setPhase("playing");
      setCurrentIdx(0);
      setTimeLeft(60);
      setSelectedGenre(TAG_OR_FLAG_CASES[0].submittedGenre);
      setRecords([]);
      setStreak(0);
      setBestStreak(0);
      setFeedback(null);
      setCopiedSummary(false);
      cardStartedAtRef.current = Date.now();
      playMicroTone(audioCtxRef, sfxEnabled, "tap");
    },
    [clearAdvanceTimer, mode, sfxEnabled],
  );

  const moveToNextCase = useCallback(() => {
    clearAdvanceTimer();
    const nextIdx = currentIdx + 1;
    if (nextIdx >= TAG_OR_FLAG_CASES.length) {
      finishShift();
      return;
    }
    setFeedback(null);
    setCurrentIdx(nextIdx);
    setSelectedGenre(TAG_OR_FLAG_CASES[nextIdx].submittedGenre);
    cardStartedAtRef.current = Date.now();
  }, [clearAdvanceTimer, currentIdx, finishShift]);

  const submitDecision = useCallback(
    (action: ModerationAction) => {
      if (phase !== "playing" || feedback || !currentCase) return;

      const elapsedSec = Math.max(
        0.5,
        Math.round(((Date.now() - cardStartedAtRef.current) / 1000) * 10) / 10,
      );
      // Flagged scam/spam items are judged primarily on catching the flag;
      // genre match is still scored for Approve & Fix Metadata items.
      const genreCorrect =
        currentCase.correctAction === "flag"
          ? true
          : selectedGenre === currentCase.correctGenre;
      const actionCorrect = action === currentCase.correctAction;
      const perfect = genreCorrect && actionCorrect;

      const record: DecisionRecord = {
        item: currentCase,
        pickedGenre: selectedGenre,
        pickedAction: action,
        genreCorrect,
        actionCorrect,
        elapsedSec,
      };

      setRecords((prev) => [...prev, record]);
      setFeedback({ record, perfect });

      if (perfect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setBestStreak((best) => Math.max(best, nextStreak));
        playMicroTone(audioCtxRef, sfxEnabled, "good");
      } else {
        setStreak(0);
        playMicroTone(audioCtxRef, sfxEnabled, "miss");
      }

      const delay = mode === "timed" ? 1350 : 2100;
      advanceTimerRef.current = window.setTimeout(() => {
        moveToNextCase();
      }, delay);
    },
    [phase, feedback, currentCase, selectedGenre, streak, sfxEnabled, mode, moveToNextCase],
  );

  // Countdown timer in timed mode
  useEffect(() => {
    if (phase !== "playing" || mode !== "timed") return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishShift();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, mode, finishShift]);

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    if (phase !== "playing") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      if (feedback && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        moveToNextCase();
        return;
      }

      if (feedback) return;

      const num = Number(event.key);
      if (num >= 1 && num <= PLAYABLE_GENRES.length) {
        event.preventDefault();
        setSelectedGenre(PLAYABLE_GENRES[num - 1]);
        playMicroTone(audioCtxRef, sfxEnabled, "tap");
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "a") {
        event.preventDefault();
        submitDecision("approve");
      } else if (key === "m") {
        event.preventDefault();
        submitDecision("fix_metadata");
      } else if (key === "f") {
        event.preventDefault();
        submitDecision("flag");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, feedback, moveToNextCase, submitDecision, sfxEnabled]);

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, [clearAdvanceTimer]);

  // Metrics
  const processedCount = records.length;
  const perfectCount = records.filter((r) => r.genreCorrect && r.actionCorrect).length;
  const modCorrectCount = records.filter((r) => r.actionCorrect).length;
  const tagEligible = records.filter((r) => r.item.correctAction !== "flag");
  const tagCorrectCount = tagEligible.filter((r) => r.genreCorrect).length;

  const overallAccuracy =
    processedCount > 0 ? Math.round((perfectCount / processedCount) * 100) : 0;
  const modAccuracy =
    processedCount > 0 ? Math.round((modCorrectCount / processedCount) * 100) : 0;
  const tagAccuracy =
    processedCount === 0
      ? 0
      : tagEligible.length > 0
        ? Math.round((tagCorrectCount / tagEligible.length) * 100)
        : 100;
  const avgSec =
    processedCount > 0
      ? (records.reduce((acc, r) => acc + r.elapsedSec, 0) / processedCount).toFixed(1)
      : "0.0";

  const qaRank =
    overallAccuracy >= 85 && processedCount >= 6
      ? "Content Ops Ready"
      : overallAccuracy >= 65
        ? "Sharp Reviewer"
        : "Calibration Needed";

  const copyShiftSummary = async () => {
    const text = [
      `Tag or Flag! QA Shift Report (tisee.site/play)`,
      `Rank: ${qaRank}`,
      `Volume: ${processedCount}/${TAG_OR_FLAG_CASES.length} playables`,
      `Overall QA Accuracy: ${overallAccuracy}% (Moderation ${modAccuracy}% | Tagging ${tagAccuracy}%)`,
      `Avg Handling Time: ${avgSec}s/item | Best Streak: x${bestStreak}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section
      id="tag-or-flag"
      className="scroll-mt-24"
      aria-label="Tag or Flag interactive QA mini-game"
    >
      {/* Crisp Playdate/Teenage Engineering hardware shell */}
      <div className="overflow-hidden rounded-[1.75rem] border-[1.5px] border-zinc-950 bg-white shadow-[0_18px_50px_rgba(24,24,27,0.08)]">
        {/* Top Hardware Telemetry Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                phase === "playing" ? "bg-blue-600" : "bg-zinc-950",
              )}
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-950">
              TAG OR FLAG! · OPS CONSOLE
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGuidelines((open) => !open)}
              aria-expanded={showGuidelines}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <span>{showGuidelines ? "Hide Rubric" : "QA Rubric"}</span>
            </button>
            <button
              type="button"
              onClick={() => setSfxEnabled((on) => !on)}
              aria-pressed={sfxEnabled}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <span>SFX: {sfxEnabled ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Moderation Guidelines Rubric */}
        {showGuidelines && (
          <div className="grid gap-3 border-b border-zinc-200 bg-zinc-50/60 px-4 py-4 text-xs sm:grid-cols-3 sm:px-6">
            <div className="rounded-xl border border-emerald-200/80 bg-white p-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                [A] Approve
              </p>
              <p className="mt-1 leading-relaxed text-zinc-600">
                Accurate genre tag, clean title &amp; description, honest gameplay, safe (or clearly labeled T-13 suspense).
              </p>
            </div>
            <div className="rounded-xl border border-amber-200/80 bg-white p-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">
                [M] Fix Metadata
              </p>
              <p className="mt-1 leading-relaxed text-zinc-600">
                Playable is fun &amp; safe, but has the wrong genre tag, placeholder/debug title, or missing jumpscare warning.
              </p>
            </div>
            <div className="rounded-xl border border-red-200/80 bg-white p-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red-700">
                [F] Flag / Escalate
              </p>
              <p className="mt-1 leading-relaxed text-zinc-600">
                Scam currency bait, fake download clickbait, harassment/bullying, or soliciting personal photos/handles.
              </p>
            </div>
          </div>
        )}

        {/* READY SCREEN */}
        {phase === "ready" && (
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:p-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                60-SECOND CONTENT OPS PLAYABLE
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                Step into a Sekai Content Ops QA shift.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                Review incoming community playables like a live feed moderator: verify the right{" "}
                <strong className="font-medium text-zinc-950">Genre Tag</strong>, then call{" "}
                <strong className="font-medium text-zinc-950">Approve</strong>,{" "}
                <strong className="font-medium text-zinc-950">Fix Metadata</strong>, or{" "}
                <strong className="font-medium text-zinc-950">Flag</strong> before the shift ends.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startShift("timed")}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-7 text-sm font-medium text-white transition-[background-color,transform] hover:bg-zinc-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  Start 60s Shift
                </button>
                <button
                  type="button"
                  onClick={() => startShift("untimed")}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  Untimed Review Mode
                </button>
              </div>
            </div>

            {/* Compact Hardware Preview Box */}
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  SHIFT BRIEFING
                </span>
                <span className="font-mono text-[11px] tabular-nums text-blue-600">
                  {TAG_OR_FLAG_CASES.length} QUEUED ITEMS
                </span>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-zinc-500">Step 1 · Tag</dt>
                  <dd className="text-right font-medium text-zinc-900">
                    Confirm genre <span className="font-mono text-xs text-zinc-500">[1-5]</span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-zinc-500">Step 2 · Call</dt>
                  <dd className="text-right font-medium text-zinc-900">
                    Approve / Fix / Flag <span className="font-mono text-xs text-zinc-500">[A/M/F]</span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-zinc-500">Output</dt>
                  <dd className="text-right font-medium text-zinc-900">
                    Volume, QA Accuracy % &amp; Audit Log
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* PLAYING SCREEN */}
        {phase === "playing" && currentCase && (
          <div className="p-4 sm:p-6 lg:p-8">
            {/* Live HUD Row */}
            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  {mode === "timed" ? "Shift Timer" : "Mode"}
                </p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-xl font-semibold tabular-nums",
                    mode === "timed" && timeLeft <= 10 ? "text-red-600" : "text-zinc-950",
                  )}
                >
                  {mode === "timed" ? `${String(timeLeft).padStart(2, "0")}s` : "UNTIMED"}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Queue
                </p>
                <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-950">
                  {String(currentIdx + 1).padStart(2, "0")} / {String(TAG_OR_FLAG_CASES.length).padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  QA Accuracy
                </p>
                <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-zinc-950">
                  {processedCount > 0 ? `${overallAccuracy}%` : "--"}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Streak
                </p>
                <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-blue-600">
                  x{streak}
                </p>
              </div>
            </div>

            {/* Playable Submission Dossier Card */}
            <div className="relative rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
              {/* Stamp overlay when feedback is active */}
              {feedback && (
                <div
                  aria-live="polite"
                  className={cn(
                    "mb-4 flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5",
                    feedback.perfect
                      ? "border-emerald-200 bg-emerald-50/90 text-emerald-950"
                      : "border-red-200 bg-red-50/90 text-red-950",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
                        {feedback.perfect ? "✓ QA MATCH" : "✕ QA MISS"}
                      </span>
                      <span className="font-mono text-[11px] opacity-80">
                        Expected: {ACTION_META[currentCase.correctAction].short}
                        {currentCase.correctAction !== "flag"
                          ? ` · ${currentCase.correctGenre}`
                          : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                      {currentCase.rationale}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={moveToNextCase}
                    className="inline-flex min-h-8 shrink-0 cursor-pointer items-center rounded-lg bg-zinc-950 px-3 font-mono text-[11px] font-medium text-white hover:bg-zinc-800"
                  >
                    Next →
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50">
                  <PixelBadgeArt kind={currentCase.art} size={34} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-500">
                    <span className="font-semibold text-zinc-900">{currentCase.code}</span>
                    <span>·</span>
                    <span>{currentCase.creator}</span>
                    <span>·</span>
                    <span>Avg {currentCase.avgSession}</span>
                    <span>·</span>
                    <span>{currentCase.remixes} remixes</span>
                  </div>

                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
                    {currentCase.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                    {currentCase.description}
                  </p>

                  <div className="mt-3 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-600">
                      LIVE PLAYTEST OBSERVATION · SUBMITTED AS &ldquo;{currentCase.submittedGenre}&rdquo;
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                      {currentCase.gameplayNotes}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step 1: Genre Tag Picker */}
              <div className="mt-6 border-t border-zinc-100 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                    1. Confirm Primary Genre Tag
                  </p>
                  <span className="hidden font-mono text-[10px] text-zinc-400 sm:inline">
                    Keys 1–5
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Primary genre tag">
                  {PLAYABLE_GENRES.map((genre, i) => {
                    const active = selectedGenre === genre;
                    return (
                      <button
                        key={genre}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          setSelectedGenre(genre);
                          playMicroTone(audioCtxRef, sfxEnabled, "tap");
                        }}
                        className={cn(
                          "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-[background-color,border-color,color,transform] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1 disabled:opacity-60 sm:text-sm",
                          active
                            ? "border-zinc-950 bg-zinc-950 text-white"
                            : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400",
                        )}
                      >
                        <span
                          className={cn(
                            "hidden font-mono text-[10px] sm:inline",
                            active ? "text-zinc-300" : "text-zinc-400",
                          )}
                        >
                          {i + 1}
                        </span>
                        <span>{genre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Moderation Decision Buttons */}
              <div className="mt-5 border-t border-zinc-100 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                    2. Submit Moderation &amp; QA Call
                  </p>
                  <span className="hidden font-mono text-[10px] text-zinc-400 sm:inline">
                    Keys A / M / F
                  </span>
                </div>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitDecision("approve")}
                    className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 text-sm font-semibold text-emerald-950 transition-[background-color,border-color,transform] hover:border-emerald-500 hover:bg-emerald-100/80 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:opacity-50"
                  >
                    <span>Approve</span>
                    <kbd className="rounded border border-emerald-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-emerald-800">
                      A
                    </kbd>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitDecision("fix_metadata")}
                    className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-amber-300 bg-amber-50/70 px-4 text-sm font-semibold text-amber-950 transition-[background-color,border-color,transform] hover:border-amber-500 hover:bg-amber-100/80 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 disabled:opacity-50"
                  >
                    <span>Fix Metadata</span>
                    <kbd className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-amber-800">
                      M
                    </kbd>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitDecision("flag")}
                    className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-red-300 bg-red-50/70 px-4 text-sm font-semibold text-red-950 transition-[background-color,border-color,transform] hover:border-red-500 hover:bg-red-100/80 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 disabled:opacity-50"
                  >
                    <span>Flag / Escalate</span>
                    <kbd className="rounded border border-red-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-red-800">
                      F
                    </kbd>
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={finishShift}
                  className="cursor-pointer font-mono text-[11px] text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline"
                >
                  End shift &amp; view QA report
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY / QA SHIFT REPORT */}
        {phase === "summary" && (
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600">
                  SHIFT COMPLETE · QA ACCURACY REPORT
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
                  {qaRank}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-600">
                  Processed {processedCount} of {TAG_OR_FLAG_CASES.length} playables with{" "}
                  {overallAccuracy}% exact match accuracy.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startShift(mode)}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={copyShiftSummary}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  {copiedSummary ? "Copied Report ✓" : "Copy Shift Report"}
                </button>
              </div>
            </div>

            {/* Metric Cards */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Overall QA
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-950 sm:text-3xl">
                  {overallAccuracy}%
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Moderation
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-950 sm:text-3xl">
                  {modAccuracy}%
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Genre Tagging
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-950 sm:text-3xl">
                  {tagAccuracy}%
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Avg Pace
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-600 sm:text-3xl">
                  {avgSec}s
                </p>
              </div>
            </div>

            {/* Review Audit Log */}
            {records.length > 0 && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setShowAuditLog((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-700 hover:text-zinc-950"
                >
                  <span>{showAuditLog ? "▼" : "▶"} Item-by-Item QA Audit Log ({records.length})</span>
                </button>

                {showAuditLog && (
                  <div className="mt-3 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white">
                    {records.map((rec) => {
                      const ok = rec.genreCorrect && rec.actionCorrect;
                      return (
                        <div key={rec.item.id} className="p-4 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  "inline-flex rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                  ok
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    : "border-red-200 bg-red-50 text-red-800",
                                )}
                              >
                                {ok ? "PASS" : "MISS"}
                              </span>
                              <span className="font-mono text-xs text-zinc-500">
                                {rec.item.code}
                              </span>
                              <span className="font-medium text-zinc-950">{rec.item.title}</span>
                            </div>
                            <span className="font-mono text-xs tabular-nums text-zinc-500">
                              {rec.elapsedSec}s
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-zinc-600">
                            <strong className="font-medium text-zinc-800">Your call:</strong>{" "}
                            {ACTION_META[rec.pickedAction].short} ({rec.pickedGenre}) ·{" "}
                            <strong className="font-medium text-zinc-800">Guideline:</strong>{" "}
                            {ACTION_META[rec.item.correctAction].short} ({rec.item.correctGenre})
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                            {rec.item.rationale}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
