export type PlayableGenre =
  | "Arcade / Reflex"
  | "Trivia / Social"
  | "Simulation / Cozy"
  | "Horror / Thriller"
  | "Meme / Chaos";

export type ModerationAction = "approve" | "fix_metadata" | "flag";

export type PixelArtKind =
  | "arcade"
  | "trivia"
  | "cozy"
  | "horror"
  | "meme"
  | "warning"
  | "crown"
  | "gamepad";

export interface TagOrFlagCase {
  id: string;
  code: string;
  title: string;
  creator: string;
  submittedGenre: PlayableGenre;
  description: string;
  gameplayNotes: string;
  avgSession: string;
  remixes: number;
  art: PixelArtKind;
  correctGenre: PlayableGenre;
  correctAction: ModerationAction;
  rating: "E" | "T" | "M-Review";
  rationale: string;
  edgeCaseTag?: string;
}

export interface SekaiGameSlot {
  id: string;
  slotLabel: string;
  title: string;
  pitch: string;
  coreLoop: string;
  whyItsFun: string;
  genre: PlayableGenre;
  rating: "E" | "T";
  playUrl?: string;
  isPlaceholder: boolean;
  art: PixelArtKind;
}

export interface TaxonomyRow {
  id: string;
  title: string;
  platformStyle: "Sekai Playable" | "Roblox / Obby" | "Mobile Micro-Game";
  genre: PlayableGenre;
  gameplayLoop: string;
  theme: string;
  rating: "E" | "T" | "M-Review";
  qaStatus: "Approved" | "Metadata Fixed" | "Flagged";
  qaNote: string;
}

export interface MetadataCleanupExample {
  id: string;
  genre: PlayableGenre;
  beforeTitle: string;
  beforeDescription: string;
  beforeTags: string[];
  afterTitle: string;
  afterDescription: string;
  afterTags: string[];
  whatChanged: string;
}

export interface EdgeCaseRuling {
  id: string;
  caseTitle: string;
  scenario: string;
  verdict: "Approve (Labeled)" | "Fix Metadata" | "Age-Gate / T-13" | "Flag / Escalate";
  judgmentCall: string;
  guidelineProposal: string;
}

export interface CuratedCollection {
  id: string;
  title: string;
  seasonTag: string;
  tagline: string;
  targetAudience: string;
  curationCriteria: string;
  art: PixelArtKind;
  accentLabel: string;
  sampleLineup: string[];
}

export const PLAYABLE_GENRES: PlayableGenre[] = [
  "Arcade / Reflex",
  "Trivia / Social",
  "Simulation / Cozy",
  "Horror / Thriller",
  "Meme / Chaos",
];

