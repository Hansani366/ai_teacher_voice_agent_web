// Game pictures from ux/ui_ux_v4.html: the coin, the treasure chest, the
// places on the path map and the animal stickers. Shapes and colours are
// copied from the design. All pictures are aria-hidden: the text next to
// them says what they show.

import type { CSSProperties, ReactNode } from "react";

import type { StickerId } from "./game";
import { Mascot } from "./Mascot";

const hidden = { "aria-hidden": true, focusable: false } as const;

/** A gold coin with a star. */
export function Coin({ size = 20 }: { size?: number }) {
  return (
    <svg {...hidden} width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none" }}>
      <circle cx="12" cy="12" r="10.5" fill="#F2B630" stroke="#B9811A" strokeWidth="2" />
      <circle cx="12" cy="12" r="6.6" fill="none" stroke="#B9811A" strokeWidth="1.4" opacity=".7" />
      <path d="M12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14.2l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#B9811A" />
    </svg>
  );
}

/** The treasure chest. `open` shows the coins inside and lifts the lid once. */
export function Chest({ width, open = false }: { width: number; open?: boolean }) {
  return (
    <svg {...hidden} width={width} height={Math.round(width * 102 / 120)} viewBox="0 0 120 102" style={{ overflow: "visible" }}>
      {open && (
        <>
          <ellipse cx="60" cy="48" rx="46" ry="12" fill="#FFE9A8" />
          <circle cx="40" cy="46" r="7" fill="#F2B630" stroke="#B9811A" strokeWidth="2" />
          <circle cx="58" cy="42" r="7" fill="#F2B630" stroke="#B9811A" strokeWidth="2" />
          <circle cx="76" cy="46" r="7" fill="#F2B630" stroke="#B9811A" strokeWidth="2" />
          <path d="M86 40 l6 -8 l6 8 l-6 8 Z" fill="var(--sky)" />
          <path d="M24 42 l5 -7 l5 7 l-5 7 Z" fill="var(--coral)" />
        </>
      )}
      <rect x="10" y="48" width="100" height="48" rx="9" fill="#9C5B2E" />
      <rect x="10" y="60" width="100" height="8" fill="#F2B630" />
      <rect x="22" y="48" width="9" height="48" fill="#F2B630" />
      <rect x="89" y="48" width="9" height="48" fill="#F2B630" />
      <rect x="51" y="54" width="18" height="20" rx="4" fill="#F2B630" stroke="#B9811A" strokeWidth="2" />
      <circle cx="60" cy="62" r="2.6" fill="#5B3B24" />
      <path d="M60 63 v5" stroke="#5B3B24" strokeWidth="2.4" strokeLinecap="round" />
      <g className={open ? "a-lid" : ""} style={{ transformOrigin: "14px 48px" }}>
        <path d="M10 50 V34 Q10 12 60 12 Q110 12 110 34 V50 Z" fill="#B06A35" />
        <path d="M10 40 Q60 30 110 40" stroke="#F2B630" strokeWidth="7" fill="none" />
        <rect x="22" y="16" width="9" height="34" fill="#F2B630" />
        <rect x="89" y="16" width="9" height="34" fill="#F2B630" />
      </g>
    </svg>
  );
}

/** The places of the path: village, paddy fields, tea hills, waterfall, beach,
 *  temple, tank (wewa), forest. The first five are the design's. The last three
 *  let a grade with eight topics (grade 7) have a new place at every stop.
 *  A longer path uses them again in the same order. */
export const PLACE_COUNT = 8;

