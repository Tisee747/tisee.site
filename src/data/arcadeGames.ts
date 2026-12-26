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
      "Use Left and Right Arrow keys (or A and D) to keep your balance, and press Space or tap the screen to hop over obstacles.",
    techStack: ["HTML5", "Three.js", "WebGL", "JavaScript", "Web Audio API", "Sekai"],
    coverImage: "/images/games/wobble-hop-cover.webp",
    embedPath: "/games/wobble-hop.html",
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
    id: "frostbite",
    title: "FROSTBITE",
    description:
      "A fast 3D Arctic snowboarding runner where Ember the Arctic Fox carves through shifting ice zones, collects upgrades, and outruns a chasing Yeti.",
    howToPlay:
      "Use Arrow keys or swipe left and right to carve across lanes, jump hazards, and dodge the Yeti behind you.",
    techStack: ["HTML5", "Three.js", "WebGL", "esbuild", "Web Audio API", "Sekai"],
    coverImage: "/images/games/frostbite-cover.webp",
    embedPath: "/games/frostbite.html",
    accentHex: "#38BDF8",
    glowHex: "#60A5FA",
    stageWashHex: "#164E63",
    bitComments: [
      "Outrunning a giant Yeti in freezing snow? Pass. Cats prefer warm keyboards.",
      "That orange fox thinks cyan ski goggles beat my sunglasses. Cute.",
      "Sharp turns and shifting Arctic slopes. Try not to wipe out on Frozen Summit.",
      "Unlock upgrades and runners if you survive long enough. No pressure.",
    ],
  },
  {
    id: "starpatch",
    title: "STARPATCH",
    description:
      "Cats vs Bugs tactical lane-defense where you deploy armored tanks, lightning zappers, and support cats to protect the seed reactor across 15 story missions and Endless Arcade.",
    howToPlay:
      "Tap tiles to place cat defenders, collect energy to build your squad, and counter waves of cosmic bugs.",
    techStack: ["HTML5", "Canvas 2D", "JavaScript", "Web Audio API", "Sekai"],
    coverImage: "/images/games/starpatch-cover.webp",
    embedPath: "/games/starpatch.html",
    accentHex: "#34D399",
    glowHex: "#A855F7",
    stageWashHex: "#3B1E66",
    bitComments: [
      "Now we're talking. Space cats defending a reactor? Finally a game with taste.",
      "15 story missions plus Endless Arcade. Obviously cats carry this whole lineup.",
      "Drop your energy cats in the back row first. You're welcome for the free strategy.",
      "Bugs trying to invade a cat station? Bad call on their part.",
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
    coverImage: "/images/games/tomato-twins-cover.webp",
    embedPath: "/games/tomato-twins.html",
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
