/* Small flat pastel scenes for the top of the main screens: one scene per topic, drawn here as SVG
   (original art, no outside images). Colours come from CSS classes (.sc-*) so they follow the dark and
   light green themes. Decorative only: hidden from screen readers. */

export type Kind =
  | "home" | "hospital" | "services" | "mother" | "period" | "radar" | "burn" | "doctors" | "nosmart"
  | "ambulance" | "pharmacy" | "blood" | "clinic" | "vaccine" | "mental" | "alarms" | "nurse" | "lab"
  | "insurance" | "probashi" | "firstaid" | "ncd" | "fund";

const G = 84; // ground line

/* ---------- shared pieces ---------- */
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="sc-cloud" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="14" ry="6" />
      <circle cx="-5" cy="-4" r="6" />
      <circle cx="4" cy="-6" r="7.5" />
    </g>
  );
}
function Sun({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle className="sc-glow" cx={x} cy={y} r={r + 6} />
      <circle className="sc-sun" cx={x} cy={y} r={r} />
    </g>
  );
}
function Birds({ x, y }: { x: number; y: number }) {
  return (
    <g className="sc-bird" fill="none" strokeWidth="1.3" strokeLinecap="round">
      <path d={`M${x} ${y} q3 -3 6 0 q3 -3 6 0`} />
      <path d={`M${x + 16} ${y + 6} q2.4 -2.4 4.8 0 q2.4 -2.4 4.8 0`} />
    </g>
  );
}
function Land({ road = false }: { road?: boolean }) {
  return (
    <g>
      <path className="sc-hill1" d="M0 74 C40 60 80 62 120 70 C160 78 200 60 250 62 C300 64 330 72 360 68 V84 H0 Z" />
      <path className="sc-hill2" d="M0 80 C60 72 110 74 170 78 C230 82 290 72 360 76 V84 H0 Z" />
      <rect className="sc-ground" x="0" y={G} width="360" height="12" />
      {road && (
        <>
          <rect className="sc-road" x="0" y={G + 2} width="360" height="7" rx="2" />
          <path className="sc-roadline" d={`M8 ${G + 5.5} H352`} strokeWidth="1.3" strokeDasharray="8 7" />
        </>
      )}
    </g>
  );
}
function Tree({ x, s = 1, v = 1 }: { x: number; s?: number; v?: 1 | 2 | 3 }) {
  return (
    <g transform={`translate(${x} ${G}) scale(${s})`}>
      <rect className="sc-trunk" x="-1.4" y="-12" width="2.8" height="12" rx="1.2" />
      {v === 1 && <circle className="sc-tree" cx="0" cy="-18" r="9" />}
      {v === 2 && <ellipse className="sc-tree2" cx="0" cy="-20" rx="6" ry="11" />}
      {v === 3 && (
        <>
          <circle className="sc-tree2" cx="-4" cy="-15" r="6" />
          <circle className="sc-tree" cx="3" cy="-19" r="7" />
        </>
      )}
    </g>
  );
}
function Bush({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g className="sc-tree" transform={`translate(${x} ${G}) scale(${s})`}>
      <circle cx="-5" cy="-3" r="4.5" />
      <circle cx="2" cy="-5" r="5.5" />
      <circle cx="8" cy="-2.5" r="3.5" />
    </g>
  );
}
function Shadow({ x, w }: { x: number; w: number }) {
  return <ellipse className="sc-shadow" cx={x} cy={G + 1.5} rx={w / 2} ry="2.2" />;
}
function Plus({ x, y, s = 1, cls = "sc-acc" }: { x: number; y: number; s?: number; cls?: string }) {
  return <path className={cls} d={`M${x - 1.6 * s} ${y - 5 * s}h${3.2 * s}v${3.4 * s}h${3.4 * s}v${3.2 * s}h${-3.4 * s}v${3.4 * s}h${-3.2 * s}v${-3.4 * s}h${-3.4 * s}v${-3.2 * s}h${3.4 * s}z`} />;
}
/** Building standing on the ground: x = left, w/h size, sign drawn on top. */
function Building({ x, w, h, sign, cols = 3, rows = 2, flag = false }: { x: number; w: number; h: number; sign?: React.ReactNode; cols?: number; rows?: number; flag?: boolean }) {
  const top = G - h;
  const cw = (w - 12) / cols;
  const wins = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      wins.push(<rect key={r + "-" + c} className={(r + c) % 2 ? "sc-win2" : "sc-win"} x={x + 6 + c * cw + 1.5} y={top + 14 + r * 13} width={cw - 3} height="7" rx="1.5" />);
  return (
    <g>
      <Shadow x={x + w / 2} w={w + 10} />
      <rect className="sc-wall" x={x} y={top} width={w} height={h} rx="3" strokeWidth="1" />
      <rect className="sc-roof" x={x - 2} y={top - 3} width={w + 4} height="5" rx="2" />
      {wins}
      <rect className="sc-win2" x={x + w / 2 - 6} y={G - 13} width="12" height="13" rx="1.5" />
      <rect className="sc-acc" x={x + w / 2 - 8} y={G - 15} width="16" height="2.2" rx="1" />
      {flag && (
        <g>
          <path className="sc-trunk" d={`M${x + w - 6} ${top - 3} V${top - 18}`} strokeWidth="1.2" />
          <rect className="sc-acc" x={x + w - 6} y={top - 18} width="9" height="6" />
          <circle className="sc-red" cx={x + w - 2.2} cy={top - 15} r="1.7" />
        </g>
      )}
      {sign}
    </g>
  );
}
function SignBox({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return (
    <g>
      <rect className="sc-wall" x={x - 8} y={y - 8} width="16" height="16" rx="3" strokeWidth="1" />
      {children}
    </g>
  );
}
function House({ x, w = 30, h = 20, roof = "sc-roof" }: { x: number; w?: number; h?: number; roof?: string }) {
  return (
    <g>
      <Shadow x={x + w / 2} w={w + 8} />
      <rect className="sc-wall" x={x} y={G - h} width={w} height={h} rx="2" strokeWidth="1" />
      <path className={roof} d={`M${x - 4} ${G - h + 1} L${x + w / 2} ${G - h - 12} L${x + w + 4} ${G - h + 1} Z`} />
      <rect className="sc-win" x={x + 5} y={G - h + 5} width="7" height="6" rx="1" />
      <rect className="sc-win2" x={x + w - 12} y={G - 11} width="7" height="11" rx="1" />
    </g>
  );
}
function Ambulance({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${2 * x + 62} 0) scale(-1 1)` : undefined}>
      <Shadow x={x + 31} w={64} />
      <rect className="sc-wall" x={x} y={G - 24} width="44" height="20" rx="3" strokeWidth="1" />
      <path className="sc-wall" strokeWidth="1" d={`M${x + 44} ${G - 19} h9 l8 9 v6 h-17 z`} />
      <path className="sc-win2" d={`M${x + 46} ${G - 17} h6 l5 6 h-11 z`} />
      <rect className="sc-red" x={x} y={G - 11} width="61" height="2.4" />
      <Plus x={x + 20} y={G - 16} s={0.9} cls="sc-red" />
      <rect className="sc-blue" x={x + 8} y={G - 27} width="6" height="3" rx="1" />
      <rect className="sc-red" x={x + 15} y={G - 27} width="6" height="3" rx="1" />
      <circle className="sc-dark" cx={x + 12} cy={G - 3} r="5" />
      <circle className="sc-white" cx={x + 12} cy={G - 3} r="1.8" />
      <circle className="sc-dark" cx={x + 49} cy={G - 3} r="5" />
      <circle className="sc-white" cx={x + 49} cy={G - 3} r="1.8" />
    </g>
  );
}

/* ---------- people and small props ---------- */
/** Stroke-only style in a scene colour (inline style wins over the fill classes). */
const S = (v: string): React.CSSProperties => ({ stroke: v === "white" ? "#fff" : `var(--sc-${v})`, fill: "none" });

type Arm = "down" | "out" | "up" | "phone" | "hold" | "hip";
type Hair = "short" | "long" | "scarf" | "white" | "nurse" | "cap";
/** Hand position for an arm pose, in the person's own coordinates (side 1 = right, -1 = left). */
function hand(a: Arm, side: number, sh: number): { d: string; h: [number, number] } {
  const sx = 5.2 * side;
  const p = (x: number, y: number) => `${x * side} ${y}`;
  switch (a) {
    case "out": return { d: `M${sx} ${sh} L${p(14.5, sh + 3)}`, h: [14.5 * side, sh + 3] };
    case "up": return { d: `M${sx} ${sh} L${p(9.6, sh - 9.5)}`, h: [9.6 * side, sh - 9.5] };
    case "phone": return { d: `M${sx} ${sh} L${p(9.2, sh + 5.5)} L${p(6.6, sh - 1.6)}`, h: [6.6 * side, sh - 1.6] };
    case "hold": return { d: `M${sx} ${sh} L${p(6.8, sh + 7)} L${p(2, sh + 7)}`, h: [2 * side, sh + 7] };
    case "hip": return { d: `M${sx} ${sh} L${p(9.5, sh + 4.5)} L${p(6, sh + 8.5)}`, h: [6 * side, sh + 8.5] };
    default: return { d: `M${sx} ${sh} L${p(6.8, sh + 10.5)}`, h: [6.8 * side, sh + 10.5] };
  }
}
/**
 * Small flat person, front facing, feet at (x, y). Standing hands (s = 1): down (6.8,-14.5), out (14.5,-22),
 * up (9.6,-34.5), phone (6.6,-26.6, by the ear), hold (2,-18, in front), hip (6,-16.5). Sitting: 2 higher.
 * Children are drawn in the person's own coordinates (flipped with them).
 */
function Person({ x, y = G, s = 1, shirt = "acc", low = "pants", hair = "short", scarf = "pink", dress = false, lungi, coat = false, sit = false, flip = false, arm = "down", arm2 = "down", children }: {
  x: number; y?: number; s?: number; shirt?: string; low?: string; hair?: Hair; scarf?: string; dress?: boolean; lungi?: string; coat?: boolean;
  sit?: boolean; flip?: boolean; arm?: Arm; arm2?: Arm; children?: React.ReactNode;
}) {
  const hy = sit ? -34 : -32;
  const top = sit ? -30 : -28;
  const sh = top + 3;
  const top_ = coat ? "coat" : shirt;
  const a1 = hand(arm, 1, sh);
  const a2 = hand(arm2, -1, sh);
  const fringe = (cls: string) => <path className={cls} d={`M-4.8 ${hy + 0.4} a4.8 4.8 0 0 1 9.6 0 c-2 -2 -7.4 -2.2 -9.6 0 z`} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {!sit && <ellipse className="sc-shadow" cx="0" cy="1" rx="8" ry="1.8" />}
      {hair === "long" && <path className="sc-hair" d={`M-5.3 ${hy} a5.3 5.3 0 0 1 10.6 0 v8.5 a1.5 1.5 0 0 1 -1.5 1.5 h-7.6 a1.5 1.5 0 0 1 -1.5 -1.5 z`} />}
      {/* legs */}
      {sit ? (
        <path d={`M-3 -14 H8 V-1`} style={S(dress ? shirt : lungi || low)} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : dress ? null : lungi ? (
        <>
          <path className={"sc-" + lungi} d="M-6 -13.5 h12 l1.4 12.6 h-14.8 z" />
          <rect className="sc-dark" x="-4.6" y="-1.4" width="3.6" height="1.6" rx=".8" />
          <rect className="sc-dark" x="1" y="-1.4" width="3.6" height="1.6" rx=".8" />
        </>
      ) : (
        <>
          <rect className={"sc-" + low} x="-4.2" y="-13" width="3.6" height="13" rx="1.6" />
          <rect className={"sc-" + low} x="0.6" y="-13" width="3.6" height="13" rx="1.6" />
        </>
      )}
      {/* body */}
      {dress && !sit && <path className={"sc-" + shirt} d="M-5.6 -24 h11.2 l4.4 23 a1 1 0 0 1 -1 1 h-18 a1 1 0 0 1 -1 -1 z" />}
      <rect className={"sc-" + top_} x="-6" y={top} width="12" height="16" rx="5" strokeWidth={coat ? 0.7 : 0} />
      {coat && (
        <>
          <path d={`M-2 ${top} L0 ${top + 5} L2 ${top}`} style={S("wall-line")} strokeWidth=".8" />
          <path d={`M-3 ${top + 1} v4 a3 3 0 0 0 6 0 v-4`} style={S("acc")} strokeWidth="1" />
        </>
      )}
      {hair === "scarf" && <path className={"sc-" + scarf} d={`M-6.2 ${hy + 0.5} a6.2 6.2 0 0 1 12.4 0 v4 l2.6 6.5 h-17.6 l2.6 -6.5 z`} />}
      {/* arms */}
      <path d={a2.d} style={S(top_)} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d={a1.d} style={S(top_)} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="sc-skin" cx={a2.h[0]} cy={a2.h[1]} r="1.6" />
      <circle className="sc-skin" cx={a1.h[0]} cy={a1.h[1]} r="1.6" />
      {/* head */}
      {hair === "scarf" ? <circle className="sc-skin" cx="0" cy={hy + 0.8} r="4" /> : <circle className="sc-skin" cx="0" cy={hy} r="4.6" />}
      {(hair === "short" || hair === "long" || hair === "nurse") && fringe("sc-hair")}
      {hair === "white" && fringe("sc-hairw")}
      {hair === "nurse" && (
        <>
          <rect className="sc-coat" x="-4.2" y={hy - 7.4} width="8.4" height="3.8" rx="1.2" strokeWidth=".6" />
          <Plus x={0} y={hy - 5.5} s={0.34} cls="sc-red" />
        </>
      )}
      {hair === "cap" && (
        <>
          <path className="sc-amber" d={`M-5.2 ${hy - 0.4} a5.2 5.2 0 0 1 10.4 0 z`} />
          <rect className="sc-amber" x="-6.6" y={hy - 1.2} width="13.2" height="1.8" rx=".9" />
        </>
      )}
      {children}
    </g>
  );
}
/** Small phone held in a hand, top-left corner at (x, y). */
function PhoneS({ x, y, kind = "smart" }: { x: number; y: number; kind?: "smart" | "basic" }) {
  return kind === "basic" ? (
    <g>
      <rect className="sc-dark" x={x} y={y} width="5" height="9.5" rx="1.4" />
      <rect className="sc-lcd" x={x + 0.9} y={y + 1.1} width="3.2" height="2.8" rx=".5" />
    </g>
  ) : (
    <g>
      <rect className="sc-dark" x={x} y={y} width="5" height="8.6" rx="1.2" />
      <rect className="sc-win2" x={x + 0.8} y={y + 1} width="3.4" height="6.2" rx=".6" />
    </g>
  );
}
function Bubble({ x, y, w, h, tail = "dl", children }: { x: number; y: number; w: number; h: number; tail?: "dl" | "dr"; children?: React.ReactNode }) {
  const t = tail === "dl" ? `M${x + 6} ${y + h - 0.6} l-4 7 l10 -7 z` : `M${x + w - 6} ${y + h - 0.6} l4 7 l-10 -7 z`;
  return (
    <g>
      <rect className="sc-wall" x={x} y={y} width={w} height={h} rx={Math.min(7, h / 2)} strokeWidth="1" />
      <path className="sc-wall" d={t} strokeWidth="0" />
      {children}
    </g>
  );
}
function Heart({ x, y, s = 1, cls = "sc-red" }: { x: number; y: number; s?: number; cls?: string }) {
  return <path className={cls} transform={`translate(${x} ${y + 4.6 * s}) scale(${s})`} d="M0 0 c-4 -3 -7 -6 -4 -9 c2 -1.5 4 0 4 1.5 c0 -1.5 2 -3 4 -1.5 c3 3 0 6 -4 9z" />;
}
/** Map pin with its tip at (x, y). */
function Pin({ x, y, s = 1, cls = "sc-red", check = false }: { x: number; y: number; s?: number; cls?: string; check?: boolean }) {
  return (
    <g transform={`translate(${x} ${y - 27 * s}) scale(${s})`}>
      <path className={cls} d="M0 0 C-5.5 0 -10 4.4 -10 9.8 C-10 17 0 27 0 27 C0 27 10 17 10 9.8 C10 4.4 5.5 0 0 0 Z" />
      {check ? <path d="M-4.4 9.8 l3 3 l6 -6" style={S("white")} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /> : <circle className="sc-white" cx="0" cy="10" r="4" />}
    </g>
  );
}
function Badge({ x, y, r = 6, cls = "sc-acc" }: { x: number; y: number; r?: number; cls?: string }) {
  return (
    <g>
      <circle className={cls} cx={x} cy={y} r={r} />
      <path d={`M${x - r * 0.45} ${y + 0.1 * r} l${r * 0.3} ${r * 0.32} l${r * 0.58} ${-r * 0.62}`} style={S("white")} strokeWidth={r * 0.28} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
/** Motion lines behind something moving right, ending at x. */
function Speed({ x }: { x: number }) {
  return (
    <g style={S("wall-line")} strokeWidth="1.6" strokeLinecap="round">
      <path d={`M${x} ${G - 18} h-10`} />
      <path d={`M${x - 3} ${G - 12} h-12`} />
      <path d={`M${x} ${G - 6} h-8`} />
    </g>
  );
}
function Card({ x, y, w, h, head }: { x: number; y: number; w: number; h: number; head?: string }) {
  return (
    <g>
      <rect className="sc-wall" x={x} y={y} width={w} height={h} rx="5" strokeWidth="1" />
      {head && (
        <>
          <rect className={"sc-" + head} x={x} y={y} width={w} height="9" rx="5" />
          <rect className={"sc-" + head} x={x} y={y + 4} width={w} height="5" />
        </>
      )}
    </g>
  );
}
/** Card row: a dot (check, empty or plain) and a line. */
function Row({ x, y, w, mark = "check" }: { x: number; y: number; w: number; mark?: "check" | "todo" | "dot" }) {
  return (
    <g>
      {mark === "check" && <Badge x={x + 3} y={y} r={3} />}
      {mark === "todo" && <circle cx={x + 3} cy={y} r="2.6" style={S("amber")} strokeWidth="1.2" />}
      {mark === "dot" && <circle className="sc-acc" cx={x + 3} cy={y} r="2.2" />}
      <path d={`M${x + 9} ${y} H${x + w}`} style={S("wall-line")} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}
function Capsule({ x, y, r = -30, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect className="sc-pink" x="-8" y="-3.4" width="16" height="6.8" rx="3.4" />
      <rect className="sc-white" x="0" y="-3.4" width="8" height="6.8" rx="3.4" />
    </g>
  );
}
function Drop({ x, y, s = 1, cls = "sc-red" }: { x: number; y: number; s?: number; cls?: string }) {
  return <path className={cls} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -7 c-3 4.6 -5 6.6 -5 9.4 a5 5 0 0 0 10 0 c0 -2.8 -2 -4.8 -5 -9.4 z" />;
}
function Mic({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <rect className="sc-acc" x={cx - 2.6} y={cy - 7} width="5.2" height="9" rx="2.6" />
      <path d={`M${cx - 5} ${cy - 1} a5 5 0 0 0 10 0 M${cx} ${cy + 4} v2.4`} style={S("acc")} strokeWidth="1.4" strokeLinecap="round" />
      <g style={S("acc")} strokeWidth="1.6" strokeLinecap="round">
        {[[-10, 4], [-7, 8], [7, 8], [10, 4]].map(([dx, h]) => <path key={dx} d={`M${cx + dx} ${cy - 2 - h / 2} v${h}`} />)}
      </g>
    </g>
  );
}
function Tap({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect className="sc-key" x={x + 18} y={y - 4} width="3.4" height="46" rx="1.4" />
      <path className="sc-key" d={`M${x + 21} ${y} h-15 a5 5 0 0 0 -5 5 v3 h5 v-2 a2 2 0 0 1 2 -2 h13 z`} />
      <rect className="sc-key" x={x + 8} y={y - 4} width="8" height="2.4" rx="1.2" />
    </g>
  );
}
/* ---------- scenes: each one shows its feature being used ---------- */
/** Home: tell the app what happened, it finds the right hospital, the ambulance goes there. */
function Home() {
  return (
    <>
      <Sun x={34} y={20} r={8} />
      <Cloud x={160} y={16} s={0.7} />
      <Cloud x={300} y={18} s={0.9} />
      <Land road />
      <House x={10} w={32} h={22} />
      <Person x={68} s={1.1} hair="scarf" scarf="acc" dress shirt="pink" arm="phone">
        <PhoneS x={5} y={-31} />
      </Person>
      <Bubble x={78} y={8} w={32} h={20}><Mic cx={94} cy={19} /></Bubble>
      <Speed x={140} />
      <Ambulance x={146} />
      <Bush x={222} />
      <Building x={240} w={66} h={52} sign={<SignBox x={273} y={24}><Plus x={273} y={24} /></SignBox>} />
      <Badge x={306} y={30} r={6.5} />
      <Tree x={326} v={1} />
      <Tree x={346} v={2} s={0.8} />
    </>
  );
}
/** Thik Hospital: search on the phone, the map picks the hospital that fits. */
function Hospital() {
  return (
    <>
      <Cloud x={40} y={18} />
      <Cloud x={322} y={16} s={0.7} />
      <Land />
      <Tree x={18} v={2} />
      <Tree x={34} v={1} s={0.8} />
      <Person x={74} s={1.1} shirt="blue" arm="hold" arm2="out">
        <PhoneS x={-0.5} y={-24} />
      </Person>
      {/* map */}
      <Shadow x={164} w={100} />
      <rect className="sc-wall" x="110" y="12" width="108" height="68" rx="8" strokeWidth="1" />
      <g style={S("win2")} strokeLinecap="round">
        <path d="M110 50 H218 M150 12 V80 M178 50 L218 24" strokeWidth="4" />
      </g>
      <path d="M110 70 C140 62 172 78 218 66" style={S("blue")} strokeWidth="2.4" opacity=".7" />
      <Pin x={130} y={40} s={0.45} cls="sc-key" />
      <Pin x={200} y={68} s={0.45} cls="sc-key" />
      <Pin x={196} y={36} s={0.45} cls="sc-key" />
      <path d="M126 66 C140 62 152 58 164 48" style={S("acc")} strokeWidth="1.8" strokeDasharray="2.5 3" strokeLinecap="round" />
      <circle className="sc-blue" cx="126" cy="66" r="3.4" />
      <circle className="sc-white" cx="126" cy="66" r="1.4" />
      <Pin x={166} y={46} s={0.85} cls="sc-acc" check />
      <Bush x={232} />
      <Building x={250} w={64} h={48} sign={<SignBox x={282} y={28}><Plus x={282} y={28} /></SignBox>} />
      <Tree x={334} v={3} />
      <Tree x={352} v={1} s={0.7} />
    </>
  );
}
/** All services: one phone opens every kind of care. */
function Services() {
  const tiles: [number, number, React.ReactNode][] = [
    [122, 12, <Heart key="h" x={131} y={21} s={0.8} />],
    [146, 8, <Capsule key="c" x={155} y={17} s={0.7} />],
    [170, 12, <Drop key="d" x={179} y={21.5} s={0.85} />],
    [122, 36, <Plus key="p" x={131} y={45} s={0.9} cls="sc-red" />],
    [146, 32, <path key="f" d="M152.5 35.5 h5 M153.5 35.5 v4.5 l-3.5 6 h10 l-3.5 -6 v-4.5" style={S("blue")} strokeWidth="1.6" strokeLinejoin="round" />],
    [170, 36, <path key="s" d="M174 40 v4 a5 5 0 0 0 10 0 v-4 M179 49 v2 a3 3 0 0 0 6 0 v-1" style={S("acc")} strokeWidth="1.6" strokeLinecap="round" />],
  ];
  return (
    <>
      <Sun x={326} y={18} r={7} />
      <Cloud x={60} y={18} s={0.8} />
      <Land />
      <House x={12} w={32} h={22} />
      <Tree x={60} v={1} s={0.9} />
      <Person x={94} s={1.15} hair="long" shirt="acc" arm="hold" arm2="hip">
        <PhoneS x={-0.5} y={-24} />
      </Person>
      <path d="M100 58 C108 52 112 46 120 40" style={S("acc")} strokeWidth="1.4" strokeDasharray="2 3" strokeLinecap="round" />
      {tiles.map(([x, y, icon], i) => (
        <g key={i}>
          <rect className="sc-wall" x={x} y={y} width="18" height="18" rx="5" strokeWidth="1" />
          {icon}
        </g>
      ))}
      <Bush x={210} />
      <Building x={226} w={50} h={38} cols={2} rows={1} sign={<SignBox x={251} y={36}><Capsule x={251} y={36} s={0.55} /></SignBox>} />
      <Ambulance x={282} />
    </>
  );
}
/** Mother & child: mother with her baby, a child on the growth chart, the check-up card ticked. */
function Mother() {
  return (
    <>
      <Sun x={320} y={18} r={7} />
      <Cloud x={50} y={18} s={0.9} />
      <Birds x={206} y={12} />
      <Land />
      <Tree x={18} v={3} />
      <Tree x={40} v={1} s={0.8} />
      <Person x={84} s={1.15} hair="scarf" scarf="acc" dress shirt="pink" arm="hold" arm2="hold">
        <ellipse className="sc-coat" cx="0" cy="-19" rx="6" ry="3.6" strokeWidth=".6" />
        <circle className="sc-skin" cx="-4.4" cy="-21" r="2.6" />
      </Person>
      <Heart x={100} y={20} s={0.8} cls="sc-pink" />
      {/* growth chart with a child */}
      <rect className="sc-wall" x="150" y="36" width="9" height="48" rx="2" strokeWidth="1" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={["sc-acc", "sc-amber", "sc-pink", "sc-blue", "sc-acc"][i]} x="151.5" y={38 + i * 9.2} width="6" height="8" rx="1" opacity=".75" />)}
      <path d="M143 59.6 H150" style={S("red")} strokeWidth="1.4" strokeLinecap="round" />
      <Person x={138} s={0.7} shirt="amber" arm="up" arm2="down" />
      {/* check-up card */}
      <Card x={176} y={28} w={36} h={44} head="pink" />
      <Row x={180} y={45} w={28} />
      <Row x={180} y={54} w={28} />
      <Row x={180} y={63} w={28} mark="todo" />
      <Building x={236} w={62} h={46} sign={<SignBox x={267} y={30}><Heart x={267} y={30} s={0.7} /></SignBox>} />
      <Tree x={318} v={1} />
      <Tree x={340} v={2} s={0.8} />
    </>
  );
}
/** Period tracker: the cycle ring, marked days on the calendar, checked on her phone. */
function Period() {
  const r = 19, C = 2 * Math.PI * r;
  return (
    <>
      <circle className="sc-glow" cx="320" cy="22" r="13" />
      <path className="sc-sun" d="M320 11 a11 11 0 1 0 8 18 a8.4 8.4 0 1 1 -8 -18 z" />
      <Cloud x={44} y={18} s={0.8} />
      <Land />
      {/* calendar */}
      <Shadow x={92} w={56} />
      <Card x={66} y={30} w={52} h={50} head="pink" />
      {[0, 1, 2, 3].map((c) => [0, 1, 2].map((rr) => (
        <rect key={c + "-" + rr} className={rr === 0 && c < 3 ? "sc-red" : rr === 1 && c > 1 ? "sc-acc" : "sc-win2"} opacity={rr === 1 && c > 1 ? 0.7 : 1} x={71 + c * 11.4} y={44 + rr * 11} width="8" height="7.6" rx="2" />
      )))}
      {/* cycle ring */}
      <circle cx="180" cy="46" r={r} style={S("win2")} strokeWidth="7" />
      <circle cx="180" cy="46" r={r} style={S("red")} strokeWidth="7" strokeDasharray={`${(C * 5) / 28} ${C}`} transform="rotate(-90 180 46)" />
      <circle cx="180" cy="46" r={r} style={S("acc")} strokeWidth="7" opacity=".8" strokeDasharray={`${(C * 6) / 28} ${C}`} strokeDashoffset={-(C * 11) / 28} transform="rotate(-90 180 46)" />
      <circle className="sc-white" cx={180 + r * Math.cos((2 * Math.PI * 8) / 28 - Math.PI / 2)} cy={46 + r * Math.sin((2 * Math.PI * 8) / 28 - Math.PI / 2)} r="4" style={{ stroke: "var(--sc-acc)", strokeWidth: 1.6 }} />
      <Drop x={180} y={47} s={0.9} cls="sc-pink" />
      {/* her on a cushion with the phone */}
      <rect className="sc-amber" x="238" y={G - 13} width="26" height="13" rx="5" />
      <Person x={248} s={1.1} sit hair="long" shirt="purple" arm="hold" arm2="hold">
        <PhoneS x={-2.5} y={-26} />
      </Person>
      {[[28, 1], [46, 0.8], [292, 0.9], [310, 1.1]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x} ${G}) scale(${s})`}>
          <path d="M0 0 V-14" style={S("tree2")} strokeWidth="1.6" />
          <circle className="sc-pink" cx="0" cy="-17" r="4" />
          <circle className="sc-sun" cx="0" cy="-17" r="1.8" />
        </g>
      ))}
      <Tree x={336} v={1} />
    </>
  );
}
/** Rog Radar: hot spots on the map and a rising trend. */
function Radar() {
  return (
    <>
      <Cloud x={40} y={18} />
      <Cloud x={330} y={16} s={0.7} />
      <Land />
      <Tree x={20} v={2} />
      <Bush x={100} />
      <Person x={70} s={1.1} shirt="amber" arm="out" arm2="hold">
        <PhoneS x={-6.5} y={-24} />
      </Person>
      <Shadow x={174} w={100} />
      <rect className="sc-wall" x="120" y="12" width="110" height="68" rx="8" strokeWidth="1" />
      <path className="sc-hill2" d="M140 24 C160 16 186 20 200 28 C214 36 218 52 208 62 C196 74 170 72 156 66 C140 60 128 46 132 34 C134 28 136 26 140 24 Z" />
      <path d="M150 30 L172 48 L160 66 M172 48 L208 40 M172 48 L196 70" style={S("wall")} strokeWidth="1.2" />
      {[[186, 38, "red", 10], [154, 56, "amber", 8], [200, 60, "acc", 5]].map(([x, y, c, r]) => (
        <g key={String(c)}>
          <circle className={"sc-" + c} cx={x as number} cy={y as number} r={r as number} opacity=".22" />
          <circle className={"sc-" + c} cx={x as number} cy={y as number} r={(r as number) * 0.58} opacity=".45" />
          <circle className={"sc-" + c} cx={x as number} cy={y as number} r={(r as number) * 0.28} />
        </g>
      ))}
      {/* trend */}
      <Card x={246} y={32} w={56} h={40} />
      {[8, 13, 19, 27].map((h, i) => <rect key={i} className={["sc-acc", "sc-amber", "sc-orange", "sc-red"][i]} x={254 + i * 11} y={66 - h} width="7" height={h} rx="1.6" />)}
      <path d="M256 50 L268 46 L279 44 L294 34 M289 34 h5 v5" style={S("red")} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <Tree x={322} v={1} />
      <Tree x={344} v={3} s={0.85} />
    </>
  );
}
/** Burn unit: cool the burn under running water, the ambulance heads to a unit with free beds. */
function Burn() {
  return (
    <>
      <Sun x={340} y={18} r={7} />
      <Cloud x={120} y={16} s={0.7} />
      <Land road />
      {/* tap, water and a hand in the basin */}
      <Tap x={34} y={30} />
      <rect className="sc-blue" x="36" y="38" width="5" height="26" rx="2.5" opacity=".8" />
      <circle className="sc-blue" cx="32" cy="58" r="1.4" />
      <circle className="sc-blue" cx="45" cy="54" r="1.2" />
      <path className="sc-coat" strokeWidth=".7" d="M14 62 h20 a5 3.4 0 0 1 0 6.8 h-20 z" />
      <rect className="sc-skin" x="31" y="61.6" width="10" height="7.6" rx="3.8" />
      <path className="sc-wall" strokeWidth="1" d="M20 70 h40 c0 8 -8 12 -20 12 c-12 0 -20 -4 -20 -12 z" />
      <rect className="sc-key" x="38" y="82" width="4" height="3" />
      {/* timer */}
      <circle className="sc-wall" cx="74" cy="34" r="8" strokeWidth="1.4" />
      <path d="M74 34 V29 M74 34 L77.5 36 M72 24.4 h4" style={S("acc")} strokeWidth="1.6" strokeLinecap="round" />
      <Speed x={110} />
      <Ambulance x={114} />
      <Building x={210} w={92} h={56} cols={4} rows={2} sign={<SignBox x={256} y={20}><Plus x={256} y={20} cls="sc-orange" /></SignBox>} />
      {/* free bed badge */}
      <circle className="sc-acc" cx="304" cy="30" r="9" />
      <path d="M298.5 26 v8 M298.5 31 h11 v3 M298.5 28.6 h11" style={S("white")} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="sc-white" cx="301.4" cy="27" r="1.4" />
      <Tree x={326} v={1} />
      <Tree x={346} v={2} s={0.8} />
    </>
  );
}
/** Doctors & serial: a video call with a doctor, or a booked serial at the chamber. */
function Doctors() {
  return (
    <>
      <Cloud x={110} y={16} s={0.8} />
      <Cloud x={322} y={16} s={0.7} />
      <Land />
      {/* video call */}
      <Shadow x={45} w={40} />
      <rect className="sc-dark" x="28" y="16" width="34" height="62" rx="6" />
      <rect className="sc-win2" x="31" y="22" width="28" height="46" rx="3" />
      <path className="sc-coat" strokeWidth=".6" d="M34 68 v-7 a11 9 0 0 1 22 0 v7 z" />
      <path d="M41 55 v4 a4 4 0 0 0 8 0 v-4" style={S("acc")} strokeWidth="1.2" />
      <circle className="sc-skin" cx="45" cy="42" r="6" />
      <path className="sc-hair" d="M38.8 42.4 a6.2 6.2 0 0 1 12.4 0 c-2.6 -2.6 -9.6 -2.8 -12.4 0 z" />
      <circle className="sc-red" cx="45" cy="73" r="2.4" />
      <Tree x={88} v={2} />
      <Bush x={104} />
      {/* chamber */}
      <Person x={208} s={1.1} coat flip arm="out" arm2="down" />
      <rect className="sc-blue" x="128" y={G - 38} width="4" height="26" rx="2" />
      <rect className="sc-blue" x="128" y={G - 15} width="20" height="4" rx="2" />
      <path d={`M131 ${G - 11} V${G} M146 ${G - 11} V${G}`} style={S("trunk")} strokeWidth="1.8" />
      <Person x={138} s={1.1} sit hair="scarf" scarf="pink" shirt="purple" arm="out" arm2="down" />
      <rect className="sc-amber" x="160" y={G - 24} width="66" height="4" rx="2" />
      <path d={`M166 ${G - 20} V${G} M220 ${G - 20} V${G}`} style={S("trunk")} strokeWidth="2.2" />
      {/* serial ticket */}
      <path className="sc-wall" strokeWidth="1" d="M164 12 h34 v6 a3 3 0 0 0 0 6 v6 h-34 v-6 a3 3 0 0 0 0 -6 z" />
      <path d="M172 16.4 l-1.4 10 M176.4 16.4 l-1.4 10 M169 19.6 h9 M168.4 23.4 h9" style={S("acc")} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M182 19 h11 M182 24 h8" style={S("wall-line")} strokeWidth="2" strokeLinecap="round" />
      {/* booked */}
      <Card x={258} y={36} w={34} h={34} head="acc" />
      <path d="M266 55 l5 5 l10 -10" style={S("acc")} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <Tree x={318} v={1} />
      <Tree x={340} v={3} s={0.85} />
    </>
  );
}
/** No smartphone: dial the code on a button phone, pick the language, then a menu number. */
function NoSmart() {
  return (
    <>
      <Sun x={322} y={18} r={7} />
      <Cloud x={200} y={16} s={0.8} />
      <Land />
      <g>
        <Shadow x={36} w={44} />
        <rect className="sc-wall" x="18" y="62" width="36" height="22" rx="2" strokeWidth="1" />
        <path className="sc-amber" d="M12 64 L36 44 L60 64 Z" />
        <rect className="sc-win2" x="30" y="70" width="10" height="14" rx="1" />
      </g>
      <Person x={88} s={1.15} shirt="blue" lungi="acc" arm="hold" arm2="down">
        <PhoneS x={-0.5} y={-25} kind="basic" />
      </Person>
      <path d="M96 56 C104 50 112 46 126 44" style={S("acc")} strokeWidth="1.4" strokeDasharray="2 3" strokeLinecap="round" />
      {/* big button phone */}
      <Shadow x={146} w={34} />
      <rect className="sc-dark" x="128" y="12" width="36" height="70" rx="9" />
      <rect className="sc-lcd" x="132.5" y="19" width="27" height="22" rx="2.4" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect className="sc-dark" x="135.5" y={23 + i * 5.6} width="2.6" height="2.6" rx=".6" opacity=".8" />
          <path d={`M140.5 ${24.3 + i * 5.6} H${i === 0 ? 151 : 155}`} style={S("dark")} strokeWidth="1.3" strokeLinecap="round" opacity=".7" />
        </g>
      ))}
      <rect className="sc-acc" x="133" y="44.5" width="8" height="3.4" rx="1.7" />
      <rect className="sc-red" x="151" y="44.5" width="8" height="3.4" rx="1.7" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={r + "-" + c} className="sc-key" x={133.5 + c * 9} y={51 + r * 7.2} width="7" height="5" rx="1.6" />))}
      {/* tower */}
      <path className="sc-line" d="M220 84 L228 36 L236 84 M223 66 H233 M225 52 H231" strokeWidth="2" strokeLinejoin="round" />
      <circle className="sc-acc" cx="228" cy="34" r="3.4" />
      {[9, 17, 25].map((r) => <path key={r} d={`M${228 - r} ${32} a${r} ${r} 0 0 1 ${r * 2} 0`} style={S("acc")} strokeWidth="1.8" strokeLinecap="round" opacity={1 - r / 40} />)}
      <path d="M200 30 C186 26 176 28 166 34" style={S("acc")} strokeWidth="1.4" strokeDasharray="2 3" strokeLinecap="round" />
      <Bush x={262} />
      <Tree x={292} v={1} />
      <Tree x={316} v={3} />
      <Tree x={342} v={2} s={0.85} />
    </>
  );
}
/** Ambulance: a call for help, the ambulance on its way to the hospital. */
function AmbulanceScene() {
  return (
    <>
      <Cloud x={130} y={16} s={0.8} />
      <Cloud x={250} y={18} s={0.7} />
      <Land road />
      <House x={10} w={34} h={24} />
      <Person x={64} s={1.1} hair="scarf" scarf="amber" dress shirt="blue" arm="phone">
        <PhoneS x={5} y={-31} />
      </Person>
      <Bubble x={74} y={8} w={26} h={18}>
        <path className="sc-acc" transform="translate(87 17)" d="M-5 -4 c0 5 4 9 9 9 l1.6 -2.2 l-2.8 -2.4 l-1.6 1.2 c-1.6 -0.8 -3 -2.2 -3.8 -3.8 l1.2 -1.6 l-2.4 -2.8 z" />
        <path d="M91 10.8 a5 5 0 0 1 4 4 M91 7.6 a8 8 0 0 1 7 7" style={S("acc")} strokeWidth="1.2" strokeLinecap="round" />
      </Bubble>
      <Bush x={112} />
      <Speed x={146} />
      <circle className="sc-blue" cx="161" cy={G - 25.5} r="6" opacity=".3" />
      <circle className="sc-red" cx="168" cy={G - 25.5} r="6" opacity=".3" />
      <Ambulance x={150} />
      <Building x={256} w={66} h={50} sign={<SignBox x={289} y={26}><Plus x={289} y={26} /></SignBox>} />
      <Tree x={340} v={1} s={0.9} />
    </>
  );
}
/** Medicine delivery: from the pharmacy to the door. */
function Pharmacy() {
  return (
    <>
      <Sun x={340} y={18} r={7} />
      <Cloud x={120} y={16} s={0.8} />
      <Land road />
      <Building x={12} w={62} h={44} cols={3} rows={1} sign={<SignBox x={43} y={30}><Capsule x={43} y={30} s={0.55} /></SignBox>} />
      <Tree x={88} v={2} />
      <Speed x={130} />
      <g transform="translate(134 52)">
        <Shadow x={24} w={50} />
        <circle className="sc-dark" cx="8" cy="27" r="6" />
        <circle className="sc-dark" cx="42" cy="27" r="6" />
        <circle className="sc-white" cx="8" cy="27" r="2" />
        <circle className="sc-white" cx="42" cy="27" r="2" />
        <path className="sc-acc" d="M6 20 h22 l6 -8 h8 l2 4 h-6 l-4 6 l4 6 h-30 z" />
        <rect className="sc-amber" x="2" y="4" width="20" height="16" rx="2" />
        <Plus x={12} y={12} s={0.8} cls="sc-white" />
        <circle className="sc-skin" cx="34" cy="0" r="5" />
        <path className="sc-acc" d="M29.6 0.4 a4.6 4.6 0 0 1 8.8 -2 l1.6 0.2 v1.8 z" />
        <path className="sc-acc" d="M30 6 h8 l3 10 h-12 z" />
      </g>
      {/* prescription */}
      <g transform="rotate(-8 206 30)">
        <rect className="sc-wall" x="194" y="14" width="24" height="30" rx="3" strokeWidth="1" />
        <path d="M199 22 h8 M199 28 h14 M199 33 h10" style={S("wall-line")} strokeWidth="2" strokeLinecap="round" />
        <Capsule x={209} y={39} s={0.5} r={0} />
      </g>
      <Person x={238} s={1.1} hair="white" shirt="amber" flip arm="up" />
      <House x={256} w={42} h={26} />
      <Tree x={318} v={1} />
      <Tree x={340} v={3} s={0.85} />
    </>
  );
}
/** Blood donors: a donor giving blood, a drop of life for someone who needs it. */
function Blood() {
  return (
    <>
      <Cloud x={40} y={18} s={0.8} />
      <Cloud x={322} y={16} s={0.7} />
      <Land />
      <Building x={12} w={64} h={46} sign={<SignBox x={44} y={28}><Drop x={44} y={28} s={0.8} /></SignBox>} />
      <Tree x={94} v={1} s={0.9} />
      {/* donor chair */}
      <rect className="sc-blue" x="126" y={G - 42} width="28" height="30" rx="7" />
      <rect className="sc-blue" x="124" y={G - 15} width="38" height="6" rx="3" />
      <path d={`M130 ${G - 9} V${G} M156 ${G - 9} V${G}`} style={S("trunk")} strokeWidth="2" />
      <Person x={140} s={1.1} sit shirt="acc" arm="out" arm2="down">
        <rect className="sc-coat" x="10.6" y="-25.6" width="3.6" height="3" rx="1" strokeWidth=".5" />
      </Person>
      {/* drip stand and blood bag */}
      <path d={`M182 22 V${G} M175 ${G} h14 M182 22 h-6`} style={S("key")} strokeWidth="2" strokeLinecap="round" />
      <rect className="sc-red" x="171" y="24" width="11" height="15" rx="3" />
      <Heart x={176.5} y={30} s={0.4} cls="sc-white" />
      <path d="M176.5 39 C176 52 166 50 157 60" style={S("red")} strokeWidth="1.4" strokeLinecap="round" />
      {/* drop of life */}
      <g transform="translate(226 22) scale(0.8)">
        <path className="sc-red" d="M0 0 C-8 14 -18 26 -18 40 a18 18 0 0 0 36 0 C18 26 8 14 0 0 Z" opacity=".9" />
        <path className="sc-white" d="M0 50 c-6 -4 -10 -8 -6 -12 c2 -2 5 -1 6 1 c1 -2 4 -3 6 -1 c4 4 0 8 -6 12 z" />
      </g>
      <Shadow x={226} w={30} />
      <House x={262} w={32} h={22} roof="sc-pink" />
      <Tree x={314} v={1} />
      <Tree x={338} v={2} />
    </>
  );
}
/** Community clinic: a health worker hands out free medicine. */
function ClinicScene() {
  return (
    <>
      <Sun x={320} y={18} r={7} />
      <Cloud x={160} y={16} s={0.8} />
      <Birds x={226} y={12} />
      <Land />
      <Tree x={14} v={2} s={0.9} />
      <Building x={28} w={96} h={44} cols={4} rows={1} flag sign={<SignBox x={76} y={34}><Plus x={76} y={34} s={0.9} /></SignBox>} />
      <Tree x={140} v={2} s={0.8} />
      <Person x={160} s={1.1} hair="scarf" scarf="acc" shirt="blue" dress arm="out">
        <rect className="sc-amber" x="13.4" y="-27" width="6" height="4.4" rx="1" />
      </Person>
      <Person x={194} s={1.1} hair="scarf" scarf="pink" dress shirt="purple" flip arm="out" arm2="down" />
      <Person x={212} s={0.68} shirt="amber" flip arm="up" />
      <Person x={238} s={1.05} hair="white" shirt="orange" flip />
      <House x={262} w={30} h={20} roof="sc-amber" />
      <Tree x={314} v={3} />
      <Tree x={340} v={1} s={0.85} />
    </>
  );
}
/** Vaccines: the baby's shot, ticked on the vaccine card. */
function Vaccine() {
  return (
    <>
      <Cloud x={46} y={18} s={0.8} />
      <Cloud x={304} y={16} s={0.7} />
      <Land />
      <House x={12} w={34} h={24} roof="sc-pink" />
      <Tree x={66} v={2} />
      <Person x={118} s={1.1} hair="nurse" coat arm="out">
        <rect className="sc-coat" x="12.6" y="-24.4" width="9" height="4" rx="1" strokeWidth=".6" />
        <rect className="sc-blue" x="14.6" y="-23.4" width="4.4" height="2" rx=".6" />
        <path d="M21.6 -22.4 h4.4 M11 -24.4 v4" style={S("key")} strokeWidth="1" strokeLinecap="round" />
      </Person>
      <Person x={156} s={1.1} hair="scarf" scarf="amber" dress shirt="pink" flip arm="hold" arm2="hold">
        <ellipse className="sc-coat" cx="0" cy="-19" rx="6" ry="3.6" strokeWidth=".6" />
        <circle className="sc-skin" cx="-4.4" cy="-21" r="2.6" />
      </Person>
      {/* vaccine card */}
      <Card x={184} y={22} w={40} h={50} head="acc" />
      <Row x={188} y={39} w={32} />
      <Row x={188} y={48} w={32} />
      <Row x={188} y={57} w={32} />
      <Row x={188} y={66} w={32} mark="todo" />
      <g transform="translate(256 30) scale(0.62)">
        <path className="sc-acc" d="M0 0 L22 8 V28 C22 42 12 52 0 58 C-12 52 -22 42 -22 28 V8 Z" />
        <path d="M-9 28 l6 6 l12 -13" style={S("white")} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Bush x={290} />
      <Tree x={318} v={3} />
      <Tree x={342} v={1} s={0.85} />
    </>
  );
}
/** Mental health: someone to talk to. */
function Mental() {
  return (
    <>
      <Sun x={40} y={22} r={9} />
      <Cloud x={276} y={16} />
      <Birds x={92} y={12} />
      <Land />
      <Tree x={18} v={2} />
      <Bush x={100} />
      {/* big tree */}
      <rect className="sc-trunk" x="178" y="34" width="6" height="50" rx="2" />
      <circle className="sc-tree" cx="166" cy="30" r="16" />
      <circle className="sc-tree2" cx="196" cy="28" r="15" />
      <circle className="sc-tree" cx="181" cy="18" r="14" />
      {/* bench */}
      <rect className="sc-amber" x="148" y={G - 24} width="68" height="3.4" rx="1.7" />
      <rect className="sc-amber" x="146" y={G - 14} width="72" height="4" rx="2" />
      <path d={`M152 ${G - 10} V${G} M212 ${G - 10} V${G}`} style={S("trunk")} strokeWidth="2.2" />
      <Person x={164} s={1.1} sit hair="long" shirt="purple" arm="hold" arm2="down" />
      <Person x={200} s={1.1} sit shirt="acc" flip arm="out" arm2="down" />
      <Bubble x={120} y={22} w={24} h={15} tail="dr"><Heart x={132} y={29.4} s={0.62} cls="sc-pink" /></Bubble>
      <Bubble x={218} y={22} w={26} h={15}>
        {[0, 1, 2].map((i) => <circle key={i} className="sc-acc" cx={225 + i * 6} cy="29.5" r="1.8" />)}
      </Bubble>
      <Bush x={270} />
      <Tree x={308} v={1} />
      <Tree x={334} v={3} s={0.85} />
    </>
  );
}
/** Medicine reminders: the alarm rings, the right pill at the right time. */
function Alarms() {
  return (
    <>
      <Cloud x={40} y={18} s={0.8} />
      <Cloud x={330} y={16} s={0.7} />
      <Land />
      <Tree x={18} v={1} />
      <Tree x={36} v={2} s={0.8} />
      <Person x={76} s={1.15} hair="white" dress shirt="amber" arm="hold" arm2="phone">
        <path className="sc-coat" strokeWidth=".6" d="M-0.8 -25 h6 l-0.9 8.4 h-4.2 z" />
        <path className="sc-blue" d="M-0.3 -21.6 h5 l-0.5 4.6 h-4 z" />
        <circle className="sc-pink" cx="-6.6" cy="-27.4" r="1.4" />
      </Person>
      {/* ringing clock */}
      <g transform="translate(140 52)">
        <Shadow x={0} w={40} />
        <path d="M-12 20 l-4 8 M12 20 l4 8" style={S("trunk")} strokeWidth="2.4" strokeLinecap="round" />
        <circle className="sc-acc" cx="-13" cy="-18" r="6.4" />
        <circle className="sc-acc" cx="13" cy="-18" r="6.4" />
        <circle className="sc-wall" cx="0" cy="0" r="22" strokeWidth="3" style={{ stroke: "var(--sc-acc)" }} />
        <path d="M0 0 V-13 M0 0 L9 5" style={S("trunk")} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-26 -16 l-5 -3 M-27 -8 h-6 M26 -16 l5 -3 M27 -8 h6" style={S("acc")} strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* morning, noon, night box */}
      <circle className="sc-glow" cx="211" cy="54" r="7" />
      <path className="sc-sun" d="M205 56 a6 6 0 0 1 12 0 z" />
      <path d="M203 56.6 h16" style={S("sun")} strokeWidth="1.4" strokeLinecap="round" />
      <circle className="sc-sun" cx="243" cy="51" r="5" />
      <path className="sc-blue" d="M276 45 a6 6 0 1 0 5 9 a4.6 4.6 0 1 1 -5 -9 z" />
      <Shadow x={243} w={100} />
      <rect className="sc-wall" x="194" y="62" width="98" height="22" rx="4" strokeWidth="1" />
      {[0, 1, 2].map((i) => <rect key={i} className={["sc-amber", "sc-sun", "sc-blue"][i]} opacity=".3" x={198 + i * 31.4} y="66" width="27" height="14" rx="3" />)}
      <Capsule x={211} y={73} r={-20} s={0.6} />
      <circle className="sc-amber" cx="239" cy="73" r="3.2" />
      <circle className="sc-white" cx="247" cy="73" r="3.2" style={{ stroke: "var(--sc-wall-line)", strokeWidth: 0.8 }} />
      <circle className="sc-blue" cx="275" cy="73" r="3.4" />
      <Tree x={318} v={3} />
      <Tree x={342} v={1} s={0.85} />
    </>
  );
}
/** Home nurse: a nurse checks an elder's blood pressure at home. */
function Nurse() {
  return (
    <>
      <Sun x={326} y={16} r={7} />
      <Cloud x={50} y={18} s={0.8} />
      <Land />
      <Tree x={18} v={3} />
      <Tree x={42} v={1} s={0.9} />
      <House x={100} w={128} h={36} />
      {/* armchair with the elder */}
      <rect className="sc-amber" x="144" y={G - 40} width="28" height="28" rx="7" />
      <rect className="sc-amber" x="140" y={G - 16} width="38" height="7" rx="3.5" />
      <path d={`M145 ${G - 9} V${G} M173 ${G - 9} V${G}`} style={S("trunk")} strokeWidth="2" />
      <Person x={157} s={1.1} sit hair="white" shirt="blue" arm="out" arm2="down">
        <rect className="sc-dark" x="7" y="-27.6" width="5" height="4.6" rx="1.2" />
      </Person>
      <Person x={198} s={1.1} hair="nurse" coat flip arm="out" arm2="down" />
      <path d="M168 55 C172 66 178 66 182 60" style={S("key")} strokeWidth="1.2" strokeLinecap="round" />
      <circle className="sc-dark" cx="182" cy="60" r="2" />
      <Heart x={178} y={24} s={0.8} />
      {/* nurse bag */}
      <g transform="translate(236 66) scale(0.6)">
        <path d="M10 4 v-6 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 v6" style={S("trunk")} strokeWidth="3" />
        <rect className="sc-wall" x="0" y="4" width="36" height="26" rx="5" strokeWidth="1.6" />
        <Plus x={18} y={17} s={1} cls="sc-red" />
      </g>
      <Tree x={276} v={2} />
      <Bush x={300} />
      <Tree x={336} v={1} />
    </>
  );
}
/** Home lab test: the sample is taken at home, the report comes to the phone. */
function Lab() {
  return (
    <>
      <Cloud x={130} y={16} s={0.8} />
      <Cloud x={330} y={14} s={0.7} />
      <Land />
      <House x={14} w={46} h={28} />
      <Person x={88} s={1.1} coat flip arm="down" arm2="up">
        <rect className="sc-coat" x="2.6" y="-16" width="9" height="7" rx="1.6" strokeWidth=".6" />
        <rect className="sc-blue" x="2.6" y="-16" width="9" height="2.4" rx="1" />
        <Plus x={7.1} y={-11.4} s={0.28} cls="sc-red" />
      </Person>
      {/* tube rack */}
      <rect className="sc-amber" x="128" y="70" width="44" height="4" rx="2" />
      <path d={`M132 74 V${G} M168 74 V${G}`} style={S("trunk")} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${134 + i * 9.4} 42)`}>
          <rect className="sc-wall" x="0" y="0" width="6.4" height="30" rx="3.2" strokeWidth="1" />
          <rect className={["sc-red", "sc-amber", "sc-acc", "sc-blue"][i]} x="1" y={12 + i * 2} width="4.4" height={17 - i * 2} rx="2.2" />
        </g>
      ))}
      {/* report on the phone */}
      <Shadow x={220} w={40} />
      <rect className="sc-dark" x="202" y="18" width="36" height="62" rx="6" />
      <rect className="sc-wall" x="205.5" y="24" width="29" height="46" rx="3" strokeWidth="0" />
      <path d="M210 32 h14 M210 38 h20 M210 44 h17" style={S("wall-line")} strokeWidth="2" strokeLinecap="round" />
      {[[211, 6], [218, 10], [225, 8]].map(([x, h]) => <rect key={x} className="sc-acc" opacity=".7" x={x} y={64 - h} width="5" height={h} rx="1.2" />)}
      <Badge x={238} y={22} r={7} />
      <Bush x={262} />
      <Tree x={294} v={3} />
      <Tree x={318} v={2} />
      <Tree x={342} v={1} s={0.85} />
    </>
  );
}
/** Insurance Hub: the family protected, the policy compared and ticked. */
function Insurance() {
  return (
    <>
      <Sun x={30} y={20} r={8} />
      <Cloud x={316} y={16} s={0.8} />
      <Land />
      {/* policy and money */}
      <g transform="rotate(-6 86 52)">
        <rect className="sc-wall" x="70" y="30" width="32" height="42" rx="3" strokeWidth="1" />
        <path d="M76 39 h14 M76 46 h20 M76 52 h16" style={S("wall-line")} strokeWidth="2" strokeLinecap="round" />
        <Badge x={92} y={63} r={5} />
      </g>
      {[0, 1, 2].map((i) => <ellipse key={i} className="sc-amber" cx="120" cy={80 - i * 4} rx="9" ry="3.2" style={{ stroke: "var(--sc-trunk)", strokeWidth: 0.6 }} />)}
      <ellipse className="sc-amber" cx="138" cy="80" rx="9" ry="3.2" style={{ stroke: "var(--sc-trunk)", strokeWidth: 0.6 }} />
      <Tree x={24} v={2} />
      <Tree x={44} v={1} s={0.8} />
      {/* shield behind the family */}
      <path className="sc-acc" opacity=".18" d="M190 10 L222 20 V46 C222 66 208 78 190 84 C172 78 158 66 158 46 V20 Z" />
      <Badge x={190} y={22} r={7} />
      <Person x={174} s={1.1} shirt="blue" arm="down" arm2="down" />
      <Person x={207} s={1.1} hair="scarf" scarf="pink" dress shirt="pink" flip arm="down" />
      <Person x={190.5} s={0.68} shirt="amber" arm="up" arm2="up" />
      <Building x={246} w={62} h={44} cols={3} rows={1} sign={<SignBox x={277} y={30}><Plus x={277} y={30} s={0.9} /></SignBox>} />
      <Tree x={326} v={1} />
      <Tree x={346} v={3} s={0.8} />
    </>
  );
}
/** Probashi care: working abroad, a video call home, care for the family. */
function Probashi() {
  return (
    <>
      <Cloud x={150} y={30} s={0.7} />
      <path d="M96 36 C150 4 220 6 266 30" style={S("acc")} strokeWidth="1.4" strokeDasharray="3 5" strokeLinecap="round" />
      <g transform="translate(228 12) rotate(14)">
        <path className="sc-wall" strokeWidth="1" d="M-14 0 h22 l8 -2 a2 2 0 0 1 0 4 l-8 2 h-22 z" />
        <path className="sc-acc" d="M-2 0 l-6 -9 h4 l10 9 z M-2 2 l-6 9 h4 l10 -9 z M-14 0 l-4 -5 h3 l4 5 z" />
      </g>
      <Land />
      {/* city abroad */}
      {[[10, 14, 44], [26, 12, 60], [40, 18, 38], [60, 12, 50]].map(([x, w, h], i) => (
        <g key={i}>
          <rect className={i % 2 ? "sc-win2" : "sc-wall"} x={x} y={G - h} width={w} height={h} rx="1.5" strokeWidth={i % 2 ? 0 : 1} />
          {[0, 1, 2, 3].filter((r) => r * 9 + 8 < h - 4).map((r) => <rect key={r} className="sc-win" x={x + 3} y={G - h + 6 + r * 9} width={w - 6} height="3" rx="1" opacity=".8" />)}
        </g>
      ))}
      <path d={`M32 ${G - 60} V${G - 70}`} style={S("key")} strokeWidth="1.4" />
      <Person x={96} s={1.1} hair="cap" shirt="orange" arm="hold" arm2="down">
        <PhoneS x={-0.5} y={-24} />
      </Person>
      {/* the call */}
      <Shadow x={168} w={32} />
      <rect className="sc-dark" x="155" y="34" width="26" height="48" rx="6" />
      <rect className="sc-win2" x="158" y="39" width="20" height="34" rx="3" />
      <Heart x={168} y={56} s={0.9} />
      <Bush x={206} />
      <Tree x={226} v={1} />
      <House x={244} w={34} h={22} roof="sc-amber" />
      <Person x={300} s={1.1} hair="scarf" scarf="acc" dress shirt="pink" flip arm="hold">
        <PhoneS x={-0.5} y={-24} />
      </Person>
      <Person x={318} s={0.68} shirt="blue" flip arm="up" />
      <Tree x={342} v={2} s={0.9} />
    </>
  );
}
/** First aid: helping someone right away, step by step. */
function FirstAid() {
  return (
    <>
      <Sun x={322} y={18} r={7} />
      <Cloud x={44} y={18} s={0.8} />
      <Land />
      <Tree x={16} v={1} />
      <Tree x={34} v={3} s={0.9} />
      {/* open kit */}
      <path className="sc-red" opacity=".75" d="M72 64 L66 50 h40 l6 14 z" />
      <rect className="sc-red" x="70" y="62" width="44" height="22" rx="4" />
      <rect className="sc-white" x="88" y="66" width="8" height="14" rx="1.4" />
      <rect className="sc-white" x="85" y="69" width="14" height="8" rx="1.4" />
      <circle className="sc-coat" cx="122" cy="80" r="4" strokeWidth=".7" />
      <circle cx="122" cy="80" r="1.6" style={S("wall-line")} strokeWidth="1" />
      {/* helper bandaging an arm */}
      <rect className="sc-key" x="140" y={G - 12} width="20" height="12" rx="4" />
      <Person x={150} s={1.1} sit shirt="amber" arm="out" arm2="down">
        <rect className="sc-coat" x="9" y="-26.6" width="4" height="4.4" rx="1" strokeWidth=".5" />
      </Person>
      <Person x={184} s={1.1} hair="scarf" scarf="acc" dress shirt="blue" flip arm="out" arm2="out" />
      {/* steps card */}
      <Card x={214} y={20} w={42} h={54} head="red" />
      <Plus x={235} y={24.6} s={0.55} cls="sc-white" />
      <Row x={218} y={38} w={34} mark="dot" />
      <Row x={218} y={48} w={34} mark="dot" />
      <Row x={218} y={58} w={34} mark="dot" />
      <Badge x={246} y={67} r={4} />
      <Bush x={276} />
      <Tree x={304} v={2} />
      <Tree x={328} v={1} />
      <Tree x={348} v={3} s={0.8} />
    </>
  );
}
/** Sugar & BP: checking blood pressure and sugar at home, the chart coming down. */
function Ncd() {
  return (
    <>
      <Cloud x={44} y={16} s={0.8} />
      <Cloud x={330} y={14} s={0.7} />
      <Land />
      <Tree x={16} v={2} />
      <Tree x={34} v={1} s={0.9} />
      {/* chair */}
      <rect className="sc-amber" x="102" y={G - 38} width="5" height="26" rx="2" />
      <rect className="sc-amber" x="102" y={G - 15} width="22" height="4" rx="2" />
      <path d={`M105 ${G - 11} V${G} M121 ${G - 11} V${G}`} style={S("trunk")} strokeWidth="1.8" />
      <Person x={114} s={1.1} sit hair="white" shirt="blue" arm="out" arm2="down">
        <rect className="sc-dark" x="7" y="-27.6" width="5" height="4.6" rx="1.2" />
      </Person>
      {/* table, BP monitor, sugar meter */}
      <rect className="sc-amber" x="128" y={G - 22} width="84" height="4" rx="2" />
      <path d={`M134 ${G - 18} V${G} M206 ${G - 18} V${G}`} style={S("trunk")} strokeWidth="2.2" />
      <rect className="sc-wall" x="146" y={G - 40} width="28" height="18" rx="3" strokeWidth="1" />
      <rect className="sc-lcd" x="150" y={G - 37} width="20" height="8" rx="1.4" />
      <path d={`M153 ${G - 33} h7 M162 ${G - 33} h5`} style={S("dark")} strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
      <circle className="sc-acc" cx="160" cy={G - 25.6} r="2" />
      <path d={`M146 ${G - 30} C138 ${G - 30} 134 ${G - 38} 126 ${G - 30}`} style={S("key")} strokeWidth="1.2" strokeLinecap="round" />
      <rect className="sc-wall" x="184" y={G - 38} width="14" height="16" rx="3.4" strokeWidth="1" />
      <rect className="sc-lcd" x="186.5" y={G - 35.4} width="9" height="5" rx="1" />
      <circle className="sc-acc" cx="191" cy={G - 26.6} r="1.8" />
      <Drop x={204} y={G - 30} s={0.6} />
      {/* chart */}
      <Card x={232} y={18} w={58} h={44} />
      <rect className="sc-acc" opacity=".16" x="236" y="42" width="50" height="14" rx="2" />
      <path d="M240 28 L252 34 L262 30 L274 44 L284 48" style={S("orange")} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="sc-acc" cx="284" cy="48" r="2.6" />
      <Bush x={300} />
      <Tree x={322} v={1} />
      <Tree x={344} v={3} s={0.85} />
    </>
  );
}

/** Sustho Fund: donors drop coins into a shared jar; verified help goes straight to the hospital for a family. */
function FundScene() {
  return (
    <>
      <Sun x={326} y={20} r={8} />
      <Cloud x={40} y={18} s={0.8} />
      <Cloud x={196} y={14} s={0.6} />
      <Land />
      <Tree x={14} v={1} s={0.9} />
      {/* donors with phones */}
      <Person x={40} s={1.05} hair="scarf" scarf="acc" dress shirt="pink" arm="hold">
        <PhoneS x={-0.5} y={-24} />
      </Person>
      <Person x={70} s={1.05} shirt="blue" arm="up" arm2="down" />
      {/* coins flying in */}
      {[[84, 40], [94, 30], [104, 36]].map(([x, y], i) => <ellipse key={i} className="sc-amber" cx={x} cy={y} rx="3.4" ry="3.4" style={{ stroke: "var(--sc-trunk)", strokeWidth: 0.6 }} />)}
      {/* the shared jar */}
      <Shadow x={124} w={34} />
      <rect className="sc-wall" x="110" y="38" width="28" height="6" rx="2" strokeWidth="1" />
      <path className="sc-win2" d="M108 46 h32 v34 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 z" />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} className="sc-amber" cx={116 + (i % 2) * 8} cy={79 - i * 3.4} rx="5.5" ry="2.2" style={{ stroke: "var(--sc-trunk)", strokeWidth: 0.5 }} />)}
      <Heart x={124} y={52} s={1.1} />
      {/* verified path to the hospital */}
      <path d="M144 56 C170 40 196 40 222 52" style={S("acc")} strokeWidth="1.4" strokeDasharray="3 4" strokeLinecap="round" fill="none" />
      <Badge x={184} y={43} r={6} />
      <Bush x={168} s={0.9} />
      <Building x={232} w={62} h={46} cols={3} rows={1} sign={<SignBox x={263} y={30}><Plus x={263} y={30} s={0.9} /></SignBox>} />
      {/* family walking in */}
      <Person x={208} s={1.05} lungi="blue" shirt="amber" hair="white" arm="hold" flip />
      <Person x={222} s={0.66} shirt="acc" arm="up" />
      <Tree x={310} v={1} />
      <Tree x={334} v={3} s={0.85} />
      <Bush x={350} s={0.8} />
    </>
  );
}

const MAP: Record<Kind, () => React.ReactNode> = {
  home: Home, hospital: Hospital, services: Services, mother: Mother, period: Period, radar: Radar, burn: Burn,
  doctors: Doctors, nosmart: NoSmart, ambulance: AmbulanceScene, pharmacy: Pharmacy, blood: Blood, clinic: ClinicScene,
  vaccine: Vaccine, mental: Mental, alarms: Alarms, nurse: Nurse, lab: Lab, insurance: Insurance, probashi: Probashi,
  firstaid: FirstAid, ncd: Ncd, fund: FundScene,
};

export function Scene({ kind, className = "" }: { kind: Kind; className?: string }) {
  const Draw = MAP[kind];
  return (
    <div className={"scene-wrap " + className} aria-hidden>
      <svg className="scene" viewBox="0 4 360 92" preserveAspectRatio="xMidYMax meet" focusable="false">
        <Draw />
      </svg>
    </div>
  );
}
