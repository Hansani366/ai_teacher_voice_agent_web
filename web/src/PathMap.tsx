// The learning path map of the home screen (ux/ui_ux_v4.html, "Web · Home:
// learning path map"). A wide map for tablets and computers and a tall map for
// phones; CSS shows one of them. Each topic is a stop on the path, and the big
// treasure waits at the end. The path is green up to the stop the child is at.
//
// The design has five stops. A grade can have from one to eight topics, so the
// stops are placed along the design's path by length: with five topics they sit
// exactly where the design puts them.

import { useMemo } from "react";

import { Chest, Coin, PlaceIcon } from "./Art";
import { COIN, type Path } from "./game";
import { WIDE_SCENERY, TALL_SCENERY } from "./mapArt";
import { Icon, Mascot } from "./Mascot";
import { t } from "./text";

type Pt = [number, number];
type Seg = [Pt, Pt, Pt, Pt];

interface Layout {
  name: "wide" | "tall";
  width: number;
  height: number;
  scenery: string;
  /** From the start flag through the five design stops to the treasure */
  segs: Seg[];
  stopWidth: number;
  circle: number;
  icon: number;
  treasureWidth: number;
  treasureCircle: number;
  chest: number;
  mascot: number;
  /** Show the topic name under the place name */
  subtitle: boolean;
}

/** Cubic segments written as the design's path: start point, then "C c1 c2 end" for each. */
function segments(start: Pt, rest: [Pt, Pt, Pt][]): Seg[] {
  const out: Seg[] = [];
  let from = start;
  for (const [c1, c2, end] of rest) {
    out.push([from, c1, c2, end]);
    from = end;
  }
  return out;
}

const WIDE: Layout = {
  name: "wide", width: 1200, height: 660, scenery: WIDE_SCENERY,
  segs: segments([50, 640], [
    [[68, 622], [105, 571], [160, 535]],
    [[215, 499], [313, 478], [380, 425]],
    [[447, 372], [494, 220], [560, 215]],
    [[626, 210], [704, 347], [775, 395]],
    [[846, 443], [930, 530], [985, 505]],
    [[1040, 480], [1085, 288], [1105, 245]],
  ]),
  stopWidth: 166, circle: 86, icon: 51, treasureWidth: 180, treasureCircle: 100, chest: 72, mascot: 62,
  subtitle: true,
};

const TALL: Layout = {
  name: "tall", width: 360, height: 1260, scenery: TALL_SCENERY,
  segs: segments([200, 1250], [
    [[185, 1227], [101, 1165], [110, 1110]],
    [[119, 1055], [256, 983], [255, 920]],
    [[254, 857], [106, 793], [105, 730]],
    [[104, 667], [246, 601], [250, 540]],
    [[254, 479], [135, 430], [130, 365]],
    [[125, 300], [205, 186], [220, 150]],
  ]),
  stopWidth: 152, circle: 72, icon: 43, treasureWidth: 166, treasureCircle: 86, chest: 61, mascot: 54,
  subtitle: false,
};

const pathD = (segs: Seg[]) =>
  `M ${segs[0][0].join(" ")} ` + segs.map(([, a, b, c]) => `C ${a.join(" ")} ${b.join(" ")} ${c.join(" ")}`).join(" ");

function cubic([p0, p1, p2, p3]: Seg, u: number): Pt {
  const v = 1 - u;
  const a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

const STEPS = 48;

/** Points along the path by length. A position p goes from 0 (the flag) to
 *  segs.length (the treasure); whole numbers are the design's stops. */
function measure(segs: Seg[]) {
  const tables = segs.map((seg) => {
    const pts: Pt[] = [];
    const lens: number[] = [0];
    for (let i = 0; i <= STEPS; i++) {
      const pt = cubic(seg, i / STEPS);
      if (i > 0) {
        const prev = pts[i - 1];
        lens.push(lens[i - 1] + Math.hypot(pt[0] - prev[0], pt[1] - prev[1]));
      }
      pts.push(pt);
    }
    return { pts, lens, length: lens[STEPS] };
  });
  const before = tables.map((_, i) => tables.slice(0, i).reduce((sum, x) => sum + x.length, 0));
  const total = tables.reduce((sum, x) => sum + x.length, 0);

  const locate = (p: number) => {
    const k = Math.min(Math.floor(p), segs.length - 1);
    const table = tables[k];
    const want = (p - k) * table.length;
    let i = 1;
    while (i < STEPS && table.lens[i] < want) i++;
    const span = table.lens[i] - table.lens[i - 1] || 1;
    const f = Math.min(1, Math.max(0, (want - table.lens[i - 1]) / span));
    const [a, b] = [table.pts[i - 1], table.pts[i]];
    return { k, want, point: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] as Pt };
  };
  return {
    pointAt: (p: number) => locate(p).point,
    /** How much of the whole path lies before p, from 0 to 1 */
    shareAt: (p: number) => {
      const { k, want } = locate(p);
      return (before[k] + want) / total;
    },
  };
}

/** Where stop i of n sits: on the design's stops when n is 5, else spread
 *  evenly between the first and the last design stop. */
function stopPosition(i: number, n: number): number {
  if (n === 1) return 3;
  return 1 + (i * 4) / (n - 1);
}

export function PathMap({ path, selected, onSelect, treasureReady, treasureOpened }: {
  path: Path;
  /** The selected stop; path.stops.length is the treasure */
  selected: number;
  onSelect: (index: number) => void;
  treasureReady: boolean;
  treasureOpened: boolean;
}) {
  return (
    <section aria-label={t.mapLabel}>
      {[WIDE, TALL].map((layout) => (
        <OneMap key={layout.name} layout={layout} path={path} selected={selected} onSelect={onSelect}
                treasureReady={treasureReady} treasureOpened={treasureOpened} />
      ))}
    </section>
  );
}

