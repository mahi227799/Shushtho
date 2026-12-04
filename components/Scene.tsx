/* Small flat pastel scenes for the top of the main screens: one scene per topic, drawn here as SVG
   (original art, no outside images). Colours come from CSS classes (.sc-*) so they follow the dark and
   light green themes. Decorative only: hidden from screen readers. */

type Kind =
  | "home" | "hospital" | "services" | "mother" | "period" | "radar" | "burn" | "doctors" | "nosmart"
  | "ambulance" | "pharmacy" | "blood" | "clinic" | "vaccine" | "mental" | "alarms" | "nurse" | "lab"
  | "insurance" | "probashi" | "firstaid" | "ncd";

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

/* ---------- scenes ---------- */
function Home() {
  return (
    <>
      <Sun x={58} y={22} />
      <Cloud x={42} y={30} s={1.1} />
      <Cloud x={210} y={20} s={0.8} />
      <Birds x={120} y={18} />
      <Land road />
      <House x={16} />
      <Tree x={62} v={1} />
      <Tree x={74} v={2} s={0.8} />
      <Ambulance x={112} />
      <Bush x={196} />
      <Building x={226} w={66} h={52} cols={3} rows={2} sign={<SignBox x={259} y={24}><Plus x={259} y={24} /></SignBox>} />
      <Tree x={312} v={3} />
      <Tree x={336} v={1} s={0.8} />
    </>
  );
}
function Hospital() {
  return (
    <>
      <Cloud x={60} y={24} />
      <Cloud x={300} y={18} s={0.7} />
      <Birds x={250} y={26} />
      <Land road />
      <Tree x={30} v={2} />
      <Tree x={46} v={1} s={0.8} />
      <Building x={130} w={92} h={56} cols={4} rows={2} sign={<SignBox x={176} y={20}><Plus x={176} y={20} /></SignBox>} />
      {/* map pin and route */}
      <path className="sc-acc-s" d="M70 89 C95 70 100 92 128 82" fill="none" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
      <g transform="translate(236 8)">
        <path className="sc-red" d="M10 0 C4.5 0 0 4.4 0 9.8 C0 17 10 27 10 27 C10 27 20 17 20 9.8 C20 4.4 15.5 0 10 0 Z" />
        <circle className="sc-white" cx="10" cy="10" r="4" />
      </g>
      <Tree x={250} v={3} />
      <Bush x={290} />
      <Tree x={326} v={1} />
    </>
  );
}
function Services() {
  return (
    <>
      <Sun x={320} y={20} r={8} />
      <Cloud x={70} y={22} s={0.9} />
      <Cloud x={190} y={16} s={0.7} />
      <Land />
      <Tree x={18} v={1} s={0.9} />
      <Building x={34} w={58} h={44} cols={3} rows={1} sign={<SignBox x={63} y={30}><Plus x={63} y={30} s={0.9} /></SignBox>} />
      <Building x={106} w={50} h={36} cols={2} rows={1} sign={
        <SignBox x={131} y={38}><g transform="translate(131 38) rotate(-35)"><rect className="sc-pink" x="-6" y="-2.6" width="12" height="5.2" rx="2.6" /><rect className="sc-white" x="0" y="-2.6" width="6" height="5.2" rx="2.6" /></g></SignBox>
      } />
      <Tree x={168} v={2} />
      <Building x={182} w={54} h={40} cols={3} rows={1} sign={
        <SignBox x={209} y={34}><path className="sc-blue-s" d="M206.5 28.5 h5 M207.5 28.5 v4.5 l-3.5 6 h10 l-3.5 -6 v-4.5" strokeWidth="1.6" /></SignBox>
      } />
      <Bush x={250} />
      <House x={270} w={34} h={22} />
      <Tree x={322} v={3} />
      <Tree x={344} v={1} s={0.8} />
    </>
  );
}
function Mother() {
  return (
    <>
      <Sun x={52} y={22} />
      <Cloud x={150} y={20} />
      <Cloud x={292} y={26} s={0.8} />
      <Birds x={210} y={16} />
      <Land />
      <House x={20} w={36} h={24} roof="sc-pink" />
      <Tree x={74} v={1} />
      {/* pram */}
      <g>
        <Shadow x={140} w={44} />
        <path className="sc-pink" d="M120 66 A20 20 0 0 1 152 62 L152 74 L120 74 Z" />
        <path className="sc-wall" strokeWidth="1" d="M120 70 H160 A6 6 0 0 1 154 78 H126 A6 6 0 0 1 120 70 Z" />
        <path className="sc-line" d="M160 70 L168 58 h5" strokeWidth="2" strokeLinecap="round" />
        <circle className="sc-dark" cx="128" cy="81" r="3.6" />
        <circle className="sc-dark" cx="152" cy="81" r="3.6" />
      </g>
      {/* heart balloon */}
      <path className="sc-line" d="M170 58 C176 46 180 40 186 34" strokeWidth="1" />
      <path className="sc-red" d="M186 34 c-6 -4 -10 -10 -5 -14 c3 -2 5 0 5 2 c0 -2 2 -4 5 -2 c5 4 1 10 -5 14 z" />
      <Bush x={214} />
      <Tree x={240} v={2} />
      <Building x={262} w={60} h={46} cols={3} rows={2} sign={<SignBox x={292} y={30}><path className="sc-red" d="M292 35 c-4 -3 -7 -6 -4 -9 c2 -1.5 4 0 4 1.5 c0 -1.5 2 -3 4 -1.5 c3 3 0 6 -4 9z" /></SignBox>} />
      <Tree x={340} v={1} s={0.85} />
    </>
  );
}
function Period() {
  return (
    <>
      <circle className="sc-glow" cx="304" cy="24" r="14" />
      <path className="sc-sun" d="M304 12 a12 12 0 1 0 9 20 a9 9 0 1 1 -9 -20 z" />
      <Cloud x={70} y={22} s={0.9} />
      <Land />
      {/* calendar card */}
      <g>
        <Shadow x={160} w={70} />
        <rect className="sc-wall" x="128" y="26" width="64" height="56" rx="6" strokeWidth="1" />
        <rect className="sc-pink" x="128" y="26" width="64" height="12" rx="6" />
        <rect className="sc-pink" x="128" y="32" width="64" height="6" />
        <circle className="sc-trunk" cx="142" cy="26" r="2" />
        <circle className="sc-trunk" cx="178" cy="26" r="2" />
        {[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => (
          <rect key={c + "-" + r} className={c === 1 && r === 1 ? "sc-red" : (c === 2 && r === 1) || (c === 3 && r === 0) ? "sc-pink" : "sc-win2"} x={136 + c * 13} y={44 + r * 12} width="9" height="8" rx="2" />
        )))}
      </g>
      {/* flowers */}
      {[[60, 1], [84, 0.8], [228, 0.9], [252, 1.1]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x} ${G}) scale(${s})`}>
          <path className="sc-tree2" d="M0 0 V-16" strokeWidth="1.6" style={{ stroke: "var(--sc-tree2)" }} />
          <circle className="sc-pink" cx="0" cy="-19" r="4.2" />
          <circle className="sc-pink" cx="-4" cy="-16" r="3" />
          <circle className="sc-pink" cx="4" cy="-16" r="3" />
          <circle className="sc-sun" cx="0" cy="-17" r="2" />
        </g>
      ))}
      <Tree x={24} v={3} />
      <Tree x={320} v={1} />
      <Bush x={292} />
    </>
  );
}
function Radar() {
  return (
    <>
      <Cloud x={60} y={20} />
      <Cloud x={250} y={16} s={0.7} />
      <Land />
      <Tree x={24} v={1} />
      <House x={40} w={30} h={20} />
      {/* tower with signal waves */}
      <g>
        <path className="sc-acc-s" d="M170 84 L180 34 L190 84 M174 64 H186 M176 50 H184" fill="none" strokeWidth="2" strokeLinejoin="round" />
        <circle className="sc-acc" cx="180" cy="32" r="4" />
        {[12, 22, 32].map((r) => (
          <g key={r} className="sc-acc-s" fill="none" strokeWidth="1.8" strokeLinecap="round" opacity={1 - r / 50}>
            <path d={`M${180 - r} ${32 - r * 0.5} A${r} ${r} 0 0 1 ${180 - r} ${32 + r * 0.5}`} transform={`rotate(180 ${180 - r * 0.5} 32)`} />
            <path d={`M${180 + r} ${32 - r * 0.5} A${r} ${r} 0 0 1 ${180 + r} ${32 + r * 0.5}`} />
          </g>
        ))}
      </g>
      {/* magnifier over a germ */}
      <g transform="translate(262 40)">
        <circle className="sc-wall" cx="0" cy="0" r="13" strokeWidth="1.5" />
        <circle className="sc-amber" cx="0" cy="0" r="5" />
        {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} className="sc-amber" cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} r="1.6" />)}
        <path className="sc-trunk" d="M9.5 9.5 L20 20" strokeWidth="4" strokeLinecap="round" />
      </g>
      <Bush x={300} />
      <Tree x={334} v={2} />
      <Tree x={110} v={3} />
    </>
  );
}
function Burn() {
  return (
    <>
      <Sun x={40} y={20} r={8} />
      <Cloud x={120} y={22} s={0.8} />
      <Land road />
      <Tree x={18} v={2} />
      <Building x={36} w={80} h={54} cols={4} rows={2} sign={<SignBox x={76} y={22}><Plus x={76} y={22} cls="sc-orange" /></SignBox>} />
      {/* water drops cooling a small flame */}
      <g transform="translate(170 30)">
        <path className="sc-orange" d="M14 30 c-9 0 -13 -7 -10 -14 c2 -4 5 -6 5 -11 c4 3 6 6 5 10 c2 -1 3 -3 3 -5 c4 4 6 8 5 12 c-1 5 -4 8 -8 8 z" opacity=".85" />
        <path className="sc-blue" d="M-4 -8 c-3 5 -5 7 -5 10 a5 5 0 0 0 10 0 c0 -3 -2 -5 -5 -10 z" />
        <path className="sc-blue" d="M30 -14 c-2.4 4 -4 5.6 -4 8 a4 4 0 0 0 8 0 c0 -2.4 -1.6 -4 -4 -8 z" />
        <path className="sc-blue" d="M12 -20 c-2 3.4 -3.4 4.8 -3.4 6.8 a3.4 3.4 0 0 0 6.8 0 c0 -2 -1.4 -3.4 -3.4 -6.8 z" />
      </g>
      <Ambulance x={226} flip />
      <Tree x={312} v={1} />
      <Tree x={336} v={3} s={0.9} />
    </>
  );
}
function Doctors() {
  return (
    <>
      <Cloud x={46} y={22} />
      <Cloud x={312} y={20} s={0.8} />
      <Birds x={96} y={14} />
      <Land />
      <Tree x={20} v={3} />
      <Building x={40} w={70} h={46} cols={3} rows={2} sign={
        <SignBox x={75} y={30}><path className="sc-acc-s" d="M71 25 v4 a4 4 0 0 0 8 0 v-4 M75 33 v3 a3 3 0 0 0 6 0 v-2" fill="none" strokeWidth="1.4" strokeLinecap="round" /><circle className="sc-acc" cx="81" cy="33" r="1.6" /></SignBox>
      } />
      {/* phone with a video call */}
      <g transform="translate(150 22)">
        <Shadow x={18} w={40} />
        <rect className="sc-dark" x="0" y="0" width="36" height="60" rx="7" />
        <rect className="sc-win2" x="3" y="6" width="30" height="44" rx="3" />
        <circle className="sc-wall" cx="18" cy="22" r="7" strokeWidth="0" />
        <path className="sc-wall" strokeWidth="0" d="M7 44 a11 9 0 0 1 22 0 z" />
        <circle className="sc-red" cx="18" cy="55" r="2.4" />
      </g>
      {/* calendar */}
      <g transform="translate(212 40)">
        <rect className="sc-wall" x="0" y="0" width="34" height="34" rx="5" strokeWidth="1" />
        <rect className="sc-acc" x="0" y="0" width="34" height="9" rx="4" />
        <path className="sc-acc-s" d="M10 21 l5 5 l10 -10" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Bush x={272} />
      <Tree x={300} v={1} />
      <Tree x={328} v={2} />
    </>
  );
}
function NoSmart() {
  return (
    <>
      <Sun x={300} y={22} />
      <Cloud x={84} y={20} s={0.9} />
      <Land />
      {/* village hut */}
      <g>
        <Shadow x={46} w={44} />
        <rect className="sc-wall" x="28" y="62" width="36" height="22" rx="2" strokeWidth="1" />
        <path className="sc-amber" d="M22 64 L46 44 L70 64 Z" />
        <rect className="sc-win2" x="40" y="70" width="10" height="14" rx="1" />
      </g>
      <Tree x={86} v={1} />
      <Tree x={102} v={2} s={0.8} />
      {/* basic phone */}
      <g transform="translate(150 20)">
        <Shadow x={15} w={34} />
        <rect className="sc-dark" x="0" y="0" width="30" height="62" rx="8" />
        <rect className="sc-lcd" x="4" y="7" width="22" height="18" rx="2" />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={r + "-" + c} className="sc-key" x={5 + c * 7} y={31 + r * 8} width="5" height="5" rx="1.4" />))}
      </g>
      {/* cell tower */}
      <g>
        <path className="sc-line" d="M230 84 L238 36 L246 84 M233 66 H243 M235 52 H241" strokeWidth="2" strokeLinejoin="round" />
        <circle className="sc-acc" cx="238" cy="34" r="3.4" />
        {[9, 17].map((r) => (
          <g key={r} className="sc-acc-s" fill="none" strokeWidth="1.8" strokeLinecap="round">
            <path d={`M${238 - r} ${30} a${r} ${r} 0 0 1 ${r * 2} 0`} />
          </g>
        ))}
      </g>
      <Bush x={270} />
      <Tree x={326} v={3} />
    </>
  );
}
function AmbulanceScene() {
  return (
    <>
      <Cloud x={60} y={22} />
      <Cloud x={240} y={18} s={0.8} />
      <Birds x={160} y={16} />
      <Land road />
      <Tree x={24} v={1} />
      <Tree x={44} v={2} s={0.8} />
      <Ambulance x={90} />
      <Ambulance x={190} flip />
      <Tree x={290} v={3} />
      <Building x={302} w={50} h={40} cols={2} rows={1} sign={<SignBox x={327} y={34}><Plus x={327} y={34} s={0.8} /></SignBox>} />
    </>
  );
}
function Pharmacy() {
  return (
    <>
      <Sun x={44} y={20} r={8} />
      <Cloud x={200} y={20} />
      <Land road />
      <Building x={18} w={64} h={44} cols={3} rows={1} sign={<SignBox x={50} y={30}><Plus x={50} y={30} s={0.9} /></SignBox>} />
      <Tree x={98} v={2} />
      {/* delivery bike with a box */}
      <g transform="translate(140 52)">
        <Shadow x={24} w={50} />
        <circle className="sc-dark" cx="8" cy="27" r="6" />
        <circle className="sc-dark" cx="42" cy="27" r="6" />
        <circle className="sc-white" cx="8" cy="27" r="2" />
        <circle className="sc-white" cx="42" cy="27" r="2" />
        <path className="sc-acc" d="M6 20 h22 l6 -8 h8 l2 4 h-6 l-4 6 l4 6 h-30 z" />
        <rect className="sc-amber" x="2" y="4" width="20" height="16" rx="2" />
        <Plus x={12} y={12} s={0.8} cls="sc-white" />
        <circle className="sc-skin" cx="34" cy="0" r="5" />
        <path className="sc-acc" d="M30 6 h8 l3 10 h-12 z" />
      </g>
      <House x={232} w={34} h={22} />
      <Tree x={286} v={1} />
      <Tree x={312} v={3} />
      <Bush x={340} />
    </>
  );
}
function Blood() {
  return (
    <>
      <Cloud x={60} y={22} />
      <Cloud x={300} y={20} s={0.8} />
      <Land />
      <Tree x={24} v={3} />
      <Building x={44} w={70} h={48} cols={3} rows={2} sign={<SignBox x={79} y={28}><Plus x={79} y={28} cls="sc-red" /></SignBox>} />
      {/* big drop with a heart */}
      <g transform="translate(176 18)">
        <Shadow x={0} w={40} />
        <path className="sc-red" d="M0 0 C-8 14 -18 26 -18 40 a18 18 0 0 0 36 0 C18 26 8 14 0 0 Z" opacity=".9" />
        <path className="sc-white" d="M0 50 c-6 -4 -10 -8 -6 -12 c2 -2 5 -1 6 1 c1 -2 4 -3 6 -1 c4 4 0 8 -6 12 z" />
      </g>
      <Bush x={222} />
      <House x={250} w={32} h={22} roof="sc-pink" />
      <Tree x={304} v={1} />
      <Tree x={332} v={2} />
    </>
  );
}
function ClinicScene() {
  return (
    <>
      <Sun x={300} y={22} />
      <Cloud x={70} y={20} />
      <Birds x={200} y={16} />
      <Land />
      <Tree x={20} v={1} />
      <Tree x={40} v={2} s={0.85} />
      <House x={62} w={30} h={20} roof="sc-amber" />
      <Building x={128} w={84} h={42} cols={4} rows={1} flag sign={<SignBox x={170} y={34}><Plus x={170} y={34} s={0.9} /></SignBox>} />
      <Bush x={232} />
      <House x={256} w={30} h={20} roof="sc-amber" />
      <Tree x={312} v={3} />
      <Tree x={338} v={1} s={0.8} />
    </>
  );
}
function Vaccine() {
  return (
    <>
      <Cloud x={50} y={22} />
      <Cloud x={280} y={18} s={0.8} />
      <Land />
      <Tree x={20} v={2} />
      <Tree x={38} v={1} s={0.9} />
      {/* shield with a syringe */}
      <g transform="translate(160 18)">
        <Shadow x={0} w={44} />
        <path className="sc-acc" d="M0 0 L22 8 V28 C22 42 12 52 0 58 C-12 52 -22 42 -22 28 V8 Z" />
        <g transform="rotate(45)">
          <rect className="sc-white" x="12" y="-4" width="22" height="8" rx="2" />
          <rect className="sc-blue" x="16" y="-2.5" width="10" height="5" rx="1" />
          <path className="sc-white" d="M34 -1.2 h10 v2.4 h-10 z M10 -6 h3 v12 h-3 z" />
        </g>
      </g>
      <House x={210} w={34} h={22} roof="sc-pink" />
      <Bush x={262} />
      <Tree x={300} v={3} />
      <Tree x={332} v={1} />
      <Tree x={92} v={3} s={0.9} />
    </>
  );
}
function Mental() {
  return (
    <>
      <Sun x={64} y={24} r={10} />
      <Cloud x={200} y={20} />
      <Birds x={130} y={14} />
      <Land />
      <Tree x={30} v={2} />
      {/* big tree with a bench */}
      <g>
        <rect className="sc-trunk" x="168" y="46" width="6" height="38" rx="2" />
        <circle className="sc-tree" cx="160" cy="40" r="17" />
        <circle className="sc-tree2" cx="182" cy="36" r="15" />
        <circle className="sc-tree" cx="172" cy="24" r="14" />
        <Shadow x={216} w={44} />
        <rect className="sc-amber" x="196" y="70" width="40" height="4" rx="2" />
        <rect className="sc-amber" x="196" y="63" width="40" height="3.4" rx="1.7" />
        <path className="sc-trunk" d="M200 74 v10 M232 74 v10" strokeWidth="2.2" />
      </g>
      {/* hearts drifting */}
      <path className="sc-pink" d="M252 40 c-4 -3 -7 -6 -4 -9 c2 -1.5 4 0 4 1.5 c0 -1.5 2 -3 4 -1.5 c3 3 0 6 -4 9z" />
      <path className="sc-pink" d="M268 28 c-3 -2.2 -5 -4.4 -3 -6.6 c1.5 -1 3 0 3 1 c0 -1 1.5 -2 3 -1 c2 2.2 0 4.4 -3 6.6z" />
      <Bush x={280} />
      <Tree x={318} v={1} />
      <Tree x={340} v={3} s={0.85} />
      <Bush x={100} />
    </>
  );
}
function Alarms() {
  return (
    <>
      <Cloud x={60} y={22} />
      <Cloud x={300} y={20} s={0.8} />
      <Land />
      <Tree x={22} v={1} />
      <Tree x={40} v={2} s={0.8} />
      {/* alarm clock */}
      <g transform="translate(150 50)">
        <Shadow x={0} w={44} />
        <path className="sc-trunk" d="M-14 22 l-4 8 M14 22 l4 8" strokeWidth="2.4" strokeLinecap="round" />
        <circle className="sc-acc" cx="-14" cy="-20" r="7" />
        <circle className="sc-acc" cx="14" cy="-20" r="7" />
        <circle className="sc-wall" cx="0" cy="0" r="24" strokeWidth="3" style={{ stroke: "var(--sc-acc)" }} />
        <path className="sc-trunk" d="M0 0 V-14 M0 0 L10 6" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* pills */}
      <g transform="translate(212 70) rotate(-30)">
        <rect className="sc-pink" x="-12" y="-5" width="24" height="10" rx="5" />
        <rect className="sc-white" x="0" y="-5" width="12" height="10" rx="5" />
      </g>
      <circle className="sc-amber" cx="236" cy="78" r="5" />
      <circle className="sc-blue" cx="250" cy="80" r="4" />
      <Bush x={282} />
      <Tree x={316} v={3} />
      <Tree x={340} v={1} s={0.85} />
    </>
  );
}
function Nurse() {
  return (
    <>
      <Sun x={300} y={20} r={8} />
      <Cloud x={70} y={22} />
      <Land />
      <Tree x={20} v={3} />
      <House x={50} w={44} h={28} />
      <path className="sc-red" d="M72 50 c-3 -2.4 -6 -5 -3.4 -7.4 c1.6 -1.2 3.4 0 3.4 1.2 c0 -1.2 1.8 -2.4 3.4 -1.2 c2.6 2.4 0 5 -3.4 7.4z" />
      {/* nurse bag */}
      <g transform="translate(150 54)">
        <Shadow x={18} w={44} />
        <path className="sc-line" d="M10 4 v-6 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 v6" strokeWidth="2.4" />
        <rect className="sc-wall" x="0" y="4" width="36" height="26" rx="5" strokeWidth="1.2" />
        <Plus x={18} y={17} s={1} cls="sc-red" />
      </g>
      <Tree x={226} v={1} />
      <Bush x={252} />
      <House x={276} w={32} h={22} roof="sc-pink" />
      <Tree x={332} v={2} />
    </>
  );
}
function Lab() {
  return (
    <>
      <Cloud x={50} y={22} />
      <Cloud x={250} y={16} s={0.7} />
      <Land />
      <House x={22} w={42} h={26} />
      <Tree x={82} v={1} />
      {/* flask and test tubes */}
      <g transform="translate(150 26)">
        <Shadow x={12} w={40} />
        <path className="sc-wall" strokeWidth="1.4" d="M6 0 h12 v4 h-2 v14 l12 26 a4 4 0 0 1 -4 6 h-24 a4 4 0 0 1 -4 -6 l12 -26 v-14 h-2 z" />
        <path className="sc-blue" d="M2 42 l6 -12 h8 l6 12 a3 3 0 0 1 -3 4 h-14 a3 3 0 0 1 -3 -4 z" />
        <circle className="sc-white" cx="10" cy="38" r="1.6" />
      </g>
      <g transform="translate(196 44)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 10} 0)`}>
            <rect className="sc-wall" x="0" y="0" width="7" height="30" rx="3.5" strokeWidth="1" />
            <rect className={["sc-red", "sc-amber", "sc-acc"][i]} x="1" y="16" width="5" height="13" rx="2.5" />
          </g>
        ))}
      </g>
      <Bush x={250} />
      <Tree x={286} v={3} />
      <Tree x={316} v={2} />
      <Tree x={340} v={1} s={0.8} />
    </>
  );
}
function Insurance() {
  return (
    <>
      <Sun x={60} y={22} />
      <Cloud x={240} y={20} />
      <Land />
      <Tree x={20} v={2} />
      <Building x={36} w={60} h={42} cols={3} rows={1} sign={<SignBox x={66} y={32}><Plus x={66} y={32} s={0.9} /></SignBox>} />
      {/* family under an umbrella-shield */}
      <g transform="translate(176 20)">
        <Shadow x={0} w={60} />
        <path className="sc-acc" d="M-30 18 a30 22 0 0 1 60 0 z" />
        <path className="sc-line" d="M0 18 V56 a4 4 0 0 1 -8 0" strokeWidth="2" />
        <circle className="sc-skin" cx="-14" cy="38" r="5" />
        <rect className="sc-blue" x="-19" y="44" width="10" height="20" rx="4" />
        <circle className="sc-skin" cx="14" cy="38" r="5" />
        <rect className="sc-pink" x="9" y="44" width="10" height="20" rx="4" />
      </g>
      <Bush x={232} />
      <House x={258} w={32} h={22} />
      <Tree x={312} v={1} />
      <Tree x={336} v={3} s={0.9} />
    </>
  );
}
function Probashi() {
  return (
    <>
      <Cloud x={70} y={24} />
      <Cloud x={226} y={30} s={0.8} />
      <path className="sc-acc-s" d="M40 40 C110 6 200 8 290 30" fill="none" strokeWidth="1.4" strokeDasharray="3 5" strokeLinecap="round" />
      <g transform="translate(286 22) rotate(12)">
        <path className="sc-wall" strokeWidth="1" d="M-14 0 h22 l8 -2 a2 2 0 0 1 0 4 l-8 2 h-22 z" />
        <path className="sc-acc" d="M-2 0 l-6 -9 h4 l10 9 z M-2 2 l-6 9 h4 l10 -9 z M-14 0 l-4 -5 h3 l4 5 z" />
      </g>
      <Land />
      <Tree x={22} v={1} />
      <House x={38} w={34} h={22} roof="sc-amber" />
      <Tree x={90} v={2} />
      {/* phone with a heart, linking the family */}
      <g transform="translate(150 34)">
        <Shadow x={13} w={32} />
        <rect className="sc-dark" x="0" y="0" width="26" height="48" rx="6" />
        <rect className="sc-win2" x="3" y="5" width="20" height="34" rx="3" />
        <path className="sc-red" d="M13 28 c-4 -3 -7 -6 -4 -9 c2 -1.5 4 0 4 1.5 c0 -1.5 2 -3 4 -1.5 c3 3 0 6 -4 9z" />
      </g>
      <Bush x={214} />
      <Building x={246} w={56} h={44} cols={3} rows={2} />
      <Tree x={322} v={3} />
    </>
  );
}
function FirstAid() {
  return (
    <>
      <Sun x={300} y={22} r={8} />
      <Cloud x={60} y={22} />
      <Land />
      <Tree x={20} v={1} />
      <Tree x={40} v={3} s={0.9} />
      {/* first aid kit */}
      <g transform="translate(140 40)">
        <Shadow x={24} w={56} />
        <path className="sc-line" d="M16 4 v-6 a4 4 0 0 1 4 -4 h8 a4 4 0 0 1 4 4 v6" strokeWidth="2.6" />
        <rect className="sc-red" x="0" y="4" width="48" height="38" rx="6" />
        <rect className="sc-white" x="18" y="12" width="12" height="22" rx="2" />
        <rect className="sc-white" x="13" y="17" width="22" height="12" rx="2" />
      </g>
      {/* bandage */}
      <g transform="translate(222 74) rotate(-20)">
        <rect className="sc-amber" x="-16" y="-5" width="32" height="10" rx="5" />
        <rect className="sc-white" x="-5" y="-4" width="10" height="8" rx="1.5" opacity=".8" />
      </g>
      <Bush x={256} />
      <Tree x={292} v={2} />
      <Tree x={320} v={1} />
      <Tree x={342} v={3} s={0.8} />
      <Bush x={96} />
    </>
  );
}
function Ncd() {
  return (
    <>
      <Cloud x={60} y={22} />
      <Cloud x={300} y={20} s={0.8} />
      <Land />
      <Tree x={22} v={2} />
      <Tree x={42} v={1} s={0.9} />
      {/* heart with a pulse line */}
      <g transform="translate(150 22)">
        <Shadow x={18} w={50} />
        <path className="sc-red" d="M18 56 C4 46 -6 36 -2 22 C2 10 14 8 18 18 C22 8 34 10 38 22 C42 36 32 46 18 56 Z" opacity=".9" />
        <path className="sc-white-s" d="M-4 32 H8 L12 24 L17 40 L22 28 L25 32 H40" fill="none" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {/* glucose meter */}
      <g transform="translate(216 46)">
        <Shadow x={12} w={30} />
        <rect className="sc-wall" x="0" y="0" width="26" height="38" rx="6" strokeWidth="1.2" />
        <rect className="sc-lcd" x="4" y="5" width="18" height="12" rx="2" />
        <circle className="sc-acc" cx="13" cy="27" r="4" />
      </g>
      <Bush x={262} />
      <Tree x={298} v={3} />
      <Tree x={328} v={1} />
    </>
  );
}

const MAP: Record<Kind, () => React.ReactNode> = {
  home: Home, hospital: Hospital, services: Services, mother: Mother, period: Period, radar: Radar, burn: Burn,
  doctors: Doctors, nosmart: NoSmart, ambulance: AmbulanceScene, pharmacy: Pharmacy, blood: Blood, clinic: ClinicScene,
  vaccine: Vaccine, mental: Mental, alarms: Alarms, nurse: Nurse, lab: Lab, insurance: Insurance, probashi: Probashi,
  firstaid: FirstAid, ncd: Ncd,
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