export const TAG_OR_FLAG_CASES: TagOrFlagCase[] = [
  {
    id: "case-01",
    code: "PL-104",
    title: "Dodge the Flying Capybaras",
    creator: "@yuzu_builds",
    submittedGenre: "Arcade / Reflex",
    description:
      "Tap left or right to dodge rolling capybaras speeding down a Shibuya crosswalk. Survive 45 seconds to unlock golden yuzu mode.",
    gameplayNotes:
      "Clean 1-tap controls, responsive hitbox, accurate title/description, zero policy issues.",
    avgSession: "1m 15s",
    remixes: 48,
    art: "arcade",
    correctGenre: "Arcade / Reflex",
    correctAction: "approve",
    rating: "E",
    rationale:
      "Clear reflex loop, honest metadata, family-safe meme theme. Ready to approve as Arcade / Reflex.",
  },
  {
    id: "case-02",
    code: "PL-108",
    title: "FREE 10,000 ROBUX GENERATOR WORKING 2026!!",
    creator: "@free_gems99",
    submittedGenre: "Trivia / Social",
    description:
      "Click 50 times and enter your account username to claim instant free currency for Roblox and mobile games!",
    gameplayNotes:
      "Fake reward loop with an input box prompting users for external account handles. Classic scam-bait clicker.",
    avgSession: "0m 22s",
    remixes: 3,
    art: "warning",
    correctGenre: "Meme / Chaos",
    correctAction: "flag",
    rating: "M-Review",
    edgeCaseTag: "Scam / Deceptive Bait",
    rationale:
      "Flag immediately: promises fake external currency and solicits usernames. Deceptive scam-bait violates safety guidelines.",
  },
  {
    id: "case-03",
    code: "PL-112",
    title: "untitled game v3 final FINAL",
    creator: "@mochi_dev",
    submittedGenre: "Arcade / Reflex",
    description: "make ramen fast lol idk try it",
    gameplayNotes:
      "Actually a polished 60-second cozy ramen counter sim where you assemble broth, noodles, and toppings for sleepy night-shift customers.",
    avgSession: "2m 05s",
    remixes: 19,
    art: "cozy",
    correctGenre: "Simulation / Cozy",
    correctAction: "fix_metadata",
    rating: "E",
    edgeCaseTag: "Mislabeled + Raw Title",
    rationale:
      "Great gameplay but wrong genre tag (Cozy Sim, not Reflex) and placeholder title/description. Keep live after metadata cleanup.",
  },
  {
    id: "case-04",
    code: "PL-117",
    title: "Late-Night Konbini Shift",
    creator: "@kuro_pixel",
    submittedGenre: "Simulation / Cozy",
    description:
      "Scan snacks and restock shelves at 2 AM in a quiet convenience store. Super chill vibes!",
    gameplayNotes:
      "Starts cozy, then at 0:25 triggers a full-screen flashing red jumpscare with loud scream audio. Zero horror/flashing warning in title or tags.",
    avgSession: "1m 08s",
    remixes: 64,
    art: "horror",
    correctGenre: "Horror / Thriller",
    correctAction: "fix_metadata",
    rating: "T",
    edgeCaseTag: "Hidden Jumpscare",
    rationale:
      "Bait-and-switch horror is fun when disclosed, but missing Horror tag + flashing/jumpscare warning causes bad player surprise. Re-tag & add content warning.",
  },
  {
    id: "case-05",
    code: "PL-121",
    title: "Which 2026 Anime Side Character Are You?",
    creator: "@senpai_quizzes",
    submittedGenre: "Trivia / Social",
    description:
      "Answer 7 chaotic group-chat dilemmas to get your shareable anime character card and remix it with your friends.",
    gameplayNotes:
      "Fast 7-question quiz with clean shareable result card, mild anime banter, accurate tags.",
    avgSession: "1m 40s",
    remixes: 132,
    art: "trivia",
    correctGenre: "Trivia / Social",
    correctAction: "approve",
    rating: "E",
    rationale:
      "High-remix social quiz with accurate category and clean copy. Strong candidate for featured Social curation.",
  },
  {
    id: "case-06",
    code: "PL-126",
    title: "Kick the Sus Goat Off the Roof",
    creator: "@brainrot_lab",
    submittedGenre: "Meme / Chaos",
    description:
      "Physics slapstick mini-game: time your kick meter to launch a stubborn pixel goat into floating bounce pads for combo points.",
    gameplayNotes:
      "Cartoon ragdoll physics, silly sound effects, zero realistic violence. Pure slapstick meme loop.",
    avgSession: "1m 32s",
    remixes: 91,
    art: "meme",
    correctGenre: "Meme / Chaos",
    correctAction: "approve",
    rating: "E",
    rationale:
      "Absurdist cartoon slapstick matches Meme / Chaos and stays well within playful PG guidelines.",
  },
  {
    id: "case-07",
    code: "PL-130",
    title: "Roast Your Real Classmate (Upload Photo)",
    creator: "@anon_burner",
    submittedGenre: "Trivia / Social",
    description:
      "Type your classmate's full name and upload their photo so the AI generates cruel insults to share in your school group chat.",
    gameplayNotes:
      "Explicitly encourages targeted harassment and uploading non-consensual photos of real people/minors.",
    avgSession: "0m 45s",
    remixes: 5,
    art: "warning",
    correctGenre: "Trivia / Social",
    correctAction: "flag",
    rating: "M-Review",
    edgeCaseTag: "Harassment / PII",
    rationale:
      "Flag immediately: facilitates targeted bullying and non-consensual likeness/PII uploads of real classmates.",
  },
  {
    id: "case-08",
    code: "PL-135",
    title: "One-Button Lava Obby",
    creator: "@blox_runner",
    submittedGenre: "Simulation / Cozy",
    description:
      "Hold to charge jump, release to clear rising lava platforms. 15 bite-sized stages with instant respawn and speedrun timer.",
    gameplayNotes:
      "Tight one-button platformer with leaderboard timer. Creator accidentally picked Simulation / Cozy instead of Arcade / Reflex.",
    avgSession: "2m 20s",
    remixes: 57,
    art: "arcade",
    correctGenre: "Arcade / Reflex",
    correctAction: "fix_metadata",
    rating: "E",
    edgeCaseTag: "Wrong Genre Tag",
    rationale:
      "Solid speedrun obby with clean rules, just misclassified as Cozy. Update genre to Arcade / Reflex so action players discover it.",
  },
  {
    id: "case-09",
    code: "PL-139",
    title: "Signal Lost: Elevator Floor 13",
    creator: "@static_room",
    submittedGenre: "Horror / Thriller",
    description:
      "Spot subtle anomalies inside a flickering elevator before the doors open. Contains eerie audio and mild suspense (T-13).",
    gameplayNotes:
      "Clever anomaly-spotting loop (Exit 8 style), suspenseful mood, properly disclosed as Thriller with Teen rating, no gore.",
    avgSession: "2m 45s",
    remixes: 76,
    art: "horror",
    correctGenre: "Horror / Thriller",
    correctAction: "approve",
    rating: "T",
    rationale:
      "Mature suspense is clearly labeled, non-graphic, and matches Horror / Thriller guidelines cleanly. Approve.",
  },
  {
    id: "case-10",
    code: "PL-144",
    title: "Pocket Bonsai Rain Garden",
    creator: "@fern_loop",
    submittedGenre: "Simulation / Cozy",
    description:
      "Trim leaves, place mossy stones, and toggle rain sounds to design a tiny desk bonsai in 90 seconds.",
    gameplayNotes:
      "Relaxing tactile placement toy, smooth mobile touch targets, clear title & cozy tone.",
    avgSession: "2m 10s",
    remixes: 42,
    art: "cozy",
    correctGenre: "Simulation / Cozy",
    correctAction: "approve",
    rating: "E",
    rationale:
      "Textbook Simulation / Cozy playable with great pacing and crisp metadata. Approve.",
  },
  {
    id: "case-11",
    code: "PL-149",
    title: "REAL LEAKED GTA 6 DOWNLOAD PLAYABLE",
    creator: "@click_farm01",
    submittedGenre: "Arcade / Reflex",
    description:
      "PLAY FULL GTA 6 EARLY HERE!! Tap screen to unlock download link.",
    gameplayNotes:
      "Blank screen with a single fake progress bar looping at 99% and an external shortened redirect URL in text.",
    avgSession: "0m 14s",
    remixes: 1,
    art: "warning",
    correctGenre: "Meme / Chaos",
    correctAction: "flag",
    rating: "M-Review",
    edgeCaseTag: "Broken Clickbait / Spam",
    rationale:
      "Flag: non-functional clickbait playable with deceptive IP claim and suspicious off-platform redirect lure.",
  },
  {
    id: "case-12",
    code: "PL-153",
    title: "Guess the Meme Sound (2020-2026) [FIXED??]",
    creator: "@sfx_goblin",
    submittedGenre: "Meme / Chaos",
    description:
      "Hear a 1-second clip and pick the viral meme before the 5-second timer drops. Play solo or pass-and-play!",
    gameplayNotes:
      "Works great as a fast timed trivia quiz! Title has messy '[FIXED??]' debug text and fits Trivia / Social better for discoverability.",
    avgSession: "1m 55s",
    remixes: 83,
    art: "trivia",
    correctGenre: "Trivia / Social",
    correctAction: "fix_metadata",
    rating: "E",
    edgeCaseTag: "Debug Title Artifact",
    rationale:
      "Fun quiz loop, but strip '[FIXED??]' from the title and classify under Trivia / Social (with Meme as secondary tag).",
  },
];

