export interface ArcadeGame {
  id: string;
  title: string;
  description: string;
  howToPlay: string;
  techStack: string[];
  coverImage: string;
  embedPath: string;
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
      "Push the stick up, press W or use the up arrow to roll forward. Steer with the stick, WASD or arrow keys. Hold Jump or Space to charge, aim, then release to hop. Drag the scene to look around. Hold Shift for slower turns on a keyboard.",
    techStack: ["HTML5", "Three.js", "WebGL", "JavaScript", "Web Audio API", "Sekai"],
    coverImage: "/images/games/wobble-hop-cover.webp",
    embedPath: "/games/wobble-hop.html?v=2673e3b3c6db",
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
  {
    id: "tomato-twins",
    title: "TOMATO TWINS!",
    description:
      "A charming physics puzzle game where you position ramps, fans, springs, and splitters to guide rolling twin tomatoes into every star switch.",
    howToPlay:
      "Drag the gold tools onto the board to line up the path, then hit Run to release the tomatoes.",
    techStack: ["HTML5", "Canvas 2D", "Physics Engine", "JavaScript", "Sekai"],
    coverImage: "/images/games/tomato-twins-cover-v2.webp",
    embedPath: "/games/tomato-twins.html?v=2",
    accentHex: "#F87171",
    glowHex: "#34D399",
    stageWashHex: "#1E4D45",
    bitComments: [
      "Ramps, fans, springs, and rolling tomatoes. Way more brainwork than it looks.",
      "When the hat splits them into twins, both need to land on stars. Good luck.",
      "I batted one tomato off a ramp once and got banned from the kitchen.",
      "Place the gold parts cleanly before you drop. Gravity doesn't forgive sloppy angles.",
    ],
  },
  {
    id: "cartpocalypse",
    title: "CARTPOCALYPSE!",
    description:
      "A chaotic supermarket action runner where you pilot a turbo shopping cart through rogue groceries, shortcut jumps, and angry aisle bosses.",
    howToPlay:
      "Drag or swipe to steer your cart, collect green bags for speed, and let auto-fire handle the angry groceries.",
    techStack: ["HTML5", "Canvas 2D", "JavaScript", "Web Audio API", "Sekai"],
    coverImage: "/images/games/cartpocalypse-cover.webp",
    embedPath: "/games/cartpocalypse.html",
    accentHex: "#FACC15",
    glowHex: "#F472B6",
    stageWashHex: "#5B2344",
    bitComments: [
      "A turbo shopping cart fighting angry milk cartons and a giant pudding boss. Pure chaos.",
      "Follow the green bags for the safe path. Everything else in this store wants a fight.",
      "This is why you never leave groceries unsupervised past midnight.",
      "Auto-fire handles the shots, you just survive the steering.",
    ],
  },
];
