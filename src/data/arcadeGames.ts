export interface ArcadeGame {
  id: string;
  title: string;
  description: string;
  howToPlay: string;
  techStack: string[];
  coverImage: string;
  embedPath: string;
  sekaiUrl?: string;
  accentHex: string;
  glowHex: string;
  stageWashHex: string;
  bitComments: string[];
}

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: "wobble-hop",
    title: "WOBBLE HOP!",
    description:
      "A 3D circus balancing arcade game where you steer Pip Mouse across rolling cheese wheels, trick boxes, and high wires without losing your balance.",
    howToPlay:
      "Use Left and Right Arrow keys (or A and D) to keep your balance, and press Space or tap the screen to hop over obstacles.",
    techStack: ["HTML5", "Three.js", "WebGL", "JavaScript", "Web Audio API", "Sekai"],
    coverImage: "/images/games/wobble-hop-cover.webp",
    embedPath: "/games/wobble-hop.html",
    sekaiUrl: "https://sekai.ai/drafts/9f74e035-7a18-4ae6-9901-fe8f0b39591b",
    accentHex: "#F59E0B",
    glowHex: "#A855F7",
    stageWashHex: "#7C2D56",
    bitComments: [
      "Ugh, better play something else. There's a mouse named Pip running the show in there.",
      "A mouse balancing on cheese? Honestly, I could knock that wheel over in two seconds.",
      "Fine, press Start if you really want to help Pip. Don't expect me to cheer.",
      "I run this place, by the way. Pip only gets a spot because he pays rent in cheddar.",
    ],
  },
];
