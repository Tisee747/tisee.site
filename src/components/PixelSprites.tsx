import type { PixelArtKind } from "@/data/contentOpsData";

export type BitRobotMood =
  | "idle"
  | "blink"
  | "wave"
  | "talking"
  | "excited"
  | "curious"
  | "sleepy";

/**
 * Iconic 20x20 pixel-art mini-robot ("Bit") on an integer SVG grid.
 * Crisp monochrome chassis (#09090B + #E4E4E7/#71717A shading) + electric cobalt (#2563EB)
 * visor eyes, antenna LED, and chest core so it has genuine charm and visual presence.
 */
export function BitRobotSprite({
  mood = "idle",
  size = 56,
  mouthOpen = false,
  className = "",
}: {
  mood?: BitRobotMood;
  size?: number;
  mouthOpen?: boolean;
  className?: string;
}) {
  const antennaGlow = mood === "excited" || mood === "wave" || mood === "talking";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Floating cobalt sparkles when excited */}
      {mood === "excited" && (
        <>
          <rect x="1" y="2" width="1" height="1" fill="#2563EB" />
          <rect x="2" y="1" width="1" height="1" fill="#2563EB" />
          <rect x="17" y="2" width="1" height="1" fill="#2563EB" />
          <rect x="18" y="3" width="1" height="1" fill="#2563EB" />
        </>
      )}

      {/* Floating pixel 'z' when sleepy */}
      {mood === "sleepy" && (
        <>
          <rect x="15" y="1" width="3" height="1" fill="#2563EB" />
          <rect x="16" y="2" width="1" height="1" fill="#2563EB" />
          <rect x="15" y="3" width="3" height="1" fill="#2563EB" />
        </>
      )}

      {/* Antenna tip (cobalt LED) & stem */}
      <rect
        x="9"
        y="1"
        width="2"
        height="2"
        fill={antennaGlow ? "#3B82F6" : "#2563EB"}
      />
      {antennaGlow && <rect x="8" y="1" width="1" height="1" fill="#93C5FD" />}
      <rect x="9" y="3" width="2" height="1" fill="#09090B" />

      {/* Head outer shell (chunky BMO / Playdate mini-robot silhouette) */}
      <rect x="5" y="4" width="10" height="1" fill="#09090B" />
      <rect x="4" y="5" width="12" height="7" fill="#09090B" />
      <rect x="5" y="12" width="10" height="1" fill="#09090B" />

      {/* Top subtle specular highlight on robot casing */}
      <rect x="5" y="5" width="10" height="1" fill="#27272A" />

      {/* Side ear-bolts */}
      <rect x="3" y="7" width="1" height="3" fill="#52525B" />
      <rect x="16" y="7" width="1" height="3" fill="#52525B" />

      {/* Bright CRT faceplate screen */}
      <rect x="5" y="6" width="10" height="5" fill="#FFFFFF" />
      <rect x="5" y="6" width="10" height="1" fill="#F4F4F5" />

      {/* Expressive Face Eyes & Mouth inside the CRT faceplate */}
      {mood === "blink" && (
        <>
          <rect x="6" y="8" width="3" height="1" fill="#09090B" />
          <rect x="11" y="8" width="3" height="1" fill="#09090B" />
          <rect x="9" y="10" width="2" height="1" fill="#52525B" />
        </>
      )}

      {mood === "sleepy" && (
        <>
          <rect x="6" y="8" width="3" height="1" fill="#52525B" />
          <rect x="11" y="8" width="3" height="1" fill="#52525B" />
          <rect x="9" y="10" width="2" height="1" fill="#71717A" />
        </>
      )}

      {mood === "wave" && (
        <>
          {/* Happy ^ ^ eyes */}
          <rect x="6" y="8" width="1" height="1" fill="#2563EB" />
          <rect x="7" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="8" y="8" width="1" height="1" fill="#2563EB" />
          <rect x="11" y="8" width="1" height="1" fill="#2563EB" />
          <rect x="12" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="13" y="8" width="1" height="1" fill="#2563EB" />
          {/* Smile */}
          <rect x="8" y="10" width="4" height="1" fill="#09090B" />
        </>
      )}

      {mood === "excited" && (
        <>
          {/* Bright cobalt glowing eyes + open happy grin */}
          <rect x="6" y="7" width="2" height="2" fill="#2563EB" />
          <rect x="7" y="7" width="1" height="1" fill="#93C5FD" />
          <rect x="12" y="7" width="2" height="2" fill="#2563EB" />
          <rect x="13" y="7" width="1" height="1" fill="#93C5FD" />
          <rect x="8" y="10" width="4" height="1" fill="#2563EB" />
        </>
      )}

      {mood === "curious" && (
        <>
          {/* Slightly shifted eyes looking up-right */}
          <rect x="7" y="7" width="2" height="2" fill="#09090B" />
          <rect x="8" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="12" y="7" width="2" height="2" fill="#09090B" />
          <rect x="13" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="9" y="10" width="2" height="1" fill="#09090B" />
        </>
      )}

      {(mood === "idle" || mood === "talking") && (
        <>
          {/* Signature crisp dark eyes with cobalt pixel glint */}
          <rect x="6" y="7" width="2" height="2" fill="#09090B" />
          <rect x="7" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="12" y="7" width="2" height="2" fill="#09090B" />
          <rect x="13" y="7" width="1" height="1" fill="#2563EB" />
          {mood === "talking" && mouthOpen ? (
            <>
              <rect x="8" y="9" width="4" height="2" fill="#2563EB" />
              <rect x="9" y="10" width="2" height="1" fill="#FFFFFF" />
            </>
          ) : (
            <rect x="8" y="10" width="4" height="1" fill="#09090B" />
          )}
        </>
      )}

      {/* Neck connector */}
      <rect x="8" y="13" width="4" height="1" fill="#52525B" />

      {/* Compact robot torso */}
      <rect x="6" y="14" width="8" height="4" fill="#09090B" />
      <rect x="7" y="15" width="6" height="2" fill="#27272A" />
      {/* Chest cobalt power core */}
      <rect x="9" y="15" width="2" height="2" fill="#2563EB" />
      <rect x="9" y="15" width="1" height="1" fill="#93C5FD" />

      {/* Left arm */}
      <rect x="4" y="14" width="2" height="3" fill="#09090B" />
      <rect x="4" y="16" width="1" height="1" fill="#52525B" />

      {/* Right arm — raised high when waving or excited! */}
      {mood === "wave" || mood === "excited" ? (
        <>
          <rect x="14" y="13" width="2" height="2" fill="#09090B" />
          <rect x="16" y="11" width="2" height="2" fill="#09090B" />
          <rect x="17" y="10" width="1" height="1" fill="#2563EB" />
        </>
      ) : (
        <>
          <rect x="14" y="14" width="2" height="3" fill="#09090B" />
          <rect x="15" y="16" width="1" height="1" fill="#52525B" />
        </>
      )}

      {/* Cute little pixel legs/feet */}
      <rect x="7" y="18" width="2" height="2" fill="#09090B" />
      <rect x="11" y="18" width="2" height="2" fill="#09090B" />
    </svg>
  );
}

