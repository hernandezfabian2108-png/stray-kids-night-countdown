import type { CSSProperties, ReactNode } from "react";
import { CARDS, type Item, type SleeveId } from "./day14-binder";

/* ---------- helpers ---------- */
function starPath(cx: number, cy: number, R: number, r: number, n = 5) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return `M${pts.join(" L")}Z`;
}
export function sparklePath(cx: number, cy: number, R: number) {
  const k = R * 0.16;
  return `M${cx} ${cy - R} Q${cx + k} ${cy - k} ${cx + R} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + R} Q${cx - k} ${cy + k} ${cx - R} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - R}Z`;
}
const HEART = "M50 86 C14 62 6 38 22 24 C34 14 46 20 50 32 C54 20 66 14 78 24 C94 38 86 62 50 86Z";

/** Draws its shapes twice: a white die-cut outline underneath, then the colors. */
function Die({ children }: { children: ReactNode }) {
  return (
    <>
      <g className="lb-die">{children}</g>
      {children}
    </>
  );
}

/** Shared gradients and patterns, rendered once per scene. */
export function ArtDefs() {
  const stop = (offset: string, v: string) => <stop offset={offset} style={{ stopColor: `var(${v})` }} />;
  return (
    <svg className="lb-defs" aria-hidden width="0" height="0" focusable="false">
      <defs>
        <linearGradient id="lb-g-gold" x1="0" y1="0" x2="0" y2="1">{stop("0", "--lb-gold-1")}{stop(".55", "--lb-gold-2")}{stop("1", "--lb-gold-3")}</linearGradient>
        <linearGradient id="lb-g-bow" x1="0" y1="0" x2="0" y2="1">{stop("0", "--lb-pink-1")}{stop("1", "--lb-pink-2")}</linearGradient>
        <linearGradient id="lb-g-heart" x1="0" y1="0" x2=".4" y2="1">{stop("0", "--lb-heart-1")}{stop("1", "--lb-heart-2")}</linearGradient>
        <linearGradient id="lb-g-lilac" x1="0" y1="0" x2="0" y2="1">{stop("0", "--lb-lilac-1")}{stop("1", "--lb-lilac-2")}</linearGradient>
        <radialGradient id="lb-g-petal" cx=".5" cy=".85" r=".9">{stop("0", "--lb-petal-2")}{stop("1", "--lb-petal")}</radialGradient>
        <radialGradient id="lb-g-sun" cx=".4" cy=".35" r=".7">{stop("0", "--lb-gold-1")}{stop("1", "--lb-sun")}</radialGradient>
        <pattern id="lb-p-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="1.9" fill="var(--lb-white)" opacity=".85" />
        </pattern>
        <pattern id="lb-p-stripes" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="9" fill="var(--lb-mint-2)" />
        </pattern>
      </defs>
    </svg>
  );
}

/* ---------- SKZOO faces ---------- */
function Face({ smile = true }: { smile?: boolean }) {
  return (
    <>
      <ellipse cx="27" cy="67" rx="6.5" ry="3.6" fill="var(--lb-blush)" />
      <ellipse cx="73" cy="67" rx="6.5" ry="3.6" fill="var(--lb-blush)" />
      <ellipse cx="38" cy="57" rx="4.3" ry="5.2" fill="var(--lb-face)" />
      <ellipse cx="62" cy="57" rx="4.3" ry="5.2" fill="var(--lb-face)" />
      <circle cx="39.5" cy="55" r="1.7" fill="var(--lb-white)" />
      <circle cx="63.5" cy="55" r="1.7" fill="var(--lb-white)" />
      {smile && <path d="M45.5 68 Q50 72.5 54.5 68" fill="none" stroke="var(--lb-face)" strokeWidth="2.4" strokeLinecap="round" />}
    </>
  );
}
const head = <ellipse cx="50" cy="58" rx="34" ry="30" fill="var(--z-fur)" />;