function OneMap({ layout, path, selected, onSelect, treasureReady, treasureOpened }: {
  layout: Layout;
  path: Path;
  selected: number;
  onSelect: (index: number) => void;
  treasureReady: boolean;
  treasureOpened: boolean;
}) {
  const n = path.stops.length;
  const geo = useMemo(() => measure(layout.segs), [layout]);
  const d = pathD(layout.segs);
  const end = layout.segs.length;
  const hereAt = path.here >= n ? end : stopPosition(path.here, n);
  const walked = Math.round(geo.shareAt(hereAt) * 1000);
  const maskId = `walked-${layout.name}`;
  // Many stops: the place name alone keeps the labels apart
  const subtitle = layout.subtitle && n <= 5;
  const stopWidth = n > 5 ? layout.stopWidth - 26 : layout.stopWidth;

  const place = (x: number, y: number, width: number, circle: number) => ({
    left: `${(x / layout.width) * 100}%`,
    top: `${(y / layout.height) * 100}%`,
    width,
    marginLeft: -width / 2,
    marginTop: -circle / 2,
  });

  const here = (
    <>
      <span className="a-pulse stop-pulse" aria-hidden="true" />
      <span className="a-cheer stop-mascot" aria-hidden="true" style={{ top: -layout.mascot - 8, marginLeft: -layout.mascot / 2 }}>
        <Mascot look="logo" size={layout.mascot} />
      </span>
    </>
  );

  const [tx, ty] = geo.pointAt(end);
  const treasureSelected = selected === n;
  const treasureStatus = treasureOpened ? t.treasureOpened : treasureReady ? t.openMe : t.finishAll;

  return (
    <div className={`map map-${layout.name}`}>
      <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${layout.width} ${layout.height}`} className="map-svg">
        <g dangerouslySetInnerHTML={{ __html: layout.scenery }} />
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={layout.width} height={layout.height}>
            <path d={d} stroke="#FFFFFF" strokeWidth="20" fill="none" pathLength={1000} strokeDasharray={`${walked} 2000`} />
          </mask>
        </defs>
        <path d={d} stroke="var(--map-edge)" strokeWidth={layout.name === "wide" ? 40 : 34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="var(--map-path)" strokeWidth={layout.name === "wide" ? 30 : 26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="var(--map-dash)" strokeWidth="7" strokeDasharray="0.1 18" fill="none" strokeLinecap="round" />
        <path d={d} stroke="var(--leaf)" strokeWidth="7" strokeDasharray="0.1 18" fill="none" strokeLinecap="round" mask={`url(#${maskId})`} />
      </svg>

      {path.stops.map((stop) => {
        const [x, y] = geo.pointAt(stopPosition(stop.index, n));
        const picked = stop.index === selected;
        const lit = stop.state !== "next";
        const placeName = t.places[stop.index % t.places.length];
        const status = t.stopStatus[stop.state];
        const coinText = stop.state === "done" ? t.coinsEarnedShort(COIN) : `+${COIN}`;
        return (
          <button key={stop.topic.id} type="button" className={`stop stop-${stop.state}`}
                  style={place(x, y, stopWidth, layout.circle)}
                  aria-pressed={picked} onClick={() => onSelect(stop.index)}
                  aria-label={t.stopAria(stop.index + 1, placeName, stop.topic.title_si, status, coinText)}>
            <span className="stop-circle" style={{
              width: layout.circle, height: layout.circle,
              background: stop.state === "done" ? "var(--leaf-bg)" : stop.state === "here" ? "var(--surface)" : "var(--surface-2)",
              boxShadow: `0 0 0 5px ${picked ? "var(--sky)" : lit ? "var(--leaf)" : "var(--border)"}, 0 8px 0 rgba(0,0,0,.12)`,
            }}>
              {stop.state === "here" && here}
              <PlaceIcon place={stop.index} size={layout.icon} style={{ opacity: lit ? 1 : 0.55 }} />
              {stop.state === "done" && (
                <span className="stop-check" aria-hidden="true"><Icon name="check" size={16} width={3} /></span>
              )}
              <span className="stop-num en" aria-hidden="true">{stop.index + 1}</span>
            </span>
            <span className="stop-pill" style={{ background: picked ? "var(--sky-bg)" : "var(--surface)" }} aria-hidden="true">
              <span className="stop-name">{placeName}</span>
              {subtitle && <span className="stop-topic">{stop.topic.title_si}</span>}
              <span className="stop-coins"><Coin size={16} /><span className="en">{coinText}</span></span>
            </span>
          </button>
        );
      })}

      <button type="button" className="stop stop-treasure" aria-pressed={treasureSelected} onClick={() => onSelect(n)}
              style={place(tx, ty, layout.treasureWidth, layout.treasureCircle)}
              aria-label={t.treasureAria(treasureStatus)}>
        <span className="stop-circle" style={{
          width: layout.treasureCircle, height: layout.treasureCircle, background: "var(--sun-bg)",
          boxShadow: `0 0 0 6px ${treasureSelected ? "var(--sky)" : treasureReady ? "var(--sun)" : "var(--border)"}, 0 8px 0 rgba(0,0,0,.12)`,
        }}>
          {treasureReady && !treasureOpened && here}
          <span className="a-sign" style={{ display: "flex" }}><Chest width={layout.chest} /></span>
        </span>
        <span className="stop-pill" style={{ background: treasureSelected ? "var(--sky-bg)" : "var(--surface)" }} aria-hidden="true">
          <span className="stop-name">{t.treasure}</span>
          <span className="stop-coins">{treasureStatus}</span>
        </span>
      </button>
    </div>
  );
}