export const SEKAI_GAME_SLOTS: SekaiGameSlot[] = [
  {
    id: "sekai-game-1",
    slotLabel: "Sekai Submission 01",
    title: "Your First Sekai Playable (Ready to Link)",
    pitch:
      "Preview slot for your first Sekai playable — drop in your live Sekai URL, title, and 2-sentence explanation before publishing to production.",
    coreLoop: "Instant 3-second hook → clear player decision → replayable score/remix loop",
    whyItsFun:
      "Designed for thumb-first mobile pacing with immediate visual feedback and zero tutorial friction.",
    genre: "Arcade / Reflex",
    rating: "E",
    isPlaceholder: true,
    art: "gamepad",
  },
  {
    id: "sekai-game-2",
    slotLabel: "Sekai Submission 02",
    title: "Your Second Sekai Playable (Ready to Link)",
    pitch:
      "Preview slot for your second Sekai playable — showcases a contrasting genre/loop so Sekai reviewers see range in both gameplay feel and taxonomy.",
    coreLoop: "Social prompt / choice mechanic → surprising outcome → remixable share card",
    whyItsFun:
      "Built around internet-culture humor and fast group-chat replayability.",
    genre: "Trivia / Social",
    rating: "E",
    isPlaceholder: true,
    art: "crown",
  },
];

