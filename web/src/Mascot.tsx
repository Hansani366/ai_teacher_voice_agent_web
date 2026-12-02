// Aliya, the helper elephant (ux/ui_ux_v4.html, "Mascot states"). The shapes,
// classes and transform origins are copied from the design, so the CSS
// animations in styles.css move the same parts. The mascot is always
// aria-hidden: the state is said in the text under it.

import type { CSSProperties } from "react";

export type Look =
  | "idle" | "connecting" | "listening" | "thinking" | "speaking"
  | "right" | "try_again" | "wrong" | "score"
  // The treasure: the score look in a festive cloth and necklace
  | "festive"
  // The still head in the app header
  | "logo";

const o = (x: number, y: number, extra?: CSSProperties): CSSProperties => ({ transformOrigin: `${x}px ${y}px`, ...extra });

const ROOT: Partial<Record<Look, string>> = {
  idle: "a-breathe", right: "a-hop", try_again: "a-tilt", score: "a-cheer", festive: "a-cheer",
};

/** The Golden Elephant sticker: the same elephant in gold. */
const GOLD = { "--ele": "#F2B630", "--ele-ear": "#FFE08A", "--ele-dark": "#B9811A" } as CSSProperties;

/** The festive cloth on the head and the necklace (treasure celebration). */
function Costume() {
  const gold = "#F2B630";
  const dots: [number, number, number][] = [
    [92, 76, 3], [110, 72, 3], [128, 76, 3], [101, 84, 3], [119, 84, 3],
    [84, 92, 3.4], [98, 96, 3.4], [110, 97, 3.4], [122, 96, 3.4], [136, 92, 3.4],
  ];
  return (
    <>
      <path d="M72 60 Q110 38 148 60 L140 86 Q110 98 80 86 Z" fill="var(--coral)" stroke={gold} strokeWidth="4" strokeLinejoin="round" />
      <path d="M84 66 Q110 52 136 66" stroke={gold} strokeWidth="3" fill="none" />
      {dots.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={gold} />)}
      <circle cx="110" cy="58" r="6" fill="var(--sky)" stroke={gold} strokeWidth="2.5" />
    </>
  );
}

function Necklace() {
  const beads: [number, number, string][] = [
    [66, 132, "var(--coral)"], [80, 142, "#FFFFFF"], [96, 148, "var(--coral)"],
    [124, 148, "var(--coral)"], [140, 142, "#FFFFFF"], [154, 132, "var(--coral)"],
  ];
  return (
    <>
      {beads.map(([cx, cy, fill]) => (
        <g key={cx}><circle cx={cx} cy={cy} r="7" fill={fill} /><circle cx={cx} cy={cy} r="2.6" fill="#F2B630" /></g>
      ))}
    </>
  );
}

function Ears({ look }: { look: Look }) {
  const flap = look === "listening";
  const sleepy = look === "idle";
  return (
    <>
      <g className={flap ? "a-flapL" : ""} style={o(84, 76, sleepy ? { transform: "rotate(6deg)" } : undefined)}>
        <ellipse cx="54" cy="104" rx="42" ry="50" fill="var(--ele)" />
        <ellipse cx="58" cy="106" rx="27" ry="34" fill="var(--ele-ear)" />
      </g>
      <g className={flap ? "a-flapR" : ""} style={o(136, 76, sleepy ? { transform: "rotate(-6deg)" } : undefined)}>
        <ellipse cx="166" cy="104" rx="42" ry="50" fill="var(--ele)" />
        <ellipse cx="162" cy="106" rx="27" ry="34" fill="var(--ele-ear)" />
      </g>
    </>
  );
}

function Eyes({ look }: { look: Look }) {
  if (look === "idle") {
    return <path d="M83 100 q7 6 14 0 M123 100 q7 6 14 0" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />;
  }
  if (look === "right" || look === "score" || look === "festive") {
    return <path d="M83 102 q7 -9 14 0 M123 102 q7 -9 14 0" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />;
  }
  if (look === "thinking") {
    // Eyes look up
    return (
      <g style={o(110, 98)}>
        <circle cx="90" cy="96" r="8" fill="var(--ink)" /><circle cx="130" cy="96" r="8" fill="var(--ink)" />
        <circle cx="92" cy="91" r="2.8" fill="#FFFFFF" /><circle cx="132" cy="91" r="2.8" fill="#FFFFFF" />
      </g>
    );
  }
  if (look === "try_again") {
    return (
      <g style={o(110, 98)}>
        <circle cx="90" cy="98" r="8" fill="var(--ink)" /><circle cx="130" cy="98" r="8" fill="var(--ink)" />
        <circle cx="90" cy="95" r="2.8" fill="#FFFFFF" /><circle cx="130" cy="95" r="2.8" fill="#FFFFFF" />
      </g>
    );
  }
  return (
    <g className={look === "logo" ? "" : "a-blink"} style={o(110, 98)}>
      <circle cx="90" cy="98" r="8" fill="var(--ink)" /><circle cx="130" cy="98" r="8" fill="var(--ink)" />
      <circle cx="92" cy="95" r="2.8" fill="#FFFFFF" /><circle cx="132" cy="95" r="2.8" fill="#FFFFFF" />
    </g>
  );
}