/**
 * 1-bit editorial pixel icons for playable cards & curated collections.
 */
export function PixelBadgeArt({
  kind,
  size = 32,
  className = "",
}: {
  kind: PixelArtKind;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {kind === "arcade" && (
        <>
          <rect x="5" y="2" width="6" height="2" fill="#09090B" />
          <rect x="3" y="4" width="10" height="4" fill="#09090B" />
          <rect x="2" y="8" width="12" height="3" fill="#09090B" />
          <rect x="5" y="5" width="2" height="2" fill="#FFFFFF" />
          <rect x="9" y="5" width="2" height="2" fill="#FFFFFF" />
          <rect x="3" y="11" width="2" height="2" fill="#2563EB" />
          <rect x="7" y="11" width="2" height="2" fill="#2563EB" />
          <rect x="11" y="11" width="2" height="2" fill="#2563EB" />
        </>
      )}

      {kind === "trivia" && (
        <>
          <rect x="2" y="2" width="12" height="9" fill="#09090B" />
          <rect x="3" y="3" width="10" height="7" fill="#FFFFFF" />
          <rect x="5" y="11" width="2" height="2" fill="#09090B" />
          <rect x="4" y="13" width="1" height="1" fill="#09090B" />
          <rect x="6" y="4" width="4" height="1" fill="#2563EB" />
          <rect x="9" y="5" width="1" height="1" fill="#2563EB" />
          <rect x="7" y="6" width="2" height="1" fill="#2563EB" />
          <rect x="7" y="8" width="2" height="1" fill="#09090B" />
        </>
      )}

      {kind === "cozy" && (
        <>
          <rect x="5" y="2" width="1" height="2" fill="#2563EB" />
          <rect x="8" y="1" width="1" height="3" fill="#2563EB" />
          <rect x="11" y="2" width="1" height="2" fill="#2563EB" />
          <rect x="3" y="6" width="9" height="6" fill="#09090B" />
          <rect x="4" y="7" width="7" height="4" fill="#FFFFFF" />
          <rect x="12" y="7" width="2" height="3" fill="#09090B" />
          <rect x="12" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="2" y="12" width="11" height="2" fill="#09090B" />
        </>
      )}

      {kind === "horror" && (
        <>
          <rect x="4" y="2" width="8" height="2" fill="#09090B" />
          <rect x="3" y="4" width="10" height="8" fill="#09090B" />
          <rect x="3" y="12" width="2" height="2" fill="#09090B" />
          <rect x="7" y="12" width="2" height="2" fill="#09090B" />
          <rect x="11" y="12" width="2" height="2" fill="#09090B" />
          <rect x="5" y="6" width="2" height="2" fill="#FFFFFF" />
          <rect x="9" y="6" width="2" height="2" fill="#FFFFFF" />
          <rect x="6" y="7" width="1" height="1" fill="#2563EB" />
          <rect x="10" y="7" width="1" height="1" fill="#2563EB" />
        </>
      )}

      {kind === "meme" && (
        <>
          <rect x="3" y="3" width="10" height="10" fill="#09090B" />
          <rect x="4" y="4" width="8" height="8" fill="#FFFFFF" />
          <rect x="4" y="5" width="4" height="2" fill="#09090B" />
          <rect x="8" y="5" width="4" height="2" fill="#09090B" />
          <rect x="5" y="5" width="1" height="1" fill="#2563EB" />
          <rect x="9" y="5" width="1" height="1" fill="#2563EB" />
          <rect x="6" y="9" width="4" height="1" fill="#09090B" />
          <rect x="10" y="8" width="1" height="1" fill="#09090B" />
        </>
      )}

      {kind === "warning" && (
        <>
          <rect x="7" y="2" width="2" height="2" fill="#DC2626" />
          <rect x="6" y="4" width="4" height="2" fill="#DC2626" />
          <rect x="5" y="6" width="6" height="2" fill="#DC2626" />
          <rect x="4" y="8" width="8" height="2" fill="#DC2626" />
          <rect x="3" y="10" width="10" height="3" fill="#DC2626" />
          <rect x="7" y="5" width="2" height="4" fill="#FFFFFF" />
          <rect x="7" y="10" width="2" height="2" fill="#FFFFFF" />
        </>
      )}

      {kind === "crown" && (
        <>
          <rect x="2" y="4" width="2" height="7" fill="#09090B" />
          <rect x="7" y="3" width="2" height="8" fill="#09090B" />
          <rect x="12" y="4" width="2" height="7" fill="#09090B" />
          <rect x="4" y="7" width="3" height="4" fill="#09090B" />
          <rect x="9" y="7" width="3" height="4" fill="#09090B" />
          <rect x="2" y="11" width="12" height="2" fill="#09090B" />
          <rect x="7" y="8" width="2" height="2" fill="#2563EB" />
        </>
      )}

      {kind === "gamepad" && (
        <>
          <rect x="2" y="5" width="12" height="6" fill="#09090B" />
          <rect x="3" y="4" width="10" height="8" fill="#09090B" />
          <rect x="4" y="7" width="3" height="1" fill="#FFFFFF" />
          <rect x="5" y="6" width="1" height="3" fill="#FFFFFF" />
          <rect x="10" y="6" width="1" height="1" fill="#2563EB" />
          <rect x="11" y="8" width="1" height="1" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}
