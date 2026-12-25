import type { PixelArtKind } from "@/data/contentOpsData";

type PetSpriteMood = "idle1" | "idle2" | "blink" | "curious" | "happy" | "sleep";

/**
 * 1-bit monochrome nano-pixel sprite ("Bit") on a crisp 12x12 integer grid.
 * Uses pure #09090B ink with #2563EB cobalt eyes/sparkles to stay native to tisee.site.
 */
export function NanoBitSprite({
  mood = "idle1",
  size = 24,
  className = "",
}: {
  mood?: PetSpriteMood;
  size?: number;
  className?: string;
}) {
  if (mood === "sleep") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
      >
        {/* Curled sleeping pixel dot-cat */}
        <rect x="2" y="7" width="8" height="3" fill="#09090B" />
        <rect x="3" y="6" width="6" height="1" fill="#09090B" />
        <rect x="3" y="10" width="6" height="1" fill="#09090B" />
        {/* Closed eyes */}
        <rect x="4" y="8" width="1" height="1" fill="#FFFFFF" />
        <rect x="7" y="8" width="1" height="1" fill="#FFFFFF" />
        {/* Tiny pixel 'z' */}
        <rect x="8" y="2" width="2" height="1" fill="#2563EB" />
        <rect x="9" y="3" width="1" height="1" fill="#2563EB" />
        <rect x="8" y="4" width="2" height="1" fill="#2563EB" />
      </svg>
    );
  }

  const yOffset = mood === "idle2" ? 1 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Happy cobalt pixel heart above head */}
      {mood === "happy" && (
        <>
          <rect x="4" y="0" width="1" height="1" fill="#2563EB" />
          <rect x="7" y="0" width="1" height="1" fill="#2563EB" />
          <rect x="4" y="1" width="4" height="1" fill="#2563EB" />
          <rect x="5" y="2" width="2" height="1" fill="#2563EB" />
        </>
      )}

      {/* Curious cobalt pixel '!' */}
      {mood === "curious" && (
        <>
          <rect x="10" y="1" width="1" height="2" fill="#2563EB" />
          <rect x="10" y="4" width="1" height="1" fill="#2563EB" />
        </>
      )}

      {/* Pixel ears */}
      <rect x="2" y={3 + yOffset} width="2" height="1" fill="#09090B" />
      <rect x="8" y={3 + yOffset} width="2" height="1" fill="#09090B" />

      {/* Main chunky 1-bit body */}
      <rect x="2" y={4 + yOffset} width="8" height="5" fill="#09090B" />
      <rect x="1" y={5 + yOffset} width="10" height="3" fill="#09090B" />

      {/* Tiny pixel feet */}
      <rect x="3" y="9" width="2" height="2" fill="#09090B" />
      <rect x="7" y="9" width="2" height="2" fill="#09090B" />

      {/* Expressive eyes */}
      {mood === "blink" ? (
        <>
          <rect x="3" y={6 + yOffset} width="2" height="1" fill="#FFFFFF" />
          <rect x="7" y={6 + yOffset} width="2" height="1" fill="#FFFFFF" />
        </>
      ) : mood === "happy" ? (
        <>
          <rect x="3" y={6 + yOffset} width="1" height="1" fill="#FFFFFF" />
          <rect x="4" y={5 + yOffset} width="1" height="1" fill="#FFFFFF" />
          <rect x="7" y={5 + yOffset} width="1" height="1" fill="#FFFFFF" />
          <rect x="8" y={6 + yOffset} width="1" height="1" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <rect x="3" y={5 + yOffset} width="2" height="2" fill="#FFFFFF" />
          <rect x="7" y={5 + yOffset} width="2" height="2" fill="#FFFFFF" />
          <rect
            x={mood === "curious" ? "4" : "4"}
            y={6 + yOffset}
            width="1"
            height="1"
            fill="#2563EB"
          />
          <rect
            x={mood === "curious" ? "8" : "7"}
            y={6 + yOffset}
            width="1"
            height="1"
            fill="#2563EB"
          />
        </>
      )}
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
