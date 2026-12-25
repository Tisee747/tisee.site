import type { Metadata } from "next";
import Link from "next/link";
import ContentOpsCaseStudy from "@/components/ContentOpsCaseStudy";
import { FadeIn } from "@/components/FadeIn";
import SectionArtwork from "@/components/SectionArtwork";
import TagOrFlagGame from "@/components/TagOrFlagGame";

export const metadata: Metadata = {
  title: "Play & Content Ops Lab | Tisee",
  description:
    "Interactive 60-second playable QA mini-game ('Tag or Flag!'), Sekai game breakdowns, 25-playable taxonomy sheet, metadata cleanup, and moderation edge-case rulings.",
  alternates: {
    canonical: "/play",
  },
};

const QUICK_JUMP = [
  { label: "01 Tag or Flag! (60s)", href: "#tag-or-flag" },
  { label: "02 Sekai Playables", href: "#sekai-games" },
  { label: "03 Taxonomy & Cleanup", href: "#taxonomy-sheet" },
  { label: "04 Edge Cases & Shelves", href: "#moderation-curation" },
];

export default function PlayLabPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white px-6 pb-24 pt-28 selection:bg-blue-100 selection:text-blue-900 sm:pt-32 md:px-12">
      <SectionArtwork variant="archive" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-16 sm:gap-20">
        {/* Editorial Hero Header */}
        <FadeIn className="border-b border-zinc-100 pb-10 sm:pb-12">
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-600">
            Playables &amp; Content Operations Lab
          </p>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-zinc-950 sm:text-6xl">
            Game sense, proven live.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            A hands-on showcase built around playables, tagging taxonomy, metadata cleanup, moderation judgment, and curation — starting with a 60-second QA mini-game you can play right here.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            {QUICK_JUMP.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-9 items-center rounded-full border border-zinc-200 bg-white px-3.5 font-mono text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
              >
                {item.label}
              </a>
            ))}
          </div>
        </FadeIn>

        {/* 01: Playable Mini-Game */}
        <TagOrFlagGame />

        {/* 02, 03, 04: Sekai Games, Taxonomy Sheet, Metadata Cleanup, Edge Cases & Collections */}
        <ContentOpsCaseStudy />

        {/* Closing Relevant Track Record Strip */}
        <section className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-600">
                RELATED BACKGROUND
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                Interactive worlds, data QA &amp; content ops in practice.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
                Backed by virtual-world game/simulation engineering at{" "}
                <strong className="font-medium text-zinc-900">Medusa Technology</strong>, dataset validation at{" "}
                <strong className="font-medium text-zinc-900">PT. Indonesia Indicator</strong>, and two years of social content, Canva assets, and customer ops at{" "}
                <strong className="font-medium text-zinc-900">Lensza.co.id</strong>.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
              >
                View Resume
              </a>
              <Link
                href="/#experience"
                className="inline-flex min-h-11 items-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-500"
              >
                Full Experience
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
