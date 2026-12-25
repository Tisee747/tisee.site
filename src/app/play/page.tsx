import type { Metadata } from "next";
import ArcadeHub from "@/components/ArcadeHub";

export const metadata: Metadata = {
  title: "Arcade | Tisee",
  description:
    "Play Tisee's original HTML5 browser games including WOBBLE HOP! right inside a dark obsidian web arcade.",
  alternates: {
    canonical: "/play",
  },
};

export default function PlayArcadePage() {
  return <ArcadeHub />;
}