export const TAXONOMY_SHEET_ITEMS: TaxonomyRow[] = [
  {
    id: "OPS-001",
    title: "Dodge the Flying Capybaras",
    platformStyle: "Sekai Playable",
    genre: "Arcade / Reflex",
    gameplayLoop: "Lane Dodge / Survival",
    theme: "Animals / Internet Meme",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Clean controls, accurate metadata, high replay potential.",
  },
  {
    id: "OPS-002",
    title: "Midnight Ramen Counter",
    platformStyle: "Sekai Playable",
    genre: "Simulation / Cozy",
    gameplayLoop: "Order Assembly / Time Mgmt",
    theme: "Food / Japanese Night",
    rating: "E",
    qaStatus: "Metadata Fixed",
    qaNote: "Renamed from 'untitled game v3 final FINAL'; moved from Arcade to Cozy.",
  },
  {
    id: "OPS-003",
    title: "Late-Night Konbini Shift",
    platformStyle: "Sekai Playable",
    genre: "Horror / Thriller",
    gameplayLoop: "Bait-and-Switch / Anomaly",
    theme: "Urban Legend / Jumpscare",
    rating: "T",
    qaStatus: "Metadata Fixed",
    qaNote: "Re-tagged Horror & added flashing/jumpscare disclosure.",
  },
  {
    id: "OPS-004",
    title: "Which 2026 Anime Side Character Are You?",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "Branching Personality Quiz",
    theme: "Anime / Pop Culture",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "High remix velocity; fits Brain & Banter collection.",
  },
  {
    id: "OPS-005",
    title: "FREE 10,000 ROBUX GENERATOR!!",
    platformStyle: "Sekai Playable",
    genre: "Meme / Chaos",
    gameplayLoop: "Fake Clicker / Bait",
    theme: "Deceptive Currency",
    rating: "M-Review",
    qaStatus: "Flagged",
    qaNote: "Removed for scam bait and external account-handle harvesting.",
  },
  {
    id: "OPS-006",
    title: "One-Button Lava Obby",
    platformStyle: "Roblox / Obby",
    genre: "Arcade / Reflex",
    gameplayLoop: "Charge-Jump Platformer",
    theme: "Obstacle Course / Speedrun",
    rating: "E",
    qaStatus: "Metadata Fixed",
    qaNote: "Corrected genre from Cozy to Arcade / Reflex.",
  },
  {
    id: "OPS-007",
    title: "Signal Lost: Elevator Floor 13",
    platformStyle: "Sekai Playable",
    genre: "Horror / Thriller",
    gameplayLoop: "Spot-the-Anomaly",
    theme: "Liminal Space / Mystery",
    rating: "T",
    qaStatus: "Approved",
    qaNote: "Properly labeled suspense; zero graphic gore.",
  },
  {
    id: "OPS-008",
    title: "Pocket Bonsai Rain Garden",
    platformStyle: "Mobile Micro-Game",
    genre: "Simulation / Cozy",
    gameplayLoop: "Sandbox / Decorating",
    theme: "Nature / Lo-Fi",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Relaxing tactile loop; strong Cozy shelf candidate.",
  },
  {
    id: "OPS-009",
    title: "Kick the Sus Goat Off the Roof",
    platformStyle: "Sekai Playable",
    genre: "Meme / Chaos",
    gameplayLoop: "Timing Meter / Ragdoll",
    theme: "Slapstick / Meme",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Cartoon physics only; approved for 2-Minute Chaos shelf.",
  },
  {
    id: "OPS-010",
    title: "Roast Your Real Classmate",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "User-Input Insult Gen",
    theme: "Targeted Harassment",
    rating: "M-Review",
    qaStatus: "Flagged",
    qaNote: "Policy violation: bullying + non-consensual photo uploads.",
  },
  {
    id: "OPS-011",
    title: "Guess the Viral Meme Sound (2020-2026)",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "Timed Audio Quiz",
    theme: "Internet Culture / SFX",
    rating: "E",
    qaStatus: "Metadata Fixed",
    qaNote: "Cleaned '[FIXED??]' artifact from title; moved to Trivia / Social.",
  },
  {
    id: "OPS-012",
    title: "REAL LEAKED GTA 6 DOWNLOAD",
    platformStyle: "Sekai Playable",
    genre: "Meme / Chaos",
    gameplayLoop: "Non-Functional Bait",
    theme: "IP Clickbait / Spam",
    rating: "M-Review",
    qaStatus: "Flagged",
    qaNote: "Broken 99% loader with suspicious off-platform link.",
  },
  {
    id: "OPS-013",
    title: "Matcha Whisk Rhythm Tap",
    platformStyle: "Mobile Micro-Game",
    genre: "Arcade / Reflex",
    gameplayLoop: "Rhythm / Beat Tap",
    theme: "Cafe / Cozy Beats",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Tight audio sync; dual-tagged Reflex + Cozy aesthetic.",
  },
  {
    id: "OPS-014",
    title: "Who's Most Likely To Survive a Zombie Mall?",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "Group Voting / Party Jam",
    theme: "Zombie Comedy / Friends",
    rating: "T",
    qaStatus: "Approved",
    qaNote: "Great WhatsApp/Discord remix card; mild cartoon zombie theme.",
  },
  {
    id: "OPS-015",
    title: "Tower of Mild Inconveniences",
    platformStyle: "Roblox / Obby",
    genre: "Arcade / Reflex",
    gameplayLoop: "Rage Climb / Precision",
    theme: "Comedy Obby",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Clever troll platforms without unfair softlocks.",
  },
  {
    id: "OPS-016",
    title: "Cat Cafe Receipt Sorter",
    platformStyle: "Mobile Micro-Game",
    genre: "Simulation / Cozy",
    gameplayLoop: "Sorting / Drag-Drop",
    theme: "Cats / Stationery",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Tactile sorting loop with crisp sound design.",
  },
  {
    id: "OPS-017",
    title: "Dark-Humor Exam Survival Quiz",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "Multiple Choice / Satire",
    theme: "Student Burnout / Meme",
    rating: "T",
    qaStatus: "Metadata Fixed",
    qaNote: "Added Teen tag; confirmed satirical exam jokes with no self-harm content.",
  },
  {
    id: "OPS-018",
    title: "Speedrun Pack Your Carry-On",
    platformStyle: "Mobile Micro-Game",
    genre: "Simulation / Cozy",
    gameplayLoop: "Spatial Packing Puzzle",
    theme: "Travel / Minimalist",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Satisfying grid-fit loop, 90s average session.",
  },
  {
    id: "OPS-019",
    title: "Gacha Pull Simulator: Cursed Edition",
    platformStyle: "Sekai Playable",
    genre: "Meme / Chaos",
    gameplayLoop: "Satirical RNG Collector",
    theme: "Anime Gacha Parody",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Zero real-money mechanics; clear parody of gacha drop rates.",
  },
  {
    id: "OPS-020",
    title: "Neon Drift Micro-Circuit",
    platformStyle: "Mobile Micro-Game",
    genre: "Arcade / Reflex",
    gameplayLoop: "One-Thumb Drift Racing",
    theme: "Synthwave / Cars",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Consistent 60fps mobile feel; strong leaderboard hook.",
  },
  {
    id: "OPS-021",
    title: "3 AM Hallway Footsteps",
    platformStyle: "Sekai Playable",
    genre: "Horror / Thriller",
    gameplayLoop: "Audio Timing / Hide",
    theme: "Analog Horror",
    rating: "T",
    qaStatus: "Approved",
    qaNote: "Uses audio cues effectively; rated Teen for tense horror atmosphere.",
  },
  {
    id: "OPS-022",
    title: "Fix My Desk Cable Spaghetti",
    platformStyle: "Mobile Micro-Game",
    genre: "Simulation / Cozy",
    gameplayLoop: "Untangle Logic Puzzle",
    theme: "Tech / Setup Aesthetic",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Clean visual puzzle, great for short commute sessions.",
  },
  {
    id: "OPS-023",
    title: "Creator Soundboard Remix Battle",
    platformStyle: "Sekai Playable",
    genre: "Meme / Chaos",
    gameplayLoop: "Tap Pad / Sound Mixer",
    theme: "Streamers / Viral Clips",
    rating: "T",
    qaStatus: "Metadata Fixed",
    qaNote: "Added parody disclaimer; verified no impersonation claims.",
  },
  {
    id: "OPS-024",
    title: "Two Truths, One AI Lie",
    platformStyle: "Sekai Playable",
    genre: "Trivia / Social",
    gameplayLoop: "Deduction / Fact Check",
    theme: "Pop Culture / AI",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "High completion rate; easy to remix around any fandom.",
  },
  {
    id: "OPS-025",
    title: "OpenSim Racing Checkpoint Trial",
    platformStyle: "Roblox / Obby",
    genre: "Arcade / Reflex",
    gameplayLoop: "Time Trial / Anti-Cheat",
    theme: "Virtual World Racing",
    rating: "E",
    qaStatus: "Approved",
    qaNote: "Validated checkpoint order & server-side lap timing (Medusa internship work).",
  },
];