function Trunk({ look }: { look: Look }) {
  if (look === "connecting" || look === "score" || look === "festive") {
    // Trunk up: waves hello when connecting, cheers on the score
    return (
      <g className={look === "connecting" ? "a-wavetrunk" : ""} style={o(110, 116)}>
        <path d="M110 116 C108 96 126 78 146 70 C156 66 164 72 160 80" fill="none" stroke="var(--ele)" strokeWidth="24" strokeLinecap="round" />
        <path d="M118 100 l10 -8 M126 92 l9 -6" stroke="var(--ele-dark)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g className={look === "speaking" ? "a-sway" : ""} style={o(110, 116)}>
      <path d="M110 116 C110 148 102 166 118 176 C126 181 134 176 132 168" fill="none" stroke="var(--ele)" strokeWidth="24" strokeLinecap="round" />
      <path d="M100 136 h20 M100 150 h19" stroke="var(--ele-dark)" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function Mouth({ look }: { look: Look }) {
  if (look === "idle" || look === "logo") return null;
  if (look === "speaking") {
    return <ellipse className="a-talk" cx="134" cy="132" rx="7" ry="5" fill="var(--coral-text)" style={o(134, 132)} />;
  }
  if (look === "thinking" || look === "try_again" || look === "wrong") {
    return <path d="M128 131 q6 3 12 0" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />;
  }
  return <path d="M127 128 q7 8 14 0" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />;
}

const star = (x: number, y: number) =>
  `M${x} ${y - 11} L${x + 3} ${y - 3} L${x + 11} ${y} L${x + 3} ${y + 3} L${x} ${y + 11} L${x - 3} ${y + 3} L${x - 11} ${y} L${x - 3} ${y - 3} Z`;
const leaf = (x: number, y: number) => `M${x} ${y - 12} C${x + 10} ${y - 6} ${x + 10} ${y + 6} ${x} ${y + 12} C${x - 10} ${y + 6} ${x - 10} ${y - 6} ${x} ${y - 12} Z`;

/** Stars and leaves that pop out on a right answer (4) and on the score (6). */
function Confetti({ more }: { more: boolean }) {
  return (
    <>
      <g className="a-pop" style={o(34, 46)}><path d={star(34, 46)} fill="var(--sun)" /></g>
      <g className="a-pop2" style={o(190, 40)}><path d={leaf(190, 40)} fill="var(--leaf)" transform="rotate(35 190 40)" /></g>
      <g className="a-pop2" style={o(196, 150)}><path d={star(196, 150)} fill="var(--sun)" /></g>
      <g className="a-pop" style={o(26, 140)}><path d={leaf(26, 140)} fill="var(--leaf)" transform="rotate(-30 26 140)" /></g>
      {more && (
        <>
          <g className="a-pop2" style={o(70, 20)}><path d={star(70, 20)} fill="var(--coral)" /></g>
          <g className="a-pop" style={o(150, 18)}><path d={leaf(150, 18)} fill="var(--sky)" transform="rotate(20 150 18)" /></g>
        </>
      )}
    </>
  );
}

function Extras({ look }: { look: Look }) {
  switch (look) {
    case "idle":
      return <path className="a-zz" d="M162 46 h11 l-11 12 h11" fill="none" stroke="var(--sky)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={o(168, 52)} />;
    case "thinking":
      return (
        <>
          <circle className="a-dot1" cx="156" cy="34" r="5.5" fill="var(--sky)" style={o(156, 34)} />
          <circle className="a-dot2" cx="172" cy="34" r="5.5" fill="var(--sky)" style={o(172, 34)} />
          <circle className="a-dot3" cx="188" cy="34" r="5.5" fill="var(--sky)" style={o(188, 34)} />
        </>
      );
    case "speaking":
      return (
        <>
          <path className="a-wave1" d="M176 112 q9 12 0 24" fill="none" stroke="var(--leaf)" strokeWidth="4.5" strokeLinecap="round" />
          <path className="a-wave2" d="M188 102 q15 22 0 44" fill="none" stroke="var(--leaf)" strokeWidth="4.5" strokeLinecap="round" />
        </>
      );
    case "right":
      return <Confetti more={false} />;
    case "score":
    case "festive":
      return <Confetti more />;
    case "try_again":
      return (
        <g className="a-sign" style={o(182, 40)}>
          <circle cx="182" cy="40" r="19" fill="var(--sun)" />
          <path d="M175 34 q0 -8 7 -8 q8 0 8 7 q0 5 -6 7 q-2 1 -2 4 v2" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="182" cy="53" r="2.4" fill="var(--ink)" />
        </g>
      );
    case "wrong":
      // Calm, holds a book
      return (
        <g>
          <path d="M86 176 l30 7 l30 -7 v28 l-30 7 l-30 -7 Z" fill="var(--book)" stroke="var(--sky)" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M116 183 v28 M94 186 l14 3 M94 194 l14 3 M124 189 l14 -3 M124 197 l14 -3" stroke="var(--sky)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

export function Mascot({ look, size = 200, gold = false }: { look: Look; size?: number; gold?: boolean }) {
  return (
    // key: a new look restarts the one-shot animations (hop, pop, tilt)
    <svg key={look} className="m mascot" aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 220 220"
         style={gold ? GOLD : undefined}>
      {look === "listening" && (
        <circle className="a-pulse" cx="110" cy="110" r="98" fill="none" stroke="var(--sky)" strokeWidth="6" style={o(110, 110)} />
      )}
      <g className={ROOT[look] ?? ""} style={o(110, 190)}>
        <Ears look={look} />
        <ellipse cx="110" cy="100" rx="54" ry="52" fill="var(--ele)" />
        {look === "festive" && <Costume />}
        <path d="M110 50 C104 40 106 30 116 26 C120 36 118 44 110 50 Z" fill="var(--leaf)" />
        <path d="M110 50 L114 34" stroke="var(--leaf-press)" strokeWidth="2" strokeLinecap="round" />
        {look === "festive" && <Necklace />}
        <circle cx="78" cy="120" r="8" fill="var(--cheek)" opacity=".4" />
        <circle cx="142" cy="120" r="8" fill="var(--cheek)" opacity=".4" />
        <Eyes look={look} />
        <Trunk look={look} />
        <Mouth look={look} />
      </g>
      <Extras look={look} />
    </svg>
  );
}

/** Elephant footprints: one for each quiz question. */
export function Feet({ filled, total, size = 26 }: { filled: boolean[]; total: number; size?: number }) {
  return (
    <div className="feet" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        const color = filled[i] ? "var(--leaf)" : "var(--border)";
        return (
          <svg key={i} aria-hidden="true" focusable="false" width={size} height={Math.round(size * 24 / 26)} viewBox="0 0 26 24">
            <ellipse cx="13" cy="14" rx="9" ry="8" fill={color} />
            <circle cx="6" cy="5" r="2.6" fill={color} />
            <circle cx="13" cy="3.2" r="2.6" fill={color} />
            <circle cx="20" cy="5" r="2.6" fill={color} />
          </svg>
        );
      })}
    </div>
  );
}

const ICONS = {
  next: "M5 12h14M13 6l6 6-6 6",
  send: "M4 12h14M12 5l7 7-7 7",
  back: "M19 12H5M11 6l-6 6 6 6",
  retry: "M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4",
  check: "M5 12.5l4.5 4.5L19 7.5",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  book: "M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1z M12 6.5V20",
  chip: "M9.5 2.5v3.5M14.5 2.5v3.5M9.5 18v3.5M14.5 18v3.5M2.5 9.5H6M2.5 14.5H6M18 9.5h3.5M18 14.5h3.5",
  dots: "M6 12h.01M12 12h.01M18 12h.01",
  waves: "M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4",
  mic: "M5 11a7 7 0 0 0 14 0M12 18v3",
  clock: "M12 7v5l3 2",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z",
  chart: "M5 20V12M12 20V5M19 20v-9M3 20h18",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8",
  play: "M8 5l11 7-11 7z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  users: "M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M21 20v-1a4 4 0 0 0-3-3.9M15.5 3.6a4 4 0 0 1 0 7.8",
  speaker: "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7",
  device: "M11 18h2",
  sun: "M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
} as const;

export type IconName = keyof typeof ICONS;

/** The line icons of the design (24 x 24, round strokes). */
export function Icon({ name, size = 20, width = 2.4, color = "currentColor" }:
  { name: IconName; size?: number; width?: number; color?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {name === "chip" && <rect x="6" y="6" width="12" height="12" rx="2.5" />}
      {name === "mic" && <rect x="9" y="3" width="6" height="11" rx="3" />}
      {name === "clock" && <circle cx="12" cy="12" r="9" />}
      {name === "sliders" && <><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>}
      {name === "users" && <circle cx="9.5" cy="7.5" r="4" />}
      {name === "device" && <rect x="7" y="3" width="10" height="18" rx="2.5" />}
      {name === "sun" && <circle cx="12" cy="12" r="4" />}
      <path d={ICONS[name]} />
    </svg>
  );
}

/** The stop square in the header. */
export function StopIcon() {
  return (
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="var(--coral-text)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}