function zooShapes(id: string): ReactNode {
  switch (id) {
    case "wolfchan":
      return (<>
        <path d="M18 46 L23 7 L47 32Z" fill="var(--z-fur)" /><path d="M82 46 L77 7 L53 32Z" fill="var(--z-fur)" />
        <path d="M25 37 L26.5 17 L40 31Z" fill="var(--z-inner)" /><path d="M75 37 L73.5 17 L60 31Z" fill="var(--z-inner)" />
        {head}<ellipse cx="50" cy="70" rx="15" ry="10" fill="var(--z-muzzle)" /><Face smile={false} />
        <ellipse cx="50" cy="65" rx="4.2" ry="3" fill="var(--lb-face)" />
        <path d="M46 70 Q50 74 54 70" fill="none" stroke="var(--lb-face)" strokeWidth="2.2" strokeLinecap="round" />
      </>);
    case "leebit":
      return (<>
        <ellipse cx="37" cy="22" rx="9.5" ry="24" transform="rotate(-12 37 22)" fill="var(--z-fur)" />
        <ellipse cx="63" cy="22" rx="9.5" ry="24" transform="rotate(12 63 22)" fill="var(--z-fur)" />
        <ellipse cx="37" cy="23" rx="4.6" ry="16" transform="rotate(-12 37 23)" fill="var(--z-inner)" />
        <ellipse cx="63" cy="23" rx="4.6" ry="16" transform="rotate(12 63 23)" fill="var(--z-inner)" />
        {head}<Face /><ellipse cx="50" cy="64" rx="3" ry="2.2" fill="var(--z-inner)" />
      </>);
    case "dwaekki":
      return (<>
        <ellipse cx="33" cy="26" rx="8.5" ry="17" transform="rotate(-22 33 26)" fill="var(--z-fur)" />
        <ellipse cx="67" cy="26" rx="8.5" ry="17" transform="rotate(22 67 26)" fill="var(--z-fur)" />
        <ellipse cx="33" cy="27" rx="4" ry="10" transform="rotate(-22 33 27)" fill="var(--z-inner)" />
        <ellipse cx="67" cy="27" rx="4" ry="10" transform="rotate(22 67 27)" fill="var(--z-inner)" />
        {head}<Face smile={false} />
        <ellipse cx="50" cy="68" rx="10.5" ry="7.5" fill="var(--z-accent)" />
        <ellipse cx="46.5" cy="68" rx="1.8" ry="2.6" fill="var(--lb-face)" opacity=".55" />
        <ellipse cx="53.5" cy="68" rx="1.8" ry="2.6" fill="var(--lb-face)" opacity=".55" />
      </>);
    case "jiniret":
      return (<>
        <circle cx="23" cy="37" r="10" fill="var(--z-fur)" /><circle cx="77" cy="37" r="10" fill="var(--z-fur)" />
        <circle cx="23" cy="37" r="5.5" fill="var(--z-inner)" /><circle cx="77" cy="37" r="5.5" fill="var(--z-inner)" />
        {head}
        <ellipse cx="37" cy="57" rx="10" ry="8.5" transform="rotate(-18 37 57)" fill="var(--z-accent)" />
        <ellipse cx="63" cy="57" rx="10" ry="8.5" transform="rotate(18 63 57)" fill="var(--z-accent)" />
        <Face /><ellipse cx="50" cy="64.5" rx="3.4" ry="2.5" fill="var(--z-inner)" />
      </>);
    case "hanquokka":
      return (<>
        <circle cx="22" cy="40" r="9.5" fill="var(--z-fur)" /><circle cx="78" cy="40" r="9.5" fill="var(--z-fur)" />
        <circle cx="22" cy="40" r="4.8" fill="var(--z-inner)" /><circle cx="78" cy="40" r="4.8" fill="var(--z-inner)" />
        {head}<ellipse cx="50" cy="69" rx="14" ry="10" fill="var(--z-muzzle)" /><Face smile={false} />
        <ellipse cx="50" cy="63" rx="3.6" ry="2.6" fill="var(--lb-face)" />
        <path d="M42.5 66.5 Q50 78 57.5 66.5Z" fill="var(--lb-face)" /><ellipse cx="50" cy="72" rx="3.4" ry="2" fill="var(--lb-heart-1)" />
      </>);
    case "bbokari":
      return (<>
        <path d="M42 31 C38 15 49 10 51 25 C53 12 66 15 58 31Z" fill="var(--z-fur)" />
        {head}<Face smile={false} />
        <path d="M42.5 64 Q50 59 57.5 64 Q50 74 42.5 64Z" fill="var(--z-accent)" />
      </>);
    case "puppym":
      return (<>
        {head}
        <ellipse cx="50" cy="69" rx="14.5" ry="10" fill="var(--z-muzzle)" /><Face smile={false} />
        <ellipse cx="21" cy="55" rx="10.5" ry="21" transform="rotate(16 21 55)" fill="var(--z-accent)" />
        <ellipse cx="79" cy="55" rx="10.5" ry="21" transform="rotate(-16 79 55)" fill="var(--z-accent)" />
        <ellipse cx="50" cy="64.5" rx="4.6" ry="3.3" fill="var(--lb-face)" />
        <path d="M46 69.5 Q50 73.5 54 69.5" fill="none" stroke="var(--lb-face)" strokeWidth="2.2" strokeLinecap="round" />
      </>);
    case "foxiny":
      return (<>
        <path d="M16 48 L21 6 L47 31Z" fill="var(--z-fur)" /><path d="M84 48 L79 6 L53 31Z" fill="var(--z-fur)" />
        <path d="M19.6 20 L21 6 L31.5 15.5Z" fill="var(--z-accent)" /><path d="M80.4 20 L79 6 L68.5 15.5Z" fill="var(--z-accent)" />
        <path d="M24 37 L25 19 L38 30Z" fill="var(--z-inner)" /><path d="M76 37 L75 19 L62 30Z" fill="var(--z-inner)" />
        {head}<path d="M17 60 Q26 86 50 80 Q74 86 83 60 Q70 73 50 71 Q30 73 17 60Z" fill="var(--z-muzzle)" />
        <Face smile={false} /><ellipse cx="50" cy="66" rx="3.6" ry="2.6" fill="var(--lb-face)" />
        <path d="M46.5 70 Q50 73.5 53.5 70" fill="none" stroke="var(--lb-face)" strokeWidth="2.2" strokeLinecap="round" />
      </>);
    default:
      return null;
  }
}

