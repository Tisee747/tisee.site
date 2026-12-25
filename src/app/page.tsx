import Image from "next/image";
import Link from "next/link";
import CapabilitiesSection from "@/components/CapabilitiesSection";
import ExperienceSection from "@/components/ExperienceSection";
import { FadeIn } from "@/components/FadeIn";
import { PixelBadgeArt } from "@/components/PixelSprites";
import ProjectsList from "@/components/ProjectsList";
import SectionArtwork from "@/components/SectionArtwork";

function ExternalArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    >
      <path
        d="M4 10L10 4M10 4H5.5M10 4V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="relative w-full overflow-x-hidden bg-white selection:bg-blue-100 selection:text-blue-900">
      <section
        id="hero"
        className="relative z-10 flex w-full justify-center bg-white px-6 pb-20 pt-28 md:px-12 md:pb-24 md:pt-32"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[42rem] overflow-hidden" aria-hidden="true">
          <div className="tisee-flow-canvas absolute -left-[8%] top-8 h-[32rem] w-[116%]">
            <svg viewBox="0 0 1200 520" className="h-full w-full" fill="none" preserveAspectRatio="none">
              <path d="M-120 128C112 34 286 50 452 132S790 250 1320 84" stroke="#E4E4E7" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M-120 196C112 102 286 118 452 200S790 318 1320 152" stroke="#F0F0F1" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M-120 264C112 170 286 186 452 268S790 386 1320 220" stroke="#E4E4E7" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="tisee-flow-canvas tisee-flow-canvas-secondary absolute -left-[12%] top-24 h-[32rem] w-[116%]">
            <svg viewBox="0 0 1200 520" className="h-full w-full" fill="none" preserveAspectRatio="none">
              <path d="M-120 310C132 232 300 246 470 324S830 430 1320 276" stroke="#F0F0F1" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M-120 378C132 300 300 314 470 392S830 498 1320 344" stroke="#E4E4E7" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="relative z-10 grid w-full max-w-6xl items-center gap-10 md:grid-cols-[minmax(0,1fr)_420px] md:gap-14">
          <div className="flex flex-col justify-center text-center md:text-left">
            <FadeIn delay={0.1}>
              <h1 className="mx-auto max-w-3xl text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 sm:text-6xl md:mx-0 md:text-7xl">
                Hi! I&apos;m Tisee
              </h1>
            </FadeIn>

            <FadeIn delay={0.2}>
              <p className="mx-auto mt-5 max-w-xl text-base leading-[1.65] text-zinc-600 sm:text-lg md:mx-0 md:mt-6 md:text-xl">
                <span className="block text-zinc-900">I turn ideas into working software.</span>
                <span className="mt-1.5 block">Focused on backend development, automation, AI, and interactive playables.</span>
              </p>
            </FadeIn>

            <FadeIn delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-full bg-zinc-950 px-7 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4"
                >
                  View Resume
                </a>
                <Link
                  href="/play"
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-zinc-200 bg-white px-6 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                  Play &amp; Ops Lab
                  <ExternalArrowIcon />
                </Link>
              </div>
            </FadeIn>

            <FadeIn delay={0.4}>
              <div className="mt-12 border-t border-zinc-100 pt-7 md:mt-14 md:pt-8">
                <div className="grid grid-cols-2 gap-x-8 gap-y-6 text-left sm:grid-cols-4 sm:gap-8">
                  <div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 md:text-3xl">3.66</div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">GPA</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 md:text-3xl">10+</div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Projects</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 md:text-3xl">3</div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Internships</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 md:text-3xl">2</div>
                    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Certificates</div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.2} className="relative mx-auto w-full max-w-[320px] md:max-w-none">
            <div className="relative z-10 mx-auto aspect-square w-full overflow-hidden rounded-[2.5rem] border border-zinc-200/60 bg-zinc-100 shadow-[0_24px_70px_rgba(24,24,27,0.12)] md:aspect-[4/5] md:rounded-[3rem]">
              <Image
                src="/profile.png"
                alt="Portrait of Tisee"
                fill
                sizes="(min-width: 768px) 420px, 320px"
                className="object-cover"
                priority
              />
            </div>
          </FadeIn>
        </div>
      </section>

      <ExperienceSection />
      <CapabilitiesSection />

      {/* Subtle, high-craft Interactive Playables & Content Ops Callout */}
      <section
        id="play-lab-callout"
        className="flex w-full justify-center bg-white px-6 pb-4 pt-12 md:px-12 md:pt-16"
      >
        <FadeIn className="w-full max-w-6xl">
          <div className="flex flex-col gap-6 rounded-[1.75rem] border border-zinc-200 bg-zinc-50/70 p-6 transition-colors hover:border-zinc-300 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-sm sm:h-14 sm:w-14">
                <PixelBadgeArt kind="gamepad" size={30} />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-600">
                  Interactive Lab · Playables &amp; Content Ops
                </p>
                <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-zinc-950 sm:text-3xl">
                  Play &ldquo;Tag or Flag!&rdquo; &amp; explore my Content Ops QA sheet.
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                  A 60-second playable moderation mini-game, a 25-playable tagging taxonomy sheet, metadata cleanup diffs, and edge-case rulings.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center">
              <Link
                href="/play"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4"
              >
                Open Play Lab
                <ExternalArrowIcon />
              </Link>
            </div>
          </div>
        </FadeIn>
      </section>

      <ProjectsList />

      <section className="relative flex w-full justify-center overflow-hidden bg-white pb-8 pt-0 md:pb-10">
        <SectionArtwork variant="cta" />
        <FadeIn className="relative z-10">
          <Link
            href="/projects"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-zinc-950 px-7 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4"
          >
            See all work
            <ExternalArrowIcon />
          </Link>
        </FadeIn>
      </section>
    </div>
  );
}
