"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useRef, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Arcade", path: "/play" },
  { name: "Work", path: "/projects" },
  { name: "Experience", path: "/#experience" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isArcade = pathname === "/play";
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (shouldReduceMotion || isArcade) {
      lastY.current = latest;
      setHidden(false);
      return;
    }

    if (latest > lastY.current && latest > 50) {
      setHidden(true);
    } else {
      setHidden(false);
    }
    lastY.current = latest;
  });

  return (
    <motion.div
      initial={false}
      animate={{ y: hidden ? -100 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: "easeInOut" }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 flex w-full justify-center backdrop-blur-md transition-colors duration-300",
        isArcade
          ? "border-b border-white/10 bg-[#07070B]/85 text-white"
          : "bg-white/95 text-zinc-950",
      )}
    >
      <nav aria-label="Primary navigation" className="w-full">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-3.5 sm:h-16 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="Tisee home"
            className={cn(
              "group inline-flex min-h-10 shrink-0 items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-3 sm:min-h-11 sm:gap-2",
              isArcade
                ? "text-white focus-visible:ring-amber-400"
                : "text-zinc-950 focus-visible:ring-zinc-900",
            )}
          >
            <BrandMark
              size={30}
              cutout={isArcade ? "#07070B" : "#FFFFFF"}
              className="h-[26px] w-[26px] shrink-0 sm:h-[30px] sm:w-[30px]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.13em] transition-[letter-spacing] duration-200 group-hover:tracking-[0.18em] sm:text-[13px] sm:tracking-[0.18em] sm:group-hover:tracking-[0.24em]">
              Tisee
            </span>
          </Link>

          <div className="flex min-w-0 items-center gap-0.5 sm:gap-2">
            {navItems.map((item) => {
              const isActive =
                (item.path === "/projects" && pathname === "/projects") ||
                (item.path === "/play" && pathname === "/play");

              const className = cn(
                "relative inline-flex min-h-10 items-center whitespace-nowrap px-1.5 text-[11px] font-medium leading-none transition-colors duration-200 after:absolute after:bottom-1.5 after:left-1.5 after:right-1.5 after:h-px after:origin-left after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:min-h-11 sm:px-3 sm:text-[13px] sm:after:left-3 sm:after:right-3",
                isArcade
                  ? "text-zinc-300 hover:text-white after:bg-amber-400 focus-visible:ring-amber-400"
                  : "text-zinc-950 after:bg-zinc-900 focus-visible:ring-zinc-900",
                isActive
                  ? isArcade
                    ? "text-white after:scale-x-100"
                    : "after:scale-x-100"
                  : "after:scale-x-0 hover:after:scale-x-100 focus-visible:after:scale-x-100",
              );

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? "page" : undefined}
                  className={className}
                >
                  {item.name}
                </Link>
              );
            })}

            <Link
              href="/#contact"
              className={cn(
                "group relative ml-1 inline-flex h-9 min-h-9 items-center justify-center whitespace-nowrap rounded-[10px] border px-2.5 text-[11px] font-semibold leading-none tracking-[0.02em] transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transform-none sm:px-3.5",
                isArcade
                  ? "border-white/20 bg-white text-zinc-950 hover:bg-amber-400 hover:border-amber-400 focus-visible:ring-amber-400"
                  : "border-zinc-950 bg-zinc-950 text-white hover:bg-white hover:text-zinc-950 focus-visible:ring-zinc-900",
              )}
            >
              {!isArcade && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[4px] rounded-[13px] border border-zinc-950 [clip-path:inset(0_100%_0_0_round_13px)] transition-[clip-path] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[clip-path:inset(0_0_0_0_round_13px)]"
                />
              )}
              <span className="relative z-10">Hire me</span>
            </Link>
          </div>
        </div>
      </nav>
    </motion.div>
  );
}