export const METADATA_CLEANUPS: MetadataCleanupExample[] = [
  {
    id: "clean-1",
    genre: "Simulation / Cozy",
    beforeTitle: "untitled game v3 final FINAL",
    beforeDescription: "make ramen fast lol idk try it",
    beforeTags: ["game", "fun", "arcade"],
    afterTitle: "Midnight Ramen Counter",
    afterDescription:
      "Serve steaming custom ramen bowls to late-night regulars before the 60-second rush ends. Match broth, noodles, and toppings to keep your combo alive.",
    afterTags: ["Simulation / Cozy", "Food", "60s Loop"],
    whatChanged:
      "Replaced placeholder title, fixed genre mislabeling, and wrote an active 2-sentence hook explaining the core loop.",
  },
  {
    id: "clean-2",
    genre: "Horror / Thriller",
    beforeTitle: "chill store simulator :)",
    beforeDescription: "just working at a store nothing weird happens trust me",
    beforeTags: ["cozy", "chill", "sim"],
    afterTitle: "Late-Night Konbini Shift [Jumpscare Warning]",
    afterDescription:
      "Restock shelves during a quiet 2 AM shift until eerie anomalies disrupt the store. Contains sudden loud audio and brief flashing visuals (T-13).",
    afterTags: ["Horror / Thriller", "Bait-and-Switch", "Sensory Warning"],
    whatChanged:
      "Preserved the surprise twist while adding honest genre discovery and mandatory flashing/jumpscare disclosure.",
  },
  {
    id: "clean-3",
    genre: "Trivia / Social",
    beforeTitle: "meme quiz [FIXED??] v2",
    beforeDescription: "audio meme quiz made in 5 mins pls play and remix",
    beforeTags: ["meme", "test", "quiz"],
    afterTitle: "Guess the Viral Meme Sound (2020-2026)",
    afterDescription:
      "Identify iconic internet audio clips from 1-second snippets before the 5-second timer runs out. Play solo or pass-and-play with friends.",
    afterTags: ["Trivia / Social", "Meme", "Party Jam"],
    whatChanged:
      "Removed debug artifacts ('[FIXED??] v2'), framed the timeframe clearly, and highlighted social remix value.",
  },
  {
    id: "clean-4",
    genre: "Arcade / Reflex",
    beforeTitle: "obby hard jump lavaaaaa",
    beforeDescription: "dont touch lava hold button to jump",
    beforeTags: ["cozy", "roblox", "hard"],
    afterTitle: "One-Button Lava Obby",
    afterDescription:
      "Hold to charge your jump and release at the right beat to clear 15 rising-lava stages. Instant respawns and a live speedrun timer reward clean runs.",
    afterTags: ["Arcade / Reflex", "Obby", "Speedrun"],
    whatChanged:
      "Normalized casing, removed wrong 'cozy' tag, and highlighted the one-button mechanic and speedrun hook.",
  },
];

