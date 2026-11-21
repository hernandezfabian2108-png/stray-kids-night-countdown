import type { CSSProperties } from "react";
import type { Book, Emblem as EmblemName, Prop } from "./day15-biblioteca";

/* Day 15 vector art: the castle library, its shelves and props, and every book's cover, emblem and seal. */

/** Shared gradients for every library SVG; mounted once per scene. */
export function LibraryDefs() {
  return (
    <svg className="bb-defs" aria-hidden width="0" height="0" focusable="false">
      <defs>
        <linearGradient id="bb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bb-gold-1)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--bb-gold-2)" }} />
          <stop offset="0.7" style={{ stopColor: "var(--bb-gold-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-gold-2)" }} />
        </linearGradient>
        <linearGradient id="bb-gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bb-gold-1)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--bb-gold-2)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-gold-3)" }} />
        </linearGradient>
        <radialGradient id="bb-flame" cx="0.5" cy="0.65" r="0.6">
          <stop offset="0" style={{ stopColor: "var(--bb-flame-core)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--bb-flame-mid)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-flame-edge)" }} />
        </radialGradient>
        <radialGradient id="bb-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--bb-halo)", stopOpacity: 0.85 }} />
          <stop offset="1" style={{ stopColor: "var(--bb-halo)", stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="bb-rose-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--bb-rose-glow)", stopOpacity: 0.9 }} />
          <stop offset="1" style={{ stopColor: "var(--bb-rose-glow)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="bb-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--bb-glass)", stopOpacity: 0.55 }} />
          <stop offset="0.3" style={{ stopColor: "var(--bb-glass)", stopOpacity: 0.12 }} />
          <stop offset="0.75" style={{ stopColor: "var(--bb-glass)", stopOpacity: 0.08 }} />
          <stop offset="1" style={{ stopColor: "var(--bb-glass)", stopOpacity: 0.4 }} />
        </linearGradient>
        <linearGradient id="bb-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bb-wood-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-wood-1)" }} />
        </linearGradient>
        <linearGradient id="bb-wood-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--bb-wood-1)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--bb-wood-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-wood-1)" }} />
        </linearGradient>
        <linearGradient id="bb-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bb-sky-1)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--bb-sky-2)" }} />
          <stop offset="1" style={{ stopColor: "var(--bb-sky-3)" }} />
        </linearGradient>
        <linearGradient id="bb-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bb-beam)", stopOpacity: 0.55 }} />
          <stop offset="0.6" style={{ stopColor: "var(--bb-beam)", stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: "var(--bb-beam)", stopOpacity: 0 }} />
        </linearGradient>
        <radialGradient id="bb-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" style={{ stopColor: "var(--bb-night)", stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: "var(--bb-night)", stopOpacity: 0.75 }} />
        </radialGradient>
      </defs>
    </svg>
  );
}

/* ---------------- emblems ---------------- */

