export interface ArcadeGame {
  id: string;
  slotCode: string;
  title: string;
  tagline: string;
  genre: string;
  engine: string;
  orientation: "portrait" | "landscape";
  controls: Array<{ key: string; action: string }>;
  coverImage?: string;
  embedPath?: string;
  sekaiUrl?: string;
  accentHex: string;
  glowHex: string;
  status: "playable" | "coming-soon";
  year: string;
}

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: "wobble-hop",
    slotCode: "01",
    title: "WOBBLE HOP!",
    tagline:
      "Balance Pip Mouse on a rolling cheese wheel across Midnight Circus trick boxes and high wires.",
    genre: "3D Arcade · Balance",
    engine: "HTML5 · Three.js",
    orientation: "portrait",
    controls: [
      { key: "← / →", action: "Balance" },
      { key: "SPACE / TAP", action: "Hop" },
    ],
    coverImage: "/images/games/wobble-hop-cover.webp",
    embedPath: "/games/wobble-hop.html",
    sekaiUrl: "https://sekai.ai/drafts/9f74e035-7a18-4ae6-9901-fe8f0b39591b",
    accentHex: "#F59E0B",
    glowHex: "#A855F7",
    status: "playable",
    year: "2026",
  },
  {
    id: "slot-02",
    slotCode: "02",
    title: "Next Cartridge",
    tagline: "Another playable HTML5 experiment is being tuned in the workshop.",
    genre: "Arcade · TBA",
    engine: "HTML5 Canvas",
    orientation: "portrait",
    controls: [{ key: "SOON", action: "In Workshop" }],
    accentHex: "#38BDF8",
    glowHex: "#2563EB",
    status: "coming-soon",
    year: "2026",
  },
  {
    id: "slot-03",
    slotCode: "03",
    title: "Mystery Cabinet",
    tagline: "Slot reserved for the next drop from Tisee's Sekai game lineup.",
    genre: "Playable · TBA",
    engine: "HTML5 Canvas",
    orientation: "portrait",
    controls: [{ key: "SOON", action: "In Workshop" }],
    accentHex: "#34D399",
    glowHex: "#059669",
    status: "coming-soon",
    year: "2026",
  },
];