/* ---------- Stickers ---------- */
function stickerShapes(id: string): ReactNode {
  switch (id) {
    case "estrella":
      return (<Die>
        <path d={starPath(50, 54, 42, 19)} fill="url(#lb-g-gold)" strokeLinejoin="round" />
        <path d={starPath(46, 48, 22, 10)} fill="var(--lb-white)" opacity=".35" />
        <circle cx="42" cy="57" r="2.6" fill="var(--lb-face)" /><circle cx="58" cy="57" r="2.6" fill="var(--lb-face)" />
        <path d="M46 63 Q50 66.5 54 63" fill="none" stroke="var(--lb-face)" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="37" cy="62" rx="3.4" ry="2" fill="var(--lb-blush)" /><ellipse cx="63" cy="62" rx="3.4" ry="2" fill="var(--lb-blush)" />
      </Die>);
    case "destellos":
      return (<Die>
        <path d={sparklePath(42, 52, 30)} fill="url(#lb-g-gold)" />
        <path d={sparklePath(76, 24, 15)} fill="var(--lb-pink-1)" />
        <path d={sparklePath(78, 76, 11)} fill="var(--lb-sky-1)" />
      </Die>);
    case "lazo":
      return (<Die>
        <path d="M47 55 L32 90 L42 84 L48 94 L54 58Z" fill="url(#lb-g-bow)" />
        <path d="M53 55 L68 90 L58 84 L52 94 L46 58Z" fill="url(#lb-g-bow)" />
        <path d="M50 48 C30 20 4 24 7 46 C10 68 32 66 50 54Z" fill="url(#lb-g-bow)" />
        <path d="M50 48 C70 20 96 24 93 46 C90 68 68 66 50 54Z" fill="url(#lb-g-bow)" />
        <path d="M44 48 C32 34 18 34 17 44" fill="none" stroke="var(--lb-pink-2)" strokeWidth="2" opacity=".6" />
        <path d="M56 48 C68 34 82 34 83 44" fill="none" stroke="var(--lb-pink-2)" strokeWidth="2" opacity=".6" />
        <rect x="41" y="41" width="18" height="18" rx="7" fill="var(--lb-pink-2)" />
        <ellipse cx="47" cy="46" rx="3" ry="2" fill="var(--lb-white)" opacity=".6" />
      </Die>);
    case "corazon":
      return (<Die>
        <path d={HEART} fill="url(#lb-g-heart)" />
        <ellipse cx="31" cy="36" rx="8" ry="5" transform="rotate(-35 31 36)" fill="var(--lb-white)" opacity=".55" />
        <circle cx="40" cy="30" r="2.4" fill="var(--lb-white)" opacity=".7" />
      </Die>);
    case "flor":
      return (<Die>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="50" cy="28" rx="15" ry="21" transform={`rotate(${r} 50 50)`} fill="url(#lb-g-petal)" />
        ))}
        <circle cx="50" cy="50" r="12" fill="url(#lb-g-sun)" />
        <circle cx="46" cy="46" r="3" fill="var(--lb-white)" opacity=".7" />
      </Die>);
    case "notas":
      return (<Die>
        <path d="M34 26 L78 16 L78 26 L34 36Z" fill="url(#lb-g-lilac)" />
        <rect x="31" y="28" width="5" height="46" rx="2" fill="url(#lb-g-lilac)" />
        <rect x="74" y="18" width="5" height="46" rx="2" fill="url(#lb-g-lilac)" />
        <ellipse cx="26" cy="75" rx="11" ry="8.5" transform="rotate(-20 26 75)" fill="url(#lb-g-lilac)" />
        <ellipse cx="69" cy="65" rx="11" ry="8.5" transform="rotate(-20 69 65)" fill="url(#lb-g-lilac)" />
        <ellipse cx="23" cy="72" rx="3.5" ry="2" fill="var(--lb-white)" opacity=".6" />
      </Die>);
    case "luna":
      return (<Die>
        <path d="M60 10 A40 40 0 1 0 90 72 A32 32 0 1 1 60 10Z" fill="url(#lb-g-gold)" />
        <path d={sparklePath(74, 36, 10)} fill="var(--lb-pink-1)" />
        <circle cx="34" cy="58" r="2.4" fill="var(--lb-face)" />
        <path d="M38 68 Q43 71 48 67" fill="none" stroke="var(--lb-face)" strokeWidth="2" strokeLinecap="round" />
      </Die>);
    case "washi-rosa":
      return (<g transform="rotate(-8 50 50)">
        <path d="M4 36 L96 36 L92 41 L96 46 L92 50 L96 55 L92 59 L96 64 L4 64 L8 59 L4 55 L8 50 L4 46 L8 41Z" fill="var(--lb-pink-1)" opacity=".88" />
        <path d="M4 36 L96 36 L92 41 L96 46 L92 50 L96 55 L92 59 L96 64 L4 64 L8 59 L4 55 L8 50 L4 46 L8 41Z" fill="url(#lb-p-dots)" />
      </g>);
    case "washi-menta":
      return (<g transform="rotate(6 50 50)">
        <path d="M4 36 L96 36 L92 41 L96 46 L92 50 L96 55 L92 59 L96 64 L4 64 L8 59 L4 55 L8 50 L4 46 L8 41Z" fill="var(--lb-mint-1)" opacity=".9" />
        <path d="M4 36 L96 36 L92 41 L96 46 L92 50 L96 55 L92 59 L96 64 L4 64 L8 59 L4 55 L8 50 L4 46 L8 41Z" fill="url(#lb-p-stripes)" opacity=".7" />
      </g>);
    default:
      return <Die>{zooShapes(id)}</Die>;
  }
}

