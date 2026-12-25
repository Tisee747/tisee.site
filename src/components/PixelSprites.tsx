export type BitMood = "idle" | "blink" | "happy" | "sleepy";

/**
 * 24x24 crisp pixel-art Tuxedo Cat mascot ("Bit").
 * Designed with clear ears, pink inner ears, white tuxedo cheeks/muzzle, glossy eyes,
 * cute cat mouth, white paws, and a gently wagging tail with no boxy frame.
 */
export function BitCatSprite({
  mood = "idle",
  size = 64,
  eyeOffsetX = 0,
  eyeOffsetY = 0,
  tailUp = false,
  className = "",
}: {
  mood?: BitMood;
  size?: number;
  eyeOffsetX?: number;
  eyeOffsetY?: number;
  tailUp?: boolean;
  className?: string;
}) {
  const K = "#09090B"; // Crisp dark pixel outline
  const B = "#27272A"; // Tuxedo charcoal fur
  const H = "#3F3F46"; // Subtle top fur sheen
  const W = "#FFFFFF"; // Crisp white muzzle, cheeks, paws
  const S = "#F4F4F5"; // Soft white chin shading
  const P = "#FDA4AF"; // Soft pink inner ears
  const N = "#FB7185"; // Cute tiny nose & blush
  const E = "#09090B"; // Eye pupil
  const G = "#FFFFFF"; // Eye catchlight
  const Z = "#2563EB"; // Accent cobalt for sleepy 'z'

  const dx = Math.max(-1, Math.min(1, Math.round(eyeOffsetX)));
  const dy = Math.max(0, Math.min(1, Math.round(eyeOffsetY)));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Sleepy pixel 'z' */}
      {mood === "sleepy" && (
        <>
          <rect x="19" y="1" width="3" height="1" fill={Z} />
          <rect x="20" y="2" width="1" height="1" fill={Z} />
          <rect x="19" y="3" width="3" height="1" fill={Z} />
        </>
      )}

      {/* Left pointed ear */}
      <rect x="4" y="2" width="2" height="1" fill={K} />
      <rect x="3" y="3" width="1" height="4" fill={K} />
      <rect x="6" y="3" width="1" height="2" fill={K} />
      <rect x="7" y="4" width="1" height="1" fill={K} />
      <rect x="4" y="3" width="2" height="3" fill={B} />
      <rect x="5" y="4" width="2" height="2" fill={P} />

      {/* Right pointed ear */}
      <rect x="16" y="2" width="2" height="1" fill={K} />
      <rect x="18" y="3" width="1" height="4" fill={K} />
      <rect x="15" y="3" width="1" height="2" fill={K} />
      <rect x="14" y="4" width="1" height="1" fill={K} />
      <rect x="16" y="3" width="2" height="3" fill={B} />
      <rect x="15" y="4" width="2" height="2" fill={P} />

      {/* Head outline */}
      <rect x="7" y="5" width="8" height="1" fill={K} />
      <rect x="2" y="7" width="1" height="7" fill={K} />
      <rect x="19" y="7" width="1" height="7" fill={K} />
      <rect x="3" y="14" width="2" height="1" fill={K} />
      <rect x="17" y="14" width="2" height="1" fill={K} />
      <rect x="5" y="15" width="12" height="1" fill={K} />

      {/* Top tuxedo charcoal head fill */}
      <rect x="3" y="6" width="16" height="5" fill={B} />
      <rect x="6" y="6" width="10" height="1" fill={H} />

      {/* Tuxedo white lower face & central forehead blaze */}
      <rect x="10" y="7" width="2" height="2" fill={W} />
      <rect x="9" y="9" width="4" height="2" fill={W} />
      <rect x="3" y="11" width="16" height="3" fill={W} />
      <rect x="5" y="14" width="12" height="1" fill={S} />

      {/* Subtle cute pixel whiskers on left & right */}
      <rect x="1" y="11" width="1" height="1" fill={K} opacity="0.5" />
      <rect x="1" y="13" width="1" height="1" fill={K} opacity="0.5" />
      <rect x="20" y="11" width="1" height="1" fill={K} opacity="0.5" />
      <rect x="20" y="13" width="1" height="1" fill={K} opacity="0.5" />

      {/* Expressive Cat Eyes */}
      {mood === "blink" && (
        <>
          <rect x="5" y="10" width="3" height="1" fill={W} />
          <rect x="14" y="10" width="3" height="1" fill={W} />
          <rect x="5" y="11" width="3" height="1" fill={E} />
          <rect x="14" y="11" width="3" height="1" fill={E} />
        </>
      )}

      {mood === "sleepy" && (
        <>
          <rect x="5" y="10" width="3" height="1" fill={B} />
          <rect x="14" y="10" width="3" height="1" fill={B} />
          <rect x="5" y="11" width="3" height="1" fill={E} />
          <rect x="14" y="11" width="3" height="1" fill={E} />
        </>
      )}

      {mood === "happy" && (
        <>
          {/* Cheerful ^ ^ eyes on white cheeks */}
          <rect x="5" y="9" width="3" height="2" fill={W} />
          <rect x="14" y="9" width="3" height="2" fill={W} />
          <rect x="5" y="10" width="1" height="1" fill={E} />
          <rect x="6" y="9" width="1" height="1" fill={E} />
          <rect x="7" y="10" width="1" height="1" fill={E} />
          <rect x="14" y="10" width="1" height="1" fill={E} />
          <rect x="15" y="9" width="1" height="1" fill={E} />
          <rect x="16" y="10" width="1" height="1" fill={E} />
          {/* Rosy cheeks */}
          <rect x="4" y="12" width="2" height="1" fill={P} />
          <rect x="16" y="12" width="2" height="1" fill={P} />
        </>
      )}

      {mood === "idle" && (
        <>
          {/* Glossy big cat eyes with subtle cursor-tracking highlight */}
          <rect x="5" y="9" width="3" height="3" fill={W} />
          <rect x="14" y="9" width="3" height="3" fill={W} />
          <rect x={5 + (dx > 0 ? 1 : 0)} y={9 + dy} width="2" height="2" fill={E} />
          <rect x={14 + (dx > 0 ? 1 : 0)} y={9 + dy} width="2" height="2" fill={E} />
          {/* Bright specular sparkle */}
          <rect x={5 + (dx > 0 ? 1 : 0)} y={9 + dy} width="1" height="1" fill={G} />
          <rect x={14 + (dx > 0 ? 1 : 0)} y={9 + dy} width="1" height="1" fill={G} />
          {/* Tiny soft blush */}
          <rect x="4" y="12" width="1" height="1" fill={P} />
          <rect x="17" y="12" width="1" height="1" fill={P} />
        </>
      )}

      {/* Tiny pink cat nose + cute 'w' mouth */}
      <rect x="10" y="11" width="2" height="1" fill={N} />
      <rect x="9" y="13" width="1" height="1" fill={K} />
      <rect x="10" y="12" width="2" height="1" fill={K} opacity="0.18" />
      <rect x="10" y="13" width="2" height="1" fill={S} />
      <rect x="12" y="13" width="1" height="1" fill={K} />
      <rect x="10" y="12" width="2" height="1" fill={W} />
      <rect x="10" y="12" width="2" height="1" fill={K} opacity="0.25" />
      <rect x="9" y="13" width="1" height="1" fill={K} />
      <rect x="12" y="13" width="1" height="1" fill={K} />
      <rect x="10" y="13" width="2" height="1" fill={K} />

      {/* Compact sitting tuxedo body */}
      <rect x="5" y="16" width="1" height="4" fill={K} />
      <rect x="16" y="16" width="1" height="4" fill={K} />
      <rect x="6" y="16" width="10" height="4" fill={B} />
      {/* White tuxedo chest bib */}
      <rect x="9" y="16" width="4" height="3" fill={W} />
      <rect x="10" y="19" width="2" height="1" fill={W} />

      {/* Little white front paws */}
      <rect x="6" y="20" width="3" height="2" fill={W} />
      <rect x="13" y="20" width="3" height="2" fill={W} />
      <rect x="5" y="20" width="1" height="2" fill={K} />
      <rect x="9" y="20" width="4" height="1" fill={K} />
      <rect x="16" y="20" width="1" height="2" fill={K} />
      <rect x="6" y="22" width="3" height="1" fill={K} />
      <rect x="13" y="22" width="3" height="1" fill={K} />

      {/* Wagging curved cat tail on right side */}
      {tailUp ? (
        <>
          <rect x="17" y="18" width="2" height="2" fill={K} />
          <rect x="18" y="17" width="2" height="2" fill={B} />
          <rect x="19" y="15" width="2" height="3" fill={K} />
          <rect x="20" y="15" width="1" height="2" fill={B} />
          <rect x="20" y="14" width="2" height="1" fill={W} />
        </>
      ) : (
        <>
          <rect x="17" y="19" width="3" height="2" fill={K} />
          <rect x="18" y="19" width="2" height="1" fill={B} />
          <rect x="20" y="17" width="2" height="3" fill={K} />
          <rect x="21" y="17" width="1" height="2" fill={B} />
          <rect x="21" y="16" width="2" height="1" fill={W} />
        </>
      )}
    </svg>
  );
}