export function PlaceIcon({ place, size, style }: { place: number; size: number; style?: CSSProperties }) {
  let art;
  switch (place % PLACE_COUNT) {
    case 0:
      art = (
        <>
          <rect x="10" y="24" width="28" height="16" rx="2" fill="var(--sun)" />
          <path d="M6 26 L24 10 L42 26 Z" fill="var(--coral)" />
          <rect x="20" y="30" width="8" height="10" rx="1" fill="var(--ink)" opacity=".75" />
        </>
      );
      break;
    case 1:
      art = (
        <>
          <path d="M4 38 h40" stroke="var(--sky)" strokeWidth="3" strokeLinecap="round" />
          <path d="M12 36 C11 26 8 20 6 16 M12 36 C13 26 16 20 18 14 M24 36 C23 24 20 18 18 12 M24 36 C25 24 28 18 30 12 M36 36 C35 26 32 20 30 16 M36 36 C37 26 40 20 42 16"
                fill="none" stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 2:
      art = (
        <>
          <path d="M2 40 C10 18 22 16 30 28 C34 20 42 20 46 30 V40 Z" fill="var(--leaf)" />
          <path d="M10 34 q6 -4 12 0 M16 28 q5 -3 10 0 M32 34 q5 -3 10 0" fill="none" stroke="var(--leaf-bg)" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
      break;
    case 3:
      art = (
        <>
          <path d="M4 40 V16 C10 10 16 12 18 18 V40 Z M44 40 V14 C38 10 32 12 30 18 V40 Z" fill="var(--ele)" />
          <path d="M20 12 V34 M24 12 V36 M28 12 V34" stroke="var(--sky)" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="24" cy="40" rx="14" ry="4" fill="var(--sky)" />
        </>
      );
      break;
    case 4:
      art = (
        <>
          <circle cx="34" cy="14" r="7" fill="var(--sun)" />
          <path d="M4 28 q5 -4 10 0 t10 0 t10 0 t10 0 M4 36 q5 -4 10 0 t10 0 t10 0 t10 0" fill="none" stroke="var(--sky)" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 5:
      // Temple: a white dagoba with a gold spire
      art = (
        <>
          <rect x="8" y="36" width="32" height="5" rx="1.5" fill="var(--ele)" />
          <path d="M11 36 C11 20 37 20 37 36 Z" fill="#FFFDF7" stroke="var(--ele-dark)" strokeWidth="2" />
          <rect x="20" y="17" width="8" height="5" rx="1" fill="var(--sun)" />
          <path d="M24 4 L27 17 H21 Z" fill="var(--sun)" />
        </>
      );
      break;
    case 6:
      // Tank (wewa): still water with a lotus and the green bund behind it
      art = (
        <>
          <path d="M2 22 C14 14 34 14 46 22 V26 H2 Z" fill="var(--leaf)" />
          <ellipse cx="24" cy="34" rx="21" ry="9" fill="var(--sky)" />
          <path d="M24 26 C20 30 21 34 24 35 C27 34 28 30 24 26 Z M18 31 C17 34 20 36 24 35 C21 34 19 32 18 31 Z M30 31 C31 34 28 36 24 35 C27 34 29 32 30 31 Z" fill="var(--coral)" />
        </>
      );
      break;
    default:
      // Forest: three trees
      art = (
        <>
          <path d="M12 6 L22 26 H2 Z M36 4 L47 26 H25 Z M24 14 L34 34 H14 Z" fill="var(--leaf)" />
          <path d="M12 26 V36 M36 26 V36 M24 34 V42" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" opacity=".75" />
        </>
      );
  }
  return <svg {...hidden} width={size} height={size} viewBox="0 0 48 48" style={style}>{art}</svg>;
}

// ---------- stickers ----------
const peacockFeather = (angle: number) => (
  <g key={angle} transform={`rotate(${angle} 50 66)`}>
    <ellipse cx="50" cy="34" rx="8" ry="20" fill="#2A9D8F" />
    <circle cx="50" cy="24" r="5" fill="#F6C140" />
    <circle cx="50" cy="24" r="2.6" fill="#1D4E89" />
  </g>
);

/** The animal on each sticker (the golden one is Aliya, drawn by StickerArt). */
const ANIMALS: Record<Exclude<StickerId, "golden">, { bg: string; art: ReactNode }> = {
  // Peacock
  first_steps: {
    bg: "var(--sky-bg)",
    art: (
      <>
        {[-60, -30, 0, 30, 60].map(peacockFeather)}
        <ellipse cx="50" cy="66" rx="10" ry="15" fill="#2F6FB0" />
        <circle cx="50" cy="46" r="8" fill="#2F6FB0" />
        <path d="M50 38 v-8 M46 39 l-3 -7 M54 39 l3 -7" stroke="#2F6FB0" strokeWidth="2" strokeLinecap="round" />
        <circle cx="50" cy="30" r="2.2" fill="#2F6FB0" /><circle cx="43" cy="32" r="2.2" fill="#2F6FB0" /><circle cx="57" cy="32" r="2.2" fill="#2F6FB0" />
        <circle cx="52.5" cy="45" r="2" fill="#FFFFFF" />
        <path d="M57 47 l5 1.5 l-5 1.5 Z" fill="#E8735A" />
      </>
    ),
  },
  // Kingfisher
  sharp_eye: {
    bg: "var(--sun-bg)",
    art: (
      <>
        <path d="M18 74 H84" stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
        <path d="M24 70 L14 82 L30 74 Z" fill="#23709F" />
        <ellipse cx="44" cy="58" rx="22" ry="15" fill="#2C8FD0" transform="rotate(-18 44 58)" />
        <ellipse cx="50" cy="64" rx="13" ry="9" fill="#E88A3C" />
        <circle cx="62" cy="40" r="13" fill="#2C8FD0" />
        <path d="M72 37 L94 44 L72 46 Z" fill="#D9482B" />
        <circle cx="65" cy="38" r="3.6" fill="#18261E" /><circle cx="66" cy="37" r="1.3" fill="#FFFFFF" />
        <path d="M54 46 q4 4 10 2" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  // Turtle
  keep_going: {
    bg: "var(--leaf-bg)",
    art: (
      <>
        <ellipse cx="30" cy="70" rx="7" ry="5" fill="#8CCB8F" /><ellipse cx="66" cy="70" rx="7" ry="5" fill="#8CCB8F" />
        <circle cx="80" cy="58" r="9" fill="#8CCB8F" /><circle cx="83" cy="56" r="2" fill="#18261E" />
        <path d="M16 66 C18 38 36 28 48 28 C62 28 78 40 78 66 Z" fill="#3E9B5A" />
        <path d="M47 32 L38 44 L47 56 L58 56 L64 44 L56 32 M38 44 L24 50 M64 44 L76 52 M47 56 L44 66 M58 56 L62 66"
              fill="none" stroke="#2A6B3E" strokeWidth="2.5" strokeLinejoin="round" />
      </>
    ),
  },
  // Loris
  quiz_explorer: {
    bg: "var(--coral-bg)",
    art: (
      <>
        <circle cx="28" cy="32" r="8" fill="#9C7049" /><circle cx="72" cy="32" r="8" fill="#9C7049" />
        <circle cx="50" cy="54" r="28" fill="#B98A5E" />
        <ellipse cx="38" cy="52" rx="11" ry="13" fill="#5B3B24" /><ellipse cx="62" cy="52" rx="11" ry="13" fill="#5B3B24" />
        <path d="M50 30 V60" stroke="#F3E6D6" strokeWidth="5" strokeLinecap="round" />
        <circle cx="38" cy="52" r="8" fill="#F6C140" /><circle cx="62" cy="52" r="8" fill="#F6C140" />
        <circle cx="38" cy="52" r="4" fill="#18261E" /><circle cx="62" cy="52" r="4" fill="#18261E" />
        <circle cx="40" cy="50" r="1.5" fill="#FFFFFF" /><circle cx="64" cy="50" r="1.5" fill="#FFFFFF" />
        <ellipse cx="50" cy="66" rx="4" ry="3" fill="#3B2616" />
      </>
    ),
  },
  // Butterfly
  new_place: {
    bg: "var(--sky-bg)",
    art: (
      <>
        <ellipse cx="34" cy="38" rx="16" ry="18" fill="#F6C140" transform="rotate(-20 34 38)" />
        <ellipse cx="66" cy="38" rx="16" ry="18" fill="#F6C140" transform="rotate(20 66 38)" />
        <ellipse cx="36" cy="66" rx="12" ry="13" fill="#E8735A" /><ellipse cx="64" cy="66" rx="12" ry="13" fill="#E8735A" />
        <circle cx="32" cy="36" r="5" fill="#FFFFFF" opacity=".8" /><circle cx="68" cy="36" r="5" fill="#FFFFFF" opacity=".8" />
        <ellipse cx="50" cy="52" rx="4" ry="22" fill="#18261E" />
        <path d="M48 32 q-6 -12 -12 -14 M52 32 q6 -12 12 -14" stroke="#18261E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
};

/** A sticker. Earned: in colour, a little tilted. Not yet: a grey shadow in a
 *  dashed circle. `plain` draws the earned sticker on the surface colour (the
 *  "new sticker" card on the score screen). */
export function StickerArt({ id, earned, size = 120, plain = false }:
  { id: StickerId; earned: boolean; size?: number; plain?: boolean }) {
  if (id === "golden") {
    return earned ? (
      <span className="sticker-gold" style={{ width: size, height: size }}>
        <Mascot look="logo" size={Math.round(size * 0.7)} gold />
      </span>
    ) : (
      <span className="sticker-gold locked" style={{ width: size, height: size }}>
        <span className="sticker-shadow"><Mascot look="logo" size={Math.round(size * 0.7)} gold /></span>
      </span>
    );
  }
  const animal = ANIMALS[id];
  if (!earned) {
    return (
      <svg {...hidden} width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="var(--surface-2)" stroke="var(--border)" strokeWidth="3" strokeDasharray="6 6" />
        <g opacity=".22" style={{ filter: "grayscale(1)" }}>{animal.art}</g>
      </svg>
    );
  }
  return (
    <svg {...hidden} width={size} height={size} viewBox="0 0 100 100" style={plain ? undefined : { transform: "rotate(-4deg)" }}>
      <circle cx="50" cy="50" r="47" fill={plain ? "var(--surface)" : animal.bg} stroke="var(--surface)" strokeWidth="5" />
      <g>{animal.art}</g>
    </svg>
  );
}