export function StickerArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 100 100" className="lb-sticker-art" data-zoo={id} aria-hidden focusable="false">
      {stickerShapes(id)}
    </svg>
  );
}

/* ---------- Photocards ---------- */
type CardLook = { long?: boolean; freckles?: boolean; acc: "none" | "heart" | "star" | "hat" | "crown"; motif: "stars" | "hearts" | "notes" | "snow" };
const LOOK: Record<string, CardLook> = {
  chan: { acc: "crown", motif: "stars" },
  leeknow: { acc: "heart", motif: "hearts" },
  changbin: { acc: "none", motif: "notes" },
  hyunjin: { long: true, acc: "none", motif: "stars" },
  han: { acc: "star", motif: "stars" },
  felix: { freckles: true, acc: "none", motif: "stars" },
  seungmin: { acc: "none", motif: "notes" },
  in: { acc: "hat", motif: "snow" },
};
const MOTIF_SPOTS: [number, number, number][] = [[8, 22, 1], [58, 26, 0.8], [9, 46, 0.6], [57, 50, 1], [6, 72, 0.8], [60, 78, 0.6]];

function Motif({ kind, x, y, s }: { kind: CardLook["motif"]; x: number; y: number; s: number }) {
  if (kind === "hearts") return <path d={HEART} transform={`translate(${x - 4 * s} ${y - 4 * s}) scale(${0.08 * s})`} fill="var(--lb-white)" opacity=".55" />;
  if (kind === "snow") return <circle cx={x} cy={y} r={1.6 * s} fill="var(--lb-white)" opacity=".7" />;
  if (kind === "notes") return (<g opacity=".55" fill="var(--lb-white)"><ellipse cx={x} cy={y + 3 * s} rx={1.6 * s} ry={1.2 * s} /><rect x={x + 1.1 * s} y={y - 3 * s} width={0.6 * s} height={6 * s} /></g>);
  return <path d={sparklePath(x, y, 3.4 * s)} fill="var(--lb-white)" opacity=".7" />;
}

