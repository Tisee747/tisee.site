import type { Metadata } from "next";
import ArcadeHub from "@/components/ArcadeHub";

export const metadata: Metadata = {
  title: "Arcade | Tisee",
  description:
    "Play 5 original HTML5 browser games including WOBBLE HOP!, Frostbite, Starpatch, Tomato Twins!, and CARTPOCALYPSE! directly in your browser.",
  alternates: {
    canonical: "/play",
  },
};

export default function PlayArcadePage() {
  return <ArcadeHub />;
}