const star = (r: number, inner: number, n = 5, rot = -90) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? inner : r;
    return `${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ");

const sparkle = (r: number) => `M0 ${-r} C${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r} 0 C${r * 0.12} ${r * 0.12} ${r * 0.12} ${r * 0.12} 0 ${r} C${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r} 0 C${-r * 0.12} ${-r * 0.12} ${-r * 0.12} ${-r * 0.12} 0 ${-r}Z`;

function EmblemShape({ name }: { name: EmblemName }) {
  switch (name) {
    case "marco":
      return (
        <g>
          <rect x="-28" y="-36" width="56" height="72" rx="5" fill="none" stroke="url(#bb-gold)" strokeWidth="7" />
          <rect x="-18" y="-26" width="36" height="52" rx="2" fill="none" stroke="url(#bb-gold)" strokeWidth="2" />
          {[[-28, -36], [28, -36], [-28, 36], [28, 36]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" fill="url(#bb-gold)" />)}
          <path d="M0 14 C-14 4 -10 -10 0 -3 C10 -10 14 4 0 14Z" fill="url(#bb-gold)" />
        </g>
      );
    case "corazon":
      return (
        <g>
          <path d="M0 32 C-46 6 -34 -34 0 -12 C34 -34 46 6 0 32Z" fill="url(#bb-gold)" />
          <path d="M-20 -14 C-26 -8 -26 2 -18 10" fill="none" stroke="var(--bb-emboss-light)" strokeWidth="3" strokeLinecap="round" />
          <path d="M-46 -30 l4 -9 4 9 -4 9z M42 -34 l3 -7 3 7 -3 7z" fill="url(#bb-gold)" />
        </g>
      );
    case "sol":
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d={i % 2 ? "M-3 -26 L0 -36 L3 -26Z" : "M-5 -25 L0 -44 L5 -25Z"} transform={`rotate(${i * 22.5})`} fill="url(#bb-gold)" />
          ))}
          <circle r="21" fill="url(#bb-gold)" />
          <circle r="15" fill="none" stroke="var(--bb-emboss)" strokeWidth="1.5" opacity="0.5" />
          <path d="M-8 -3 q2 -3 4 0 M4 -3 q2 -3 4 0 M-7 6 q7 6 14 0" fill="none" stroke="var(--bb-emboss)" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "pluma":
      return (
        <g>
          <path d="M26 -40 C-6 -32 -24 -4 -20 28 C4 18 24 -6 26 -40Z" fill="url(#bb-gold)" />
          <path d="M26 -40 C10 -14 -6 8 -26 40" fill="none" stroke="var(--bb-emboss)" strokeWidth="2.4" strokeLinecap="round" />
          {[-24, -12, 0, 12].map((y) => <path key={y} d={`M${10 - y * 0.5} ${y} l-10 -8`} stroke="var(--bb-emboss)" strokeWidth="1.3" opacity="0.6" />)}
          <circle cx="-30" cy="40" r="4" fill="url(#bb-gold)" />
        </g>
      );
    case "estrella":
      return (
        <g>
          <polygon points={star(38, 16)} fill="url(#bb-gold)" />
          <polygon points={star(22, 9)} fill="none" stroke="var(--bb-emboss)" strokeWidth="1.5" opacity="0.5" />
          <path d={sparkle(8)} transform="translate(34 -32)" fill="url(#bb-gold)" />
          <path d={sparkle(6)} transform="translate(-36 28)" fill="url(#bb-gold)" />
        </g>
      );
    case "corona":
      return (
        <g>
          <path d="M-34 16 L-38 -18 L-18 0 L0 -30 L18 0 L38 -18 L34 16Z" fill="url(#bb-gold)" />
          <rect x="-36" y="16" width="72" height="12" rx="3" fill="url(#bb-gold)" />
          {[-38, 0, 38].map((x, i) => <circle key={x} cx={x} cy={[-18, -30, -18][i]} r="5" fill="url(#bb-gold)" />)}
          {[-20, 0, 20].map((x) => <circle key={x} cx={x} cy="22" r="3.4" fill="var(--bb-jewel)" />)}
        </g>
      );
    case "planeta":
      return (
        <g>
          <circle r="22" fill="url(#bb-gold)" />
          <path d="M-20 -6 q20 6 40 0 M-18 8 q18 5 36 0" fill="none" stroke="var(--bb-emboss)" strokeWidth="1.6" opacity="0.5" />
          <ellipse rx="44" ry="11" fill="none" stroke="url(#bb-gold)" strokeWidth="5" transform="rotate(-18)" />
          <path d={sparkle(7)} transform="translate(-34 -30)" fill="url(#bb-gold)" />
          <circle cx="34" cy="30" r="3" fill="url(#bb-gold)" />
        </g>
      );
    case "rosa":
      return (
        <g>
          <path d="M0 0 C-2 14 2 26 0 42" fill="none" stroke="url(#bb-gold)" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 22 C10 12 22 14 24 20 C16 28 6 26 0 22Z M0 30 C-10 22 -22 24 -22 30 C-14 36 -6 34 0 30Z" fill="url(#bb-gold)" />
          <path d="M-22 -12 C-26 -32 -6 -40 2 -32 C14 -42 30 -26 22 -10 C16 4 -14 6 -22 -12Z" fill="url(#bb-gold)" />
          <path d="M-6 -20 C0 -28 10 -22 6 -14 C2 -8 -8 -12 -4 -18 M-14 -10 C-10 -2 8 0 14 -10" fill="none" stroke="var(--bb-emboss)" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "espada":
      return (
        <g>
          <path d="M0 -44 L6 -32 L6 16 L-6 16 L-6 -32Z" fill="url(#bb-gold-v)" />
          <path d="M0 -38 L0 14" stroke="var(--bb-emboss-light)" strokeWidth="1.5" />
          <path d="M-24 16 Q0 26 24 16 L24 22 Q0 32 -24 22Z" fill="url(#bb-gold)" />
          <rect x="-4" y="24" width="8" height="14" rx="2" fill="url(#bb-gold)" />
          <circle cy="42" r="6" fill="url(#bb-gold)" />
          <path d={sparkle(8)} transform="translate(24 -30)" fill="url(#bb-gold)" />
        </g>
      );
    case "pincel":
      return (
        <g transform="rotate(35)">
          <rect x="-4" y="-6" width="8" height="46" rx="4" fill="url(#bb-gold-v)" />
          <rect x="-6" y="-16" width="12" height="12" rx="1.5" fill="url(#bb-gold)" />
          <path d="M-6 -16 C-8 -30 -2 -40 0 -46 C2 -40 8 -30 6 -16Z" fill="url(#bb-gold)" />
          <path d="M-2 -20 C-3 -30 0 -38 0 -42" stroke="var(--bb-emboss)" strokeWidth="1.2" fill="none" opacity="0.6" />
          <path d="M-26 -30 c-6 8 -6 14 0 14 c6 0 6 -6 0 -14Z" fill="url(#bb-gold)" transform="rotate(-35 -26 -22)" />
        </g>
      );
    case "llave":
      return (
        <g>
          <circle cy="-22" r="18" fill="none" stroke="url(#bb-gold)" strokeWidth="7" />
          <path d="M0 -32 C-8 -40 -16 -28 0 -16 C16 -28 8 -40 0 -32Z" fill="url(#bb-gold)" />
          <rect x="-4" y="-4" width="8" height="46" rx="2" fill="url(#bb-gold-v)" />
          <rect x="4" y="24" width="12" height="6" fill="url(#bb-gold)" />
          <rect x="4" y="34" width="9" height="6" fill="url(#bb-gold)" />
        </g>
      );
    case "nota":
      return (
        <g>
          <ellipse cx="-18" cy="26" rx="12" ry="9" transform="rotate(-20 -18 26)" fill="url(#bb-gold)" />
          <ellipse cx="22" cy="18" rx="12" ry="9" transform="rotate(-20 22 18)" fill="url(#bb-gold)" />
          <rect x="-9" y="-32" width="5" height="58" fill="url(#bb-gold-v)" />
          <rect x="31" y="-40" width="5" height="58" fill="url(#bb-gold-v)" />
          <path d="M-9 -32 L36 -40 L36 -28 L-9 -20Z" fill="url(#bb-gold)" />
          <path d={sparkle(7)} transform="translate(-34 -26)" fill="url(#bb-gold)" />
        </g>
      );
    case "destello":
      return (
        <g>
          <path d={sparkle(40)} fill="url(#bb-gold)" />
          <path d={sparkle(14)} fill="var(--bb-emboss-light)" opacity="0.5" />
          <path d={sparkle(12)} transform="translate(32 -30)" fill="url(#bb-gold)" />
          <path d={sparkle(9)} transform="translate(-30 32)" fill="url(#bb-gold)" />
        </g>
      );
    case "paleta":
      return (
        <g>
          <path d="M-4 -38 C-36 -36 -46 -2 -34 20 C-24 38 4 42 22 32 C34 24 26 12 14 14 C2 16 0 4 10 0 C30 -6 40 -16 34 -26 C26 -38 10 -38 -4 -38Z" fill="url(#bb-gold)" />
          <circle cx="-22" cy="-18" r="6" fill="var(--bb-paint-1)" />
          <circle cx="-4" cy="-26" r="6" fill="var(--bb-paint-2)" />
          <circle cx="16" cy="-22" r="6" fill="var(--bb-paint-3)" />
          <circle cx="-26" cy="6" r="6" fill="var(--bb-paint-4)" />
          <circle cx="-12" cy="24" r="6" fill="var(--bb-paint-5)" />
        </g>
      );
    case "ojo":
      return (
        <g>
          <path d="M-42 0 C-24 -28 24 -28 42 0 C24 28 -24 28 -42 0Z" fill="url(#bb-gold)" />
          <circle r="15" fill="var(--bb-emboss)" />
          <circle r="7" fill="url(#bb-gold)" />
          <circle cx="5" cy="-5" r="3" fill="var(--bb-emboss-light)" />
          {[-24, -12, 0, 12, 24].map((x) => <path key={x} d={`M${x} ${-20 + Math.abs(x) * 0.2} l${x * 0.15} -10`} stroke="url(#bb-gold)" strokeWidth="3" strokeLinecap="round" />)}
        </g>
      );
    case "luna":
      return (
        <g>
          <path d="M14 -34 A36 36 0 1 0 14 34 A44 44 0 0 1 14 -34Z" fill="url(#bb-gold)" />
          <path d={sparkle(10)} transform="translate(26 -18)" fill="url(#bb-gold)" />
          <path d={sparkle(6)} transform="translate(36 14)" fill="url(#bb-gold)" />
          <circle cx="-14" cy="-4" r="3" fill="var(--bb-emboss)" opacity="0.4" />
          <circle cx="-8" cy="14" r="4" fill="var(--bb-emboss)" opacity="0.35" />
        </g>
      );
  }
}

export function Emblem({ name, className }: { name: EmblemName; className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <EmblemShape name={name} />
    </svg>
  );
}

/* ---------------- covers ---------------- */

const coverStyle = (book: Book) =>
  ({ "--c": `var(--bb-cover-${book.cover})`, "--rib": `var(--bb-cover-${book.ribbon})` }) as CSSProperties;

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <path d="M4 4 H40 C30 8 22 14 18 22 C14 18 8 16 4 18Z" fill="url(#bb-gold)" />
      <path d="M4 4 V40 C8 30 14 22 22 18" fill="none" stroke="url(#bb-gold)" strokeWidth="2.2" />
      <path d="M14 14 C26 12 30 22 22 26 C16 29 12 22 18 20" fill="none" stroke="url(#bb-gold)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="44" cy="5" r="2.5" fill="url(#bb-gold)" />
      <circle cx="5" cy="44" r="2.5" fill="url(#bb-gold)" />
    </svg>
  );
}

/** Front of a book: tooled leather, gilt frame, emblem, numeral and engraved title. */
export function CoverFace({ book }: { book: Book }) {
  return (
    <div className="bb-cover-face" data-tooling={book.tooling} data-light={book.cover === "marfil" || book.cover === "dorado"} style={coverStyle(book)}>
      <div className="bb-cover-frame">
        {["tl", "tr", "bl", "br"].map((c) => <CornerOrnament key={c} className={`bb-corner bb-corner-${c}`} />)}
        <span className="bb-cover-num">{book.poem.numeral}</span>
        <Emblem name={book.emblem} className="bb-cover-emblem" />
        <span className="bb-cover-title">{book.poem.title}</span>
        <span className="bb-cover-sign">arte al arte</span>
      </div>
      <span className="bb-cover-sheen" aria-hidden />
    </div>
  );
}

/** Inside of the front board: marbled endpaper and an ex libris label. */
export function Endpaper({ book }: { book: Book }) {
  return (
    <div className="bb-endpaper" style={coverStyle(book)}>
      <div className="bb-exlibris">
        <Emblem name={book.emblem} className="bb-exlibris-emblem" />
        <span className="bb-exlibris-kicker">Ex libris</span>
        <span className="bb-exlibris-text">Para mi musa,<br />el arte que merece arte</span>
        <span className="bb-exlibris-num">Poema {book.poem.numeral}</span>
      </div>
    </div>
  );
}

/* ---------------- page decorations ---------------- */

function Scroll({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <path d="M6 6 H52 M6 6 V52" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M11 11 H34 M11 11 V34" stroke="currentColor" strokeWidth="0.8" fill="none" />
      <path d="M6 6 C24 8 30 20 22 26 C16 30 10 24 15 19 C18 16 22 18 21 21" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M22 26 C30 30 38 26 42 18 M26 22 C32 16 30 8 24 6" stroke="currentColor" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M40 9 c3 -3 7 -1 6 2 c-1 3 -5 2 -4 0 M9 40 c-3 3 -1 7 2 6 c3 -1 2 -5 0 -4" stroke="currentColor" strokeWidth="0.9" fill="none" />
      <circle cx="56" cy="6" r="1.6" fill="currentColor" />
      <circle cx="6" cy="56" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Delicate filigree drawn around every parchment page. */
export function Filigree() {
  return (
    <span className="bb-filigree" aria-hidden>
      {["tl", "tr", "bl", "br"].map((c) => <Scroll key={c} className={`bb-scroll bb-scroll-${c}`} />)}
    </span>
  );
}

export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 20" className={className} aria-hidden>
      <path d="M10 10 H80 M120 10 H190" stroke="currentColor" strokeWidth="0.9" />
      <path d="M80 10 C88 2 94 2 100 10 C106 18 112 18 120 10 C112 2 106 2 100 10 C94 18 88 18 80 10Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M100 4 l2 6 -2 6 -2 -6z" fill="currentColor" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
      <circle cx="190" cy="10" r="1.6" fill="currentColor" />
    </svg>
  );
}

const sealEdge = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 46 + (i % 2 ? 2.5 : -1.5) + Math.sin(i * 1.7) * 1.4;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")}Z`;
})();