function CardFront({ id }: { id: string }) {
  const card = CARDS.find((c) => c.id === id);
  const look = LOOK[id];
  if (!card || !look) return null;
  return (
    <svg viewBox="0 0 66 100" aria-hidden focusable="false" preserveAspectRatio="xMidYMid slice">
      <circle cx="33" cy="58" r="27" fill="var(--lb-white)" opacity=".2" />
      <circle cx="33" cy="58" r="19" fill="var(--lb-white)" opacity=".16" />
      {MOTIF_SPOTS.map(([x, y, s], i) => <Motif key={i} kind={look.motif} x={x} y={y} s={s} />)}
      {/* body */}
      <path d="M9 100 Q10 77 33 74 Q56 77 57 100Z" fill="var(--pc-outfit)" />
      <path d="M26.5 75.5 L33 84 L39.5 75.5" fill="none" stroke="var(--lb-white)" strokeWidth="1.1" opacity=".75" />
      <rect x="30" y="66" width="6" height="10" rx="2" fill="var(--lb-skin)" />
      {/* hair back */}
      <ellipse cx="33" cy="48" rx="18.5" ry="18" fill="var(--pc-hair)" />
      {look.long && <path d="M14.8 48 L14 78 Q19 82 23 76 L23 52Z M51.2 48 L52 78 Q47 82 43 76 L43 52Z" fill="var(--pc-hair)" />}
      <circle cx="19.2" cy="55.5" r="3" fill="var(--lb-skin)" /><circle cx="46.8" cy="55.5" r="3" fill="var(--lb-skin)" />
      <ellipse cx="33" cy="54" rx="14" ry="14.5" fill="var(--lb-skin)" />
      {/* bangs */}
      <path d="M18.4 53 Q16.6 33.5 33 32.5 Q49.4 33.5 47.6 53 Q45 44 40.5 42.5 Q38.5 48 33 45.5 Q27.5 48 25.5 42.5 Q21 44 18.4 53Z" fill="var(--pc-hair)" />
      <path d="M24 38.5 Q29.5 35.2 36 36" fill="none" stroke="var(--lb-white)" strokeWidth="1.2" strokeLinecap="round" opacity=".45" />
      {/* face */}
      <ellipse cx="27.6" cy="55.5" rx="2.4" ry="3" fill="var(--lb-face)" /><ellipse cx="38.4" cy="55.5" rx="2.4" ry="3" fill="var(--lb-face)" />
      <circle cx="28.4" cy="54.4" r=".95" fill="var(--lb-white)" /><circle cx="39.2" cy="54.4" r=".95" fill="var(--lb-white)" />
      <ellipse cx="23.8" cy="60.5" rx="2.7" ry="1.5" fill="var(--lb-blush)" /><ellipse cx="42.2" cy="60.5" rx="2.7" ry="1.5" fill="var(--lb-blush)" />
      {look.freckles && <g fill="var(--pc-freckle)">{[[22.8, 59], [24.6, 58.4], [41.4, 59], [43.2, 58.4], [23.7, 60.6], [42.3, 60.6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".42" />)}</g>}
      <path d="M31 61.5 Q33 63.6 35 61.5" fill="none" stroke="var(--lb-face)" strokeWidth=".9" strokeLinecap="round" />
      {/* accessory */}
      {look.acc === "heart" && <path d={HEART} transform="translate(39 33) scale(.1)" fill="url(#lb-g-heart)" />}
      {look.acc === "star" && <path d={starPath(43, 38, 4.6, 2)} fill="url(#lb-g-gold)" />}
      {look.acc === "crown" && <path d="M24 33 L26 25 L30 30 L33 23 L36 30 L40 25 L42 33Z" fill="url(#lb-g-gold)" />}
      {look.acc === "hat" && (<>
        <path d="M16.5 43 Q19 26 35 23 Q48 21 55 15 Q59 28 50 43Z" fill="var(--lb-heart-2)" />
        <ellipse cx="33" cy="42.5" rx="18" ry="4.2" fill="var(--lb-white)" /><circle cx="55" cy="15.5" r="3.4" fill="var(--lb-white)" />
      </>)}
      {/* companion */}
      <svg x="44" y="70" width="19" height="19" viewBox="0 0 100 100" data-zoo={card.zoo}><Die>{zooShapes(card.zoo)}</Die></svg>
      {/* text */}
      <text x="33" y="11.5" textAnchor="middle" className="lb-pc-era" fontSize={card.era.length > 9 ? 5.2 : 6.6}>{card.era}</text>
      <text x="30" y="95.5" textAnchor="middle" className="lb-pc-sign">{card.member}</text>
    </svg>
  );
}

/** A small gold star scattered on the "estrellas" sleeve edge. */
const SLEEVE_STARS: [number, number, number][] = [[6, 8, 9], [88, 5, 7], [94, 40, 6], [4, 52, 7], [90, 88, 9], [12, 93, 6], [50, 2, 5], [48, 97, 6]];
const GLITTER: [number, number, number][] = [[12, 14, 0], [80, 10, 0.6], [30, 40, 1.2], [70, 34, 0.3], [18, 70, 0.9], [84, 62, 1.5], [46, 84, 0.4], [60, 58, 1.8], [24, 92, 1.1], [88, 90, 0.2]];

export function SleeveOverlay({ sleeve }: { sleeve: SleeveId }) {
  if (sleeve === "ninguna") return null;
  return (
    <span key={sleeve} className="lb-sleeve" data-sleeve={sleeve} aria-hidden>
      <span className="lb-sleeve-lip" />
      {sleeve === "estrellas" && SLEEVE_STARS.map(([x, y, s], i) => (
        <svg key={i} className="lb-sleeve-star" viewBox="0 0 20 20" style={{ left: `${x}%`, top: `${y}%`, width: `${s * 1.6}cqw`, animationDelay: `${i * 0.3}s` }}>
          <path d={starPath(10, 10.5, 9.5, 4.2)} fill="url(#lb-g-gold)" />
        </svg>
      ))}
      {sleeve === "brillos" && GLITTER.map(([x, y, d], i) => (
        <span key={i} className="lb-glitter" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}

export function PhotocardView({ id, sleeve, flipped = false, shineKey = 0 }: { id: string; sleeve: SleeveId; flipped?: boolean; shineKey?: number }) {
  const card = CARDS.find((c) => c.id === id);
  if (!card) return null;
  return (
    <span className="lb-pc" data-flipped={flipped}>
      <span className="lb-pc-inner">
        <span className="lb-pc-front">
          <span className="lb-pc-face" data-card={card.id}><CardFront id={card.id} /></span>
        </span>
        <span className="lb-pc-back">
          <svg viewBox="0 0 100 100" className="lb-pc-back-heart" aria-hidden><path d={HEART} fill="url(#lb-g-heart)" /></svg>
          <span className="lb-pc-back-text">{card.back}</span>
          <span className="lb-pc-back-sign">{card.member}</span>
          <span className="lb-pc-back-stamp">STAY ♡ SKZ</span>
        </span>
      </span>
      <SleeveOverlay sleeve={sleeve} />
      {shineKey ? <span key={shineKey} className="lb-pc-shine" aria-hidden /> : null}
    </span>
  );
}

export function SleeveSample({ sleeve }: { sleeve: SleeveId }) {
  return (
    <span className="lb-pc lb-pc-sample">
      <span className="lb-pc-inner">
        <span className="lb-pc-front"><span className="lb-pc-face lb-pc-blank">
          <svg viewBox="0 0 100 100" aria-hidden><path d={HEART} transform="translate(25 30) scale(.5)" fill="var(--lb-white)" opacity=".75" /></svg>
        </span></span>
      </span>
      <SleeveOverlay sleeve={sleeve} />
    </span>
  );
}

/** Any decoration on the sheet, drawn the same way in the tray, while dragging and during page turns. */
export function ItemArt({ item, shineKey = 0 }: { item: Item; shineKey?: number }) {
  if (item.kind === "text") return <span className="lb-text" data-ink={item.ink} data-font={item.font}>{item.value}</span>;
  if (item.kind === "emoji") return <span className="lb-emoji">{item.value}</span>;
  if (item.kind === "sticker") return <StickerArt id={item.value} />;
  return <PhotocardView id={item.value} sleeve={item.sleeve} flipped={item.flipped} shineKey={shineKey} />;
}

const COVER_DECOR: { id: string; x: string; y: string; w: string; r: string }[] = [
  { id: "washi-rosa", x: "4%", y: "6%", w: "36%", r: "-10deg" },
  { id: "estrella", x: "62%", y: "7%", w: "18%", r: "12deg" },
  { id: "destellos", x: "14%", y: "18%", w: "13%", r: "0deg" },
  { id: "wolfchan", x: "8%", y: "68%", w: "24%", r: "-8deg" },
  { id: "hanquokka", x: "56%", y: "71%", w: "21%", r: "9deg" },
  { id: "corazon", x: "36%", y: "78%", w: "13%", r: "-14deg" },
  { id: "lazo", x: "58%", y: "52%", w: "16%", r: "18deg" },
  { id: "flor", x: "6%", y: "52%", w: "13%", r: "0deg" },
];

export function CoverArt() {
  return (
    <span className="lb-cover-art">
      <span className="lb-cover-quilt" />
      <span className="lb-cover-stitch" />
      <span className="lb-cover-strap"><span className="lb-cover-snap" /></span>
      {COVER_DECOR.map((d) => (
        <span key={d.id} className="lb-cover-deco" style={{ "--x": d.x, "--y": d.y, "--w": d.w, "--r": d.r } as CSSProperties}>
          <StickerArt id={d.id} />
        </span>
      ))}
      <span className="lb-cover-label">
        <span className="lb-cover-kicker">Día 14 · Stray Kids</span>
        <span className="lb-cover-title">Mi librito STAY</span>
        <span className="lb-cover-sub">photocards · notas · stickers</span>
      </span>
      <span className="lb-cover-tap">Toca para abrir</span>
    </span>
  );
}
