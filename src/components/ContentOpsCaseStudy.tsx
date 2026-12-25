"use client";

import { useMemo, useState } from "react";
import {
  CURATED_COLLECTIONS,
  EDGE_CASE_RULINGS,
  METADATA_CLEANUPS,
  PLAYABLE_GENRES,
  SEKAI_GAME_SLOTS,
  TAXONOMY_SHEET_ITEMS,
  type PlayableGenre,
  type TaxonomyRow,
} from "@/data/contentOpsData";
import { PixelBadgeArt } from "@/components/PixelSprites";
import { cn } from "@/lib/utils";

type StatusFilter = "All" | TaxonomyRow["qaStatus"];

const STATUS_BADGE: Record<TaxonomyRow["qaStatus"], string> = {
  Approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  "Metadata Fixed": "border-amber-200 bg-amber-50 text-amber-800",
  Flagged: "border-red-200 bg-red-50 text-red-800",
};

const RATING_BADGE: Record<TaxonomyRow["rating"], string> = {
  E: "border-zinc-200 bg-zinc-50 text-zinc-700",
  T: "border-blue-200 bg-blue-50 text-blue-800",
  "M-Review": "border-red-200 bg-red-50 text-red-800",
};

function escapeCsvCell(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function ContentOpsCaseStudy() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [genreFilter, setGenreFilter] = useState<"All" | PlayableGenre>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openEdgeId, setOpenEdgeId] = useState<string>(EDGE_CASE_RULINGS[0].id);

  const filteredSheet = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TAXONOMY_SHEET_ITEMS.filter((row) => {
      if (statusFilter !== "All" && row.qaStatus !== statusFilter) return false;
      if (genreFilter !== "All" && row.genre !== genreFilter) return false;
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        row.gameplayLoop.toLowerCase().includes(q) ||
        row.theme.toLowerCase().includes(q) ||
        row.qaNote.toLowerCase().includes(q)
      );
    });
  }, [statusFilter, genreFilter, searchQuery]);

  const sheetSummary = useMemo(() => {
    const total = TAXONOMY_SHEET_ITEMS.length;
    const approved = TAXONOMY_SHEET_ITEMS.filter((i) => i.qaStatus === "Approved").length;
    const fixed = TAXONOMY_SHEET_ITEMS.filter((i) => i.qaStatus === "Metadata Fixed").length;
    const flagged = TAXONOMY_SHEET_ITEMS.filter((i) => i.qaStatus === "Flagged").length;
    return { total, approved, fixed, flagged };
  }, []);

  const exportCsv = () => {
    const headers = [
      "ID",
      "Title",
      "Platform Style",
      "Genre",
      "Gameplay Loop",
      "Theme",
      "Content Rating",
      "QA Status",
      "Reviewer Notes",
    ];
    const rows = TAXONOMY_SHEET_ITEMS.map((item) => [
      item.id,
      item.title,
      item.platformStyle,
      item.genre,
      item.gameplayLoop,
      item.theme,
      item.rating,
      item.qaStatus,
      item.qaNote,
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tisee-playables-taxonomy-qa-sheet.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* SECTION 02: SEKAI GAMES SHOWCASE */}
      <section id="sekai-games" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-100 pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">
              02 · SEKAI PLAYABLES
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              Built on Sekai, explained through game loops.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Two playable concepts structured the way Content Ops evaluates them: core loop, why it feels fun, genre classification, and rating.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {SEKAI_GAME_SLOTS.map((game) => (
            <article
              key={game.id}
              className="flex flex-col justify-between rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_10px_30px_rgba(24,24,27,0.04)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50">
                    <PixelBadgeArt kind={game.art} size={28} />
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {game.isPlaceholder && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-800">
                        Preview Slot
                      </span>
                    )}
                    <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-zinc-700">
                      {game.genre} · {game.rating}
                    </span>
                  </div>
                </div>

                <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {game.slotLabel}
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
                  {game.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  {game.pitch}
                </p>

                <dl className="mt-5 space-y-2.5 border-t border-zinc-100 pt-4 text-xs sm:text-sm">
                  <div>
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                      Core Loop
                    </dt>
                    <dd className="mt-0.5 text-zinc-800">{game.coreLoop}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                      Why It&apos;s Fun
                    </dt>
                    <dd className="mt-0.5 text-zinc-600">{game.whyItsFun}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-2">
                {game.playUrl ? (
                  <a
                    href={game.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
                  >
                    Play on Sekai ↗
                  </a>
                ) : (
                  <span className="inline-flex min-h-10 items-center rounded-full border border-dashed border-zinc-300 px-4 font-mono text-xs text-zinc-500">
                    Plug live Sekai URL in contentOpsData.ts
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 03: PLAYABLES TAGGING & QA SHEET */}
      <section id="taxonomy-sheet" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-100 pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">
              03 · TAGGING, METADATA &amp; QA SHEET
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              25-Playable Taxonomy &amp; QA Audit
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base">
              Structured catalog showing consistent genre tagging, gameplay-loop breakdown, age rating, and moderation QA status — exportable directly as CSV for Google Sheets.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-zinc-950 bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
          >
            <span>Download CSV (Google Sheets)</span>
          </button>
        </div>

        {/* Sheet Volume Summary Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Total Audited
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {sheetSummary.total}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-700">
              Approved
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {sheetSummary.approved}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-700">
              Metadata Fixed
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {sheetSummary.fixed}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-red-700">
              Flagged
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {sheetSummary.flagged}
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter QA status">
            {(["All", "Approved", "Metadata Fixed", "Flagged"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={cn(
                  "min-h-9 cursor-pointer rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900",
                  statusFilter === status
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400",
                )}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="ops-genre-filter" className="sr-only">
              Filter by genre
            </label>
            <select
              id="ops-genre-filter"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value as "All" | PlayableGenre)}
              className="min-h-9 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <option value="All">All Genres</option>
              {PLAYABLE_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <label htmlFor="ops-sheet-search" className="sr-only">
              Search playables
            </label>
            <input
              id="ops-sheet-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, loop, notes…"
              className="min-h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 sm:w-56"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="mt-4 hidden overflow-hidden rounded-2xl border border-zinc-200 bg-white md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/90 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Playable</th>
                  <th className="px-4 py-3 font-semibold">Genre &amp; Loop</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">QA Status</th>
                  <th className="px-4 py-3 font-semibold">QA Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredSheet.map((row) => (
                  <tr key={row.id} className="align-top transition-colors hover:bg-zinc-50/60">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-zinc-500">
                      {row.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-zinc-950">{row.title}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {row.platformStyle} · {row.theme}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-zinc-800">{row.genre}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{row.gameplayLoop}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold",
                          RATING_BADGE[row.rating],
                        )}
                      >
                        {row.rating}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold",
                          STATUS_BADGE[row.qaStatus],
                        )}
                      >
                        {row.qaStatus}
                      </span>
                    </td>
                    <td className="max-w-xs px-4 py-3 leading-relaxed text-zinc-600">
                      {row.qaNote}
                    </td>
                  </tr>
                ))}
                {filteredSheet.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-zinc-500">
                      No playables match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Compact Cards (Zero horizontal table scroll!) */}
        <div className="mt-4 space-y-3 md:hidden">
          {filteredSheet.slice(0, 10).map((row) => (
            <div key={row.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-zinc-500">{row.id}</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold",
                      RATING_BADGE[row.rating],
                    )}
                  >
                    {row.rating}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold",
                      STATUS_BADGE[row.qaStatus],
                    )}
                  >
                    {row.qaStatus}
                  </span>
                </div>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-zinc-950">{row.title}</h3>
              <p className="mt-0.5 text-xs text-zinc-600">
                {row.genre} · {row.gameplayLoop}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">{row.qaNote}</p>
            </div>
          ))}
          {filteredSheet.length > 10 && (
            <p className="text-center font-mono text-[11px] text-zinc-500">
              Showing 10 of {filteredSheet.length} rows on mobile · Use Download CSV or desktop for the full 25-row sheet.
            </p>
          )}
        </div>

        {/* Before vs After Metadata Cleanup */}
        <div className="mt-12">
          <h3 className="text-xl font-medium tracking-tight text-zinc-950 sm:text-2xl">
            Before &amp; After Metadata Cleanup
          </h3>
          <p className="mt-1.5 text-sm text-zinc-600">
            Turning messy raw creator uploads into clean, searchable, policy-compliant listings.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {METADATA_CLEANUPS.map((ex) => (
              <article
                key={ex.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                      Before · Raw UGC
                    </span>
                    <p className="mt-1.5 font-mono text-xs font-semibold text-zinc-700 line-through decoration-zinc-400">
                      {ex.beforeTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                      {ex.beforeDescription}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {ex.beforeTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700">
                      After · QA Cleaned
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-zinc-950">
                      {ex.afterTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                      {ex.afterDescription}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {ex.afterTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-blue-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 border-t border-zinc-100 pt-3 text-xs leading-relaxed text-zinc-600">
                  <strong className="font-medium text-zinc-900">Why:</strong> {ex.whatChanged}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: EDGE CASES & CURATED COLLECTIONS */}
      <section id="moderation-curation" className="scroll-mt-24 space-y-16">
        {/* 5 Edge-Case Moderation Calls */}
        <div>
          <div className="border-b border-zinc-100 pb-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">
              04 · MODERATION &amp; CURATION
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              5 Edge-Case Calls &amp; Guideline Proposals
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              Real UGC lives in the gray areas. Here is how I make judgment calls on ambiguous cases and turn recurring patterns into clearer team guidelines.
            </p>
          </div>

          <div className="mt-6 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {EDGE_CASE_RULINGS.map((edge, idx) => {
              const isOpen = openEdgeId === edge.id;
              return (
                <div key={edge.id}>
                  <button
                    type="button"
                    onClick={() => setOpenEdgeId(isOpen ? "" : edge.id)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-zinc-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-xs tabular-nums text-zinc-400">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-zinc-950 sm:text-base">
                        {edge.caseTitle}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-800 sm:inline-flex">
                        {edge.verdict}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">
                        {isOpen ? "−" : "+"}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="grid gap-4 border-t border-zinc-100 bg-zinc-50/50 px-5 py-5 text-sm md:grid-cols-3">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                          Scenario
                        </p>
                        <p className="mt-1.5 leading-relaxed text-zinc-700">{edge.scenario}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                          Judgment Call ({edge.verdict})
                        </p>
                        <p className="mt-1.5 leading-relaxed text-zinc-700">{edge.judgmentCall}</p>
                      </div>
                      <div className="rounded-xl border border-blue-200/80 bg-white p-3.5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-600">
                          Proposed Guideline Update
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                          {edge.guidelineProposal}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Curated Thematic Collections */}
        <div>
          <h3 className="text-2xl font-medium tracking-tight text-zinc-950 sm:text-3xl">
            Curated Featured Collections
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-600">
            Three editorial shelf concepts designed around player mood, session length, and remix potential.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {CURATED_COLLECTIONS.map((col) => (
              <article
                key={col.id}
                className="flex flex-col overflow-hidden rounded-[1.5rem] border border-zinc-200 bg-white"
              >
                {/* 1-bit pixel editorial banner header */}
                <div className="relative flex h-32 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-6">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-600">
                      {col.accentLabel}
                    </span>
                    <h4 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">
                      {col.title}
                    </h4>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-sm">
                    <PixelBadgeArt kind={col.art} size={32} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      {col.seasonTag}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">{col.tagline}</p>

                    <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                      Sample Lineup
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-zinc-800">
                      {col.sampleLineup.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-4 border-t border-zinc-100 pt-3 font-mono text-[10px] leading-relaxed text-zinc-500">
                    {col.curationCriteria}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