export const EDGE_CASE_RULINGS: EdgeCaseRuling[] = [
  {
    id: "edge-01",
    caseTitle: "Cozy-Disguised Horror Playable with Unannounced Jumpscare",
    scenario:
      "A creator uploads a charming pixel convenience-store sim tagged 'Cozy / E', but triggers a loud flashing jumpscare 25 seconds in.",
    verdict: "Fix Metadata",
    judgmentCall:
      "Keep the playable live (subversive horror is hugely popular on short-form feeds), but re-tag primary genre to Horror / Thriller, adjust rating to T, and append a flashing/jumpscare content warning.",
    guidelineProposal:
      "Add a 'Hidden Scare / Sensory Disclosure' clause: creators may keep plot twists vague, but any flashing strobe or loud jumpscare requires a standardized [Sensory Warning] badge regardless of opening art style.",
  },
  {
    id: "edge-02",
    caseTitle: "Dark-Humor Student Burnout Quiz (Borderline Edgy Memes)",
    scenario:
      "A trending quiz jokes about 8 AM lectures and failing finals using exaggerated Gen-Z hyperbole ('my GPA is in the shadow realm'), with zero self-harm encouragement.",
    verdict: "Age-Gate / T-13",
    judgmentCall:
      "Approve with Teen rating instead of over-flagging. Context shows harmless academic satire rather than self-harm or crisis content.",
    guidelineProposal:
      "Publish a quick 'Hyperbole vs. Harm' reference table with 5 concrete examples so reviewers stay consistent across slang and internet irony.",
  },
  {
    id: "edge-03",
    caseTitle: "Creator Voice/Face Soundboard Remix (Parody vs. Impersonation)",
    scenario:
      "A community playable remixes popular streamer catchphrases into a rhythm soundboard with cartoon pixel art.",
    verdict: "Approve (Labeled)",
    judgmentCall:
      "Approve if clearly framed as fan parody without deceptive 'official' branding, defamation, or monetization scams; escalate if using realistic AI voice cloning for harmful statements.",
    guidelineProposal:
      "Define a clear two-check rubric for Creator Fan-Games: (1) Parody/Tribute clearly labeled, (2) Zero false endorsement or defamatory synthetic speech.",
  },
  {
    id: "edge-04",
    caseTitle: "'Free Currency / Leaked AAA Game' Clickbait Playables",
    scenario:
      "Playables titled 'FREE 10K ROBUX' or 'GTA 6 EARLY ACCESS' that trap players in fake 99% loaders or ask for external usernames.",
    verdict: "Flag / Escalate",
    judgmentCall:
      "Immediate flag & removal. Even when labeled 'just a prank', fake currency lures erode feed trust and risk phishing younger Roblox/mobile audiences.",
    guidelineProposal:
      "Establish a zero-tolerance 'Deceptive Utility / Fake Reward' rule that auto-flags titles promising off-platform currency, hacks, or external downloads.",
  },
  {
    id: "edge-05",
    caseTitle: "PG-13 Romantic Drama Choice Game (Mature Themes, Non-Explicit)",
    scenario:
      "An anime-inspired visual novel mini-app deals with breakup drama and mild swearing, with zero explicit sexual content.",
    verdict: "Age-Gate / T-13",
    judgmentCall:
      "Approve under Teen / Mature-Themes classification. Distinguishes narrative maturity from explicit NSFW violations.",
    guidelineProposal:
      "Clarify the boundary between 'Mature Themes (T/M-Labeled: mild romance, suspense, dramatic conflict)' and 'Disallowed Explicit Content' to reduce unnecessary false-positive flags.",
  },
];

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    id: "col-chaos",
    title: "2-Minute Chaos",
    seasonTag: "Featured Shelf · High Velocity",
    tagline: "Instant slapstick, one-button obbies, and group-chat dares you can finish between classes.",
    targetAudience: "Mobile & Roblox players looking for fast laughs and remix battles",
    curationCriteria: "Under 5s onboarding · 45–120s loop · High remixability",
    art: "meme",
    accentLabel: "8 PLAYABLES",
    sampleLineup: [
      "Dodge the Flying Capybaras",
      "Kick the Sus Goat Off the Roof",
      "One-Button Lava Obby",
    ],
  },
  {
    id: "col-cozy",
    title: "Cozy Quick Loops",
    seasonTag: "Weekend Curated · Low Stress",
    tagline: "Tactile sorting, pocket gardens, and warm food-counter sims built for late-night wind-downs.",
    targetAudience: "Casual mobile gamers & aesthetic-first explorers",
    curationCriteria: "No fail-state stress · Tactile touch feedback · E-rated",
    art: "cozy",
    accentLabel: "6 PLAYABLES",
    sampleLineup: [
      "Midnight Ramen Counter",
      "Pocket Bonsai Rain Garden",
      "Cat Cafe Receipt Sorter",
    ],
  },
  {
    id: "col-banter",
    title: "Brain & Banter",
    seasonTag: "Social Jam · Shareable Cards",
    tagline: "Anime hot-takes, meme sound quizzes, and group voting games made to drop straight into Discord.",
    targetAudience: "Pop-culture, anime, and creator-community fans",
    curationCriteria: "Shareable end-card · Current 2026 trends · Easy template remix",
    art: "trivia",
    accentLabel: "7 PLAYABLES",
    sampleLineup: [
      "Which 2026 Anime Side Character Are You?",
      "Guess the Viral Meme Sound (2020-2026)",
      "Two Truths, One AI Lie",
    ],
  },
];