/** The golden wax seal pressed onto a poem's last page once she has read it. */
export function WaxSeal({ book, className }: { book: Book; className?: string }) {
  return (
    <svg viewBox="-52 -52 104 104" className={className} aria-hidden>
      <path d={sealEdge} fill="url(#bb-gold)" />
      <circle r="36" fill="none" stroke="var(--bb-emboss)" strokeWidth="1.6" opacity="0.55" />
      <circle r="31" fill="none" stroke="var(--bb-emboss-light)" strokeWidth="1" opacity="0.6" strokeDasharray="2 3" />
      <g transform="translate(0 -6) scale(0.36)"><EmblemShape name={book.emblem} /></g>
      <text y="24" textAnchor="middle" className="bb-seal-text">LEÍDO</text>
    </svg>
  );
}

/* ---------------- shelf props ---------------- */

export function ShelfProp({ kind }: { kind: Exclude<Prop, "relleno"> }) {
  switch (kind) {
    case "rosa":
      return (
        <svg viewBox="0 0 80 120" className="bb-prop-svg" aria-label="Rosa encantada bajo una campana de cristal">
          <ellipse cx="40" cy="62" rx="34" ry="40" fill="url(#bb-rose-glow)" className="bb-rose-aura" />
          <path d="M12 104 H68 L64 114 H16Z" fill="url(#bb-wood-h)" />
          <rect x="8" y="98" width="64" height="7" rx="3" fill="url(#bb-gold)" />
          <path d="M40 96 C38 80 42 70 40 56" stroke="var(--bb-leaf)" strokeWidth="2.4" fill="none" />
          <path d="M40 80 C48 74 54 76 56 80 C50 84 44 84 40 80Z M40 72 C32 66 26 68 24 72 C30 76 36 76 40 72Z" fill="var(--bb-leaf)" />
          <g className="bb-rose-bloom">
            <path d="M28 48 C24 34 36 26 42 32 C50 26 60 38 52 48 C46 56 32 56 28 48Z" fill="var(--bb-rose-2)" />
            <path d="M34 44 C32 36 40 32 44 36 C48 34 52 40 48 45 C44 50 36 50 34 44Z" fill="var(--bb-rose-1)" />
            <path d="M38 40 C40 36 46 38 44 42" stroke="var(--bb-rose-3)" strokeWidth="1.4" fill="none" />
          </g>
          <path className="bb-rose-petal" d="M0 0 C4 -4 9 -1 6 4 C3 7 -2 4 0 0Z" fill="var(--bb-rose-2)" transform="translate(44 60)" />
          <path d="M14 98 V44 C14 14 66 14 66 44 V98" fill="url(#bb-glass)" stroke="var(--bb-glass)" strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M22 90 V46 C22 30 30 24 36 22" stroke="var(--bb-glass)" strokeOpacity="0.7" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="14" r="3.5" fill="url(#bb-gold)" />
          {[[24, 30], [58, 52], [30, 70]].map(([x, y], i) => <path key={i} className="bb-twinkle" style={{ animationDelay: `${i * 0.7}s` }} d={sparkle(3)} transform={`translate(${x} ${y})`} fill="var(--bb-gold-1)" />)}
        </svg>
      );
    case "vela":
      return (
        <svg viewBox="0 0 60 120" className="bb-prop-svg" aria-label="Candelabro con vela encendida">
          <circle cx="30" cy="30" r="26" fill="url(#bb-halo)" className="bb-halo" />
          <path d="M14 114 H46 L40 106 H20Z M26 106 C24 96 36 96 34 106 M22 88 H38 L35 94 H25Z" fill="url(#bb-gold)" />
          <rect x="27" y="92" width="6" height="12" fill="url(#bb-gold-v)" />
          <rect x="23" y="46" width="14" height="42" rx="2" fill="var(--bb-wax)" />
          <path d="M23 50 C26 54 28 50 30 56 C31 60 33 52 37 52" fill="none" stroke="var(--bb-wax-shade)" strokeWidth="2" />
          <path d="M30 46 V40" stroke="var(--bb-wick)" strokeWidth="1.4" />
          <path className="bb-flame" d="M30 20 C36 30 37 36 30 42 C23 36 24 30 30 20Z" fill="url(#bb-flame)" />
        </svg>
      );
    case "tetera":
      return (
        <svg viewBox="0 0 110 100" className="bb-prop-svg" aria-label="Tetera y tacita de porcelana">
          <g className="bb-steam" fill="none" stroke="var(--bb-steam)" strokeWidth="2" strokeLinecap="round">
            <path d="M40 30 c-5 -8 5 -12 0 -20" /><path d="M50 28 c-5 -8 5 -12 0 -20" />
          </g>
          <path d="M18 88 C8 80 10 52 24 46 H62 C78 52 80 80 70 88Z" fill="var(--bb-porcelain)" />
          <path d="M70 58 C86 52 96 40 98 34 L92 34 C88 42 80 50 72 52Z" fill="var(--bb-porcelain)" />
          <path d="M20 62 C10 58 6 72 16 78" fill="none" stroke="var(--bb-porcelain)" strokeWidth="5" />
          <path d="M28 46 C30 36 58 36 60 46Z" fill="var(--bb-porcelain-shade)" />
          <circle cx="44" cy="36" r="4" fill="url(#bb-gold)" />
          <path d="M16 70 H74" stroke="url(#bb-gold)" strokeWidth="3" />
          <path d="M30 64 c3 -4 6 0 9 -2 M48 64 c3 -4 6 0 9 -2" stroke="var(--bb-paint-1)" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="44" cy="90" rx="30" ry="4" fill="var(--bb-porcelain-shade)" />
          <path d="M84 76 h20 c0 8 -4 14 -10 14 c-6 0 -10 -6 -10 -14Z" fill="var(--bb-porcelain)" />
          <path d="M104 80 c6 0 6 6 0 6" fill="none" stroke="var(--bb-porcelain)" strokeWidth="2.4" />
          <path d="M84 78 h20" stroke="url(#bb-gold)" strokeWidth="2" />
          <ellipse cx="94" cy="92" rx="13" ry="2.5" fill="var(--bb-porcelain-shade)" />
        </svg>
      );
    case "reloj":
      return (
        <svg viewBox="0 0 70 110" className="bb-prop-svg" aria-label="Reloj de repisa">
          <path d="M10 104 H60 L56 96 H14Z" fill="url(#bb-gold)" />
          <path d="M14 96 V44 C14 18 56 18 56 44 V96Z" fill="url(#bb-wood-h)" stroke="url(#bb-gold)" strokeWidth="2.5" />
          <circle cx="35" cy="44" r="15" fill="var(--bb-porcelain)" stroke="url(#bb-gold)" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -12 V-10" transform={`translate(35 44) rotate(${i * 30})`} stroke="var(--bb-emboss)" strokeWidth="1.2" />)}
          <path d="M35 44 V34 M35 44 L42 47" stroke="var(--bb-emboss)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="22" y="64" width="26" height="28" rx="3" fill="var(--bb-wood-1)" />
          <g className="bb-pendulum"><path d="M35 64 V84" stroke="url(#bb-gold)" strokeWidth="1.5" /><circle cx="35" cy="86" r="4.5" fill="url(#bb-gold)" /></g>
          <circle cx="35" cy="16" r="4" fill="url(#bb-gold)" />
        </svg>
      );
    case "pila":
      return (
        <svg viewBox="0 0 100 80" className="bb-prop-svg" aria-label="Pila de libros antiguos">
          <rect x="6" y="58" width="88" height="16" rx="3" fill="var(--bb-cover-esmeralda)" />
          <rect x="12" y="42" width="78" height="16" rx="3" fill="var(--bb-cover-vino)" />
          <rect x="4" y="26" width="84" height="16" rx="3" fill="var(--bb-cover-medianoche)" />
          {[58, 42, 26].map((y, i) => (
            <g key={y}>
              <rect x={[86, 84, 82][i]} y={y + 2} width="6" height="12" fill="var(--bb-page-edge)" />
              <path d={`M${[18, 24, 16][i]} ${y + 3} V${y + 13} M${[24, 30, 22][i]} ${y + 3} V${y + 13}`} stroke="url(#bb-gold)" strokeWidth="1.6" />
            </g>
          ))}
          <circle cx="50" cy="18" r="14" fill="url(#bb-halo)" className="bb-halo" />
          <rect x="45" y="12" width="10" height="14" rx="1.5" fill="var(--bb-wax)" />
          <path className="bb-flame" d="M50 -2 C54 4 55 8 50 12 C45 8 46 4 50 -2Z" fill="url(#bb-flame)" />
        </svg>
      );
    case "globo":
      return (
        <svg viewBox="0 0 80 110" className="bb-prop-svg" aria-label="Globo terráqueo antiguo">
          <path d="M18 104 H62 L56 96 H24Z" fill="url(#bb-wood-h)" />
          <path d="M40 96 V84" stroke="url(#bb-gold)" strokeWidth="4" />
          <circle cx="40" cy="50" r="28" fill="var(--bb-globe-sea)" />
          <clipPath id="bb-globe-clip"><circle cx="40" cy="50" r="28" /></clipPath>
          <g clipPath="url(#bb-globe-clip)">
            <g className="bb-globe-land" fill="var(--bb-globe-land)">
              {[0, 80].map((o) => (
                <g key={o} transform={`translate(${o} 0)`}>
                  <path d="M14 36 c8 -6 16 -2 18 6 c2 8 -6 10 -4 18 c1 6 -8 8 -12 2 c-4 -6 -10 -18 -2 -26Z" />
                  <path d="M44 30 c10 -2 18 4 16 10 c-2 6 -10 4 -12 10 c-2 6 4 12 -2 16 c-6 2 -8 -10 -6 -18 c2 -8 -2 -14 4 -18Z" />
                  <path d="M66 62 c6 -2 10 2 8 6 c-2 4 -8 4 -8 -6Z" />
                </g>
              ))}
            </g>
            <path d="M12 50 H68 M40 22 V78" stroke="var(--bb-gold-2)" strokeWidth="0.7" opacity="0.6" />
          </g>
          <path d="M40 18 A32 32 0 0 1 40 82" fill="none" stroke="url(#bb-gold)" strokeWidth="3.5" />
          <circle cx="36" cy="42" r="10" fill="var(--bb-glass)" opacity="0.18" />
        </svg>
      );
  }
}

/* ---------------- architecture ---------------- */

// Deterministic pseudo-random so the shelves look the same on every visit and on the server.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const FILL_TONES = ["vino", "medianoche", "esmeralda", "cuero", "terracota", "zafiro", "violeta", "rosa", "dorado", "marfil"];

function ShelfRow({ x0, x1, y, h, seed }: { x0: number; x1: number; y: number; h: number; seed: number }) {
  const r = seeded(seed);
  const books: { x: number; w: number; bh: number; tone: string; band: boolean; lean: number }[] = [];
  let x = x0 + 4;
  while (x < x1 - 14) {
    if (r() < 0.06) { x += 10 + r() * 16; continue; }
    const w = 10 + r() * 14;
    if (x + w > x1 - 2) break;
    books.push({ x, w, bh: h * (0.62 + r() * 0.32), tone: FILL_TONES[Math.floor(r() * FILL_TONES.length)] ?? "cuero", band: r() > 0.35, lean: r() < 0.05 ? (r() > 0.5 ? 6 : -6) : 0 });
    x += w + 0.8;
  }
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={h} fill="var(--bb-wood-0)" />
      {books.map((b, i) => (
        <g key={i} transform={b.lean ? `rotate(${b.lean} ${b.x + b.w / 2} ${y + h})` : undefined}>
          <rect x={b.x} y={y + h - b.bh} width={b.w} height={b.bh} rx="1.5" style={{ fill: `var(--bb-cover-${b.tone})` }} opacity="0.92" />
          <rect x={b.x} y={y + h - b.bh} width={b.w * 0.28} height={b.bh} fill="var(--bb-night)" opacity="0.22" />
          {b.band && <path d={`M${b.x + 1.5} ${y + h - b.bh + 7} h${b.w - 3} M${b.x + 1.5} ${y + h - 9} h${b.w - 3}`} stroke="var(--bb-gold-2)" strokeWidth="1.3" opacity="0.75" />}
        </g>
      ))}
      <rect x={x0 - 4} y={y + h} width={x1 - x0 + 8} height="9" fill="url(#bb-wood)" />
      <rect x={x0 - 4} y={y + h} width={x1 - x0 + 8} height="1.6" fill="var(--bb-wood-hi)" opacity="0.6" />
    </g>
  );
}

