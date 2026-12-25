export type BitMood = "idle" | "blink" | "wave" | "happy" | "sleepy";

/**
 * Free-floating rounded pixel companion ("Bit") inspired by ChatGPT/Codex living dot
 * meets Playdate pixel charm. No boxy wrapper: pure sculpted pixel silhouette + soft ground shadow.
 * Supports light canvas (dark body) and dark arcade canvas (bright alabaster body) + cursor eye tracking.
 */
export function BitCompanionSprite({
  mood = "idle",
  size = 54,
  eyeOffsetX = 0,
  eyeOffsetY = 0,
  darkSurface = false,
  className = "",
}: {
  mood?: BitMood;
  size?: number;
  eyeOffsetX?: number;
  eyeOffsetY?: number;
  darkSurface?: boolean;
  className?: string;
}) {
  const body = darkSurface ? "#FAFAFA" : "#09090B";
  const bodyShade = darkSurface ? "#D4D4D8" : "#27272A";
  const eyeColor = darkSurface ? "#09090B" : "#FFFFFF";
  const accent = darkSurface ? "#F59E0B" : "#2563EB";
  const accentSoft = darkSurface ? "#FDE68A" : "#93C5FD";
  const blush = darkSurface ? "#FB7185" : "#3B82F6";

  const dx = Math.max(-1, Math.min(1, Math.round(eyeOffsetX)));
  const dy = Math.max(-1, Math.min(1, Math.round(eyeOffsetY)));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Tiny glowing antenna sprout on top (signature dot feel) */}
      <rect x="8" y="1" width="2" height="1" fill={accent} />
      {mood === "happy" || mood === "wave" ? (
        <rect x="9" y="0" width="1" height="1" fill={accentSoft} />
      ) : null}
      <rect x="8" y="2" width="2" height="1" fill={bodyShade} />

      {/* Sleepy floating pixel 'z' */}
      {mood === "sleepy" && (
        <>
          <rect x="14" y="1" width="2" height="1" fill={accent} />
          <rect x="15" y="2" width="1" height="1" fill={accent} />
          <rect x="14" y="3" width="2" height="1" fill={accent} />
        </>
      )}

      {/* Happy tiny sparkle */}
      {mood === "happy" && (
        <>
          <rect x="15" y="2" width="1" height="1" fill={accent} />
          <rect x="14" y="3" width="1" height="1" fill={accentSoft} />
        </>
      )}

      {/* Rounded soft pixel-dot silhouette (clean circular blob-bot, ZERO jagged mess) */}
      <rect x="6" y="3" width="6" height="1" fill={body} />
      <rect x="4" y="4" width="10" height="1" fill={body} />
      <rect x="3" y="5" width="12" height="2" fill={body} />
      <rect x="2" y="7" width="14" height="5" fill={body} />
      <rect x="3" y="12" width="12" height="2" fill={body} />
      <rect x="4" y="14" width="10" height="1" fill={body} />
      <rect x="6" y="15" width="6" height="1" fill={body} />

      {/* Subtle top-left rim sheen for depth */}
      <rect x="6" y="4" width="4" height="1" fill={bodyShade} />
      <rect x="4" y="5" width="2" height="1" fill={bodyShade} />

      {/* Cute little pixel arm waving on greeting */}
      {mood === "wave" && (
        <>
          <rect x="15" y="7" width="2" height="2" fill={body} />
          <rect x="16" y="5" width="1" height="2" fill={body} />
        </>
      )}

      {/* Expressive eyes — minimal, warm, cursor-tracking */}
      {mood === "blink" && (
        <>
          <rect x="5" y="9" width="3" height="1" fill={eyeColor} />
          <rect x="10" y="9" width="3" height="1" fill={eyeColor} />
        </>
      )}

      {mood === "sleepy" && (
        <>
          <rect x="5" y="10" width="3" height="1" fill={eyeColor} opacity="0.7" />
          <rect x="10" y="10" width="3" height="1" fill={eyeColor} opacity="0.7" />
        </>
      )}

      {(mood === "wave" || mood === "happy") && (
        <>
          {/* Happy curved ^ ^ eyes */}
          <rect x="5" y="9" width="1" height="1" fill={eyeColor} />
          <rect x="6" y="8" width="1" height="1" fill={eyeColor} />
          <rect x="7" y="9" width="1" height="1" fill={eyeColor} />
          <rect x="10" y="9" width="1" height="1" fill={eyeColor} />
          <rect x="11" y="8" width="1" height="1" fill={eyeColor} />
          <rect x="12" y="9" width="1" height="1" fill={eyeColor} />
          {/* Tiny warm cheeks */}
          <rect x="4" y="10" width="1" height="1" fill={blush} opacity="0.85" />
          <rect x="13" y="10" width="1" height="1" fill={blush} opacity="0.85" />
        </>
      )}

      {mood === "idle" && (
        <>
          {/* Clean luminous dot eyes that gently follow cursor */}
          <rect x={6 + dx} y={8 + dy} width="2" height="3" fill={eyeColor} />
          <rect x={10 + dx} y={8 + dy} width="2" height="3" fill={eyeColor} />
          {/* Tiny catchlight */}
          <rect x={6 + dx} y={8 + dy} width="1" height="1" fill={accentSoft} />
          <rect x={10 + dx} y={8 + dy} width="1" height="1" fill={accentSoft} />
        </>
      )}
    </svg>
  );
}