function Pilaster({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  return (
    <g>
      <rect x={x - 11} y={y0} width="22" height={y1 - y0} fill="url(#bb-wood-h)" />
      <rect x={x - 4} y={y0 + 16} width="8" height={y1 - y0 - 32} rx="4" fill="var(--bb-wood-0)" opacity="0.5" />
      <path d={`M${x - 16} ${y0} h32 l-4 10 h-24z`} fill="url(#bb-gold)" opacity="0.85" />
      <circle cx={x} cy={y0 + 24} r="3" fill="url(#bb-gold)" />
    </g>
  );
}

function SideWall({ mirror }: { mirror?: boolean }) {
  const upper = [150, 245];
  const lower = [492, 594, 696, 798];
  const bays = [[30, 190], [190, 350], [350, 500]];
  return (
    <g transform={mirror ? "translate(1600 0) scale(-1 1)" : undefined}>
      {/* upper gallery wall with a tall arched window */}
      <rect x="0" y="110" width="520" height="300" fill="var(--bb-wood-1)" />
      {upper.map((y, i) => <ShelfRow key={y} x0={20} x1={150} y={y} h={84} seed={(mirror ? 91 : 7) + i} />)}
      {upper.map((y, i) => <ShelfRow key={`b${y}`} x0={360} x1={510} y={y} h={84} seed={(mirror ? 131 : 37) + i} />)}
      <g className="bb-window">
        <path d="M180 400 V200 C180 120 330 120 330 200 V400Z" fill="var(--bb-wood-0)" />
        <path d="M192 396 V204 C192 136 318 136 318 204 V396Z" fill="url(#bb-window)" />
        <path d="M255 140 V396 M192 250 H318 M192 320 H318" stroke="var(--bb-wood-0)" strokeWidth="6" />
        <path d="M200 200 C214 160 240 150 255 150 C270 150 296 160 310 200" stroke="var(--bb-wood-0)" strokeWidth="4" fill="none" />
        <circle cx="255" cy="190" r="14" fill="none" stroke="var(--bb-wood-0)" strokeWidth="4" />
        <path d="M180 400 V200 C180 120 330 120 330 200 V400" fill="none" stroke="url(#bb-gold)" strokeWidth="3" opacity="0.7" />
      </g>
      {[20, 150, 360, 510].map((x) => <Pilaster key={x} x={x} y0={130} y1={410} />)}
      {/* gallery floor and railing */}
      <rect x="0" y="410" width="540" height="22" fill="url(#bb-wood)" />
      <rect x="0" y="380" width="540" height="7" rx="3" fill="url(#bb-gold)" opacity="0.9" />
      {Array.from({ length: 27 }, (_, i) => (
        <path key={i} d={`M${12 + i * 20} 387 c-5 6 -5 10 0 12 c5 2 5 6 0 11`} stroke="var(--bb-wood-3)" strokeWidth="5" fill="none" />
      ))}
      <rect x="0" y="432" width="540" height="10" fill="var(--bb-wood-0)" />
      {/* ladder rail */}
      <rect x="0" y="462" width="540" height="5" rx="2.5" fill="url(#bb-gold)" />
      {/* lower shelves */}
      <rect x="0" y="442" width="520" height="470" fill="var(--bb-wood-1)" />
      {bays.map(([a, b], bi) => lower.map((y, i) => <ShelfRow key={`${bi}-${y}`} x0={a! + 12} x1={b! - 12} y={y} h={92} seed={(mirror ? 300 : 200) + bi * 10 + i} />))}
      {[30, 190, 350, 500].map((x) => <Pilaster key={`p${x}`} x={x} y0={470} y1={905} />)}
    </g>
  );
}

const ROSE_PETALS = Array.from({ length: 12 }, (_, i) => i * 30);

/** The whole castle library behind the bookcase: vaulted ceiling, gallery, windows, shelves, rose window and carpet. */
export function LibraryBackdrop({ ladderRight, onLadder }: { ladderRight: boolean; onLadder: () => void }) {
  return (
    <svg className="bb-backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="1600" height="1000" fill="var(--bb-wall)" />
      {/* vaulted ceiling */}
      <rect width="1600" height="130" fill="var(--bb-ceiling)" />
      {[0, 400, 800, 1200].map((x) => (
        <path key={x} d={`M${x} 130 Q${x + 200} -40 ${x + 400} 130`} fill="none" stroke="var(--bb-wood-2)" strokeWidth="14" />
      ))}
      {[0, 400, 800, 1200].map((x) => (
        <path key={`g${x}`} d={`M${x + 20} 130 Q${x + 200} -20 ${x + 380} 130`} fill="none" stroke="url(#bb-gold)" strokeWidth="2" opacity="0.5" />
      ))}
      <rect y="122" width="1600" height="12" fill="url(#bb-gold)" opacity="0.7" />
      <SideWall />
      <SideWall mirror />
      {/* central arch with the rose window */}
      <path d="M520 1000 V300 C520 110 1080 110 1080 300 V1000Z" fill="var(--bb-alcove)" />
      <path d="M520 1000 V300 C520 110 1080 110 1080 300 V1000" fill="none" stroke="var(--bb-wood-2)" strokeWidth="26" />
      <path d="M505 1000 V300 C505 92 1095 92 1095 300 V1000" fill="none" stroke="url(#bb-gold)" strokeWidth="3" opacity="0.8" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (1 - i / 8);
        return <circle key={i} cx={800 + Math.cos(a) * 292} cy={300 - Math.sin(a) * 196} r="6" fill="url(#bb-gold)" />;
      })}
      <g className="bb-rosewindow" transform="translate(800 196) scale(0.9)">
        <circle r="112" fill="var(--bb-wood-0)" />
        <circle r="102" fill="url(#bb-window)" />
        {ROSE_PETALS.map((a, i) => (
          <path key={a} transform={`rotate(${a})`} d="M0 -22 C18 -40 18 -80 0 -98 C-18 -80 -18 -40 0 -22Z" style={{ fill: `var(--bb-glass-${(i % 3) + 1})` }} stroke="var(--bb-wood-0)" strokeWidth="4" />
        ))}
        <circle r="24" fill="var(--bb-glass-2)" stroke="var(--bb-wood-0)" strokeWidth="5" />
        <path d={sparkle(14)} fill="var(--bb-gold-1)" />
        <circle r="104" fill="none" stroke="url(#bb-gold)" strokeWidth="4" />
      </g>
      {/* floor and carpet */}
      <rect y="905" width="1600" height="95" fill="var(--bb-floor)" />
      {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${i * 100} 905 L${i * 100 - (800 - i * 100) * 0.25} 1000`} stroke="var(--bb-wood-0)" strokeWidth="2" opacity="0.5" />)}
      <path d="M640 905 H960 L1080 1000 H520Z" fill="var(--bb-carpet)" />
      <path d="M658 911 H942 L1050 994 H550Z" fill="none" stroke="url(#bb-gold)" strokeWidth="3" />
      {/* rolling ladder: tap it to slide along the rail */}
      <g className="bb-ladder" data-right={ladderRight} onClick={onLadder} role="presentation">
        <path d="M1210 456 L1296 1000 M1268 456 L1356 1000" stroke="var(--bb-wood-3)" strokeWidth="9" strokeLinecap="round" />
        {Array.from({ length: 10 }, (_, i) => {
          const t = (i + 0.6) / 10.5;
          return <path key={i} d={`M${1210 + 86 * t} ${456 + 544 * t} H${1268 + 88 * t}`} stroke="var(--bb-wood-3)" strokeWidth="6" />;
        })}
        <circle cx="1210" cy="460" r="8" fill="url(#bb-gold)" />
        <circle cx="1268" cy="460" r="8" fill="url(#bb-gold)" />
        <rect x="1180" y="430" width="140" height="80" fill="transparent" className="bb-ladder-hit" />
      </g>
      <rect width="1600" height="1000" fill="url(#bb-vignette)" />
    </svg>
  );
}

const MOTES = Array.from({ length: 46 }, (_, i) => {
  const r = seeded(500 + i);
  const beam = i % 3;
  const t = r();
  // Each mote floats inside one of the three light beams.
  const [x, y] = beam === 0 ? [260 + t * 520 + r() * 60, 220 + t * 700] : beam === 1 ? [1340 - t * 520 - r() * 60, 220 + t * 700] : [800 + (r() - 0.5) * 220, 300 + r() * 600];
  return { x, y, r: 1.2 + r() * 2.6, d: r() * 9, s: 7 + r() * 9 };
});

/** Golden god-rays and drifting dust, drawn above the bookcase so the light falls over it. */
export function LightBeams() {
  return (
    <svg className="bb-beams" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <polygon className="bb-beam" points="190,170 330,170 900,1000 560,1000" fill="url(#bb-beam)" />
      <polygon className="bb-beam bb-beam-2" points="1270,170 1410,170 1040,1000 700,1000" fill="url(#bb-beam)" />
      <polygon className="bb-beam bb-beam-3" points="760,200 840,200 900,1000 700,1000" fill="url(#bb-beam)" />
      {MOTES.map((m, i) => (
        <circle key={i} className="bb-mote" cx={m.x} cy={m.y} r={m.r} style={{ animationDelay: `${-m.d}s`, animationDuration: `${m.s}s` }} />
      ))}
    </svg>
  );
}

/** A hanging candle chandelier with flickering flames. */
export function Chandelier({ className }: { className?: string }) {
  const arms = [-64, -34, 0, 34, 64];
  return (
    <svg viewBox="-90 0 180 190" className={className} aria-hidden>
      <path d="M0 0 V70" stroke="url(#bb-gold)" strokeWidth="3" strokeDasharray="6 3" />
      <circle cy="128" r="90" fill="url(#bb-halo)" className="bb-halo" />
      {arms.map((x, i) => (
        <g key={x}>
          <path d={`M0 128 C${x * 0.4} 150 ${x} 146 ${x} 118`} stroke="url(#bb-gold)" strokeWidth="4" fill="none" />
          <path d={`M${x - 8} 118 h16 l-3 6 h-10z`} fill="url(#bb-gold)" />
          <rect x={x - 4} y="96" width="8" height="22" rx="1.5" fill="var(--bb-wax)" />
          <path className="bb-flame" style={{ animationDelay: `${i * 0.23}s` }} d={`M${x} 76 C${x + 5} 84 ${x + 6} 90 ${x} 95 C${x - 6} 90 ${x - 5} 84 ${x} 76Z`} fill="url(#bb-flame)" />
        </g>
      ))}
      <path d="M-16 70 h32 l-6 20 c10 10 10 30 -10 40 c-20 -10 -20 -30 -10 -40z" fill="url(#bb-gold)" />
      <circle cy="160" r="6" fill="url(#bb-gold)" />
      <path d="M0 166 l-4 10 4 8 4 -8z" fill="var(--bb-glass-2)" />
    </svg>
  );
}

/** Carved crown on top of the main bookcase with the collection's name. */
export function BookcaseCrown() {
  return (
    <svg viewBox="0 0 800 120" className="bb-crown-svg" preserveAspectRatio="none" aria-hidden>
      <path d="M0 120 V84 Q0 70 30 66 H250 C300 66 330 10 400 6 C470 10 500 66 550 66 H770 Q800 70 800 84 V120Z" fill="url(#bb-wood)" />
      <path d="M14 112 V88 Q14 78 36 76 H256 C306 76 334 22 400 18 C466 22 494 76 544 76 H764 Q786 78 786 88 V112" fill="none" stroke="url(#bb-gold)" strokeWidth="2.5" />
      <path d="M210 76 C240 60 268 74 262 92 C258 104 240 100 244 90 M590 76 C560 60 532 74 538 92 C542 104 560 100 556 90" fill="none" stroke="url(#bb-gold)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
