import { useId, type CSSProperties } from "react";
import type { DecorationKind, Tone } from "./day24-navidad";

type ArtProps = { kind: DecorationKind; tone: Tone; className?: string };

/** Original vector ornaments used in the boxes and while dragging. The canvas draws their counterparts. */
export function OrnamentArt({ kind, tone, className }: ArtProps) {
  const id = useId().replace(/:/g, "");
  const style = { "--ornament": `var(--nv-${tone})`, "--ornament-light": `var(--nv-${tone}-light)` } as CSSProperties;
  if (kind === "esfera") return (
    <svg className={className} style={style} viewBox="0 0 80 94" aria-hidden>
      <defs>
        <radialGradient id={`${id}g`} cx="32%" cy="25%" r="75%">
          <stop offset="0" stopColor="var(--ornament-light)" />
          <stop offset="0.28" stopColor="var(--ornament)" />
          <stop offset="1" stopColor="var(--nv-ornament-shade)" />
        </radialGradient>
      </defs>
      <path d="M40 2V16" className="nv-art-thread" />
      <path d="M32 15H48L50 25H30Z" className="nv-art-cap" />
      <circle cx="40" cy="55" r="30" fill={`url(#${id}g)`} className="nv-art-outline" />
      <path d="M23 42C27 32 36 29 41 29" className="nv-art-shine" />
      <path d="M18 61C32 69 51 69 63 59M22 72C34 77 48 77 58 71" className="nv-art-engraving" />
      <circle cx="29" cy="37" r="3" className="nv-art-glint" />
    </svg>
  );
  if (kind === "luz") return (
    <svg className={className} style={style} viewBox="0 0 140 80" aria-hidden>
      <path d="M4 17C35 52 100 53 136 15" className="nv-art-wire" />
      {[20, 43, 68, 94, 119].map((x, i) => (
        <g key={x} transform={`translate(${x} ${32 + (i % 2) * 9}) rotate(${i % 2 ? 8 : -8})`}>
          <path d="M-4-8H4V-2H-4Z" className="nv-art-cap" />
          <path d="M-6 0C-8 10-4 17 0 17S8 10 6 0Z" fill="var(--ornament)" className="nv-art-bulb" style={{ animationDelay: `${i * -0.31}s` }} />
          <path d="M-2 2C-4 6-3 9-1 10" className="nv-art-shine" />
        </g>
      ))}
    </svg>
  );
  if (kind === "estrella") return (
    <svg className={className} style={style} viewBox="0 0 90 100" aria-hidden>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--ornament-light)"/><stop offset="0.48" stopColor="var(--ornament)"/><stop offset="1" stopColor="var(--nv-ornament-shade)"/></linearGradient></defs>
      <path d="M45 1V19" className="nv-art-thread" />
      <path d="M45 16L55 38L79 40L61 57L66 82L45 69L23 82L29 57L10 40L35 38Z" fill={`url(#${id}s)`} className="nv-art-outline nv-art-star" />
      <path d="M45 24L50 43L66 45M45 24L39 43L25 46" className="nv-art-shine" />
      <circle cx="29" cy="29" r="2" className="nv-art-glint" /><circle cx="70" cy="65" r="1.5" className="nv-art-glint" />
    </svg>
  );
  if (kind === "lazo") return (
    <svg className={className} style={style} viewBox="0 0 110 100" aria-hidden>
      <defs><linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--ornament-light)"/><stop offset="0.5" stopColor="var(--ornament)"/><stop offset="1" stopColor="var(--nv-ornament-shade)"/></linearGradient></defs>
      <path d="M51 46C35 13 7 15 12 38C15 53 34 55 51 46Z" fill={`url(#${id}b)`} className="nv-art-outline" />
      <path d="M59 46C75 13 103 15 98 38C95 53 76 55 59 46Z" fill={`url(#${id}b)`} className="nv-art-outline" />
      <path d="M48 53L31 94L50 83L56 95L61 54Z" fill="var(--ornament)" className="nv-art-outline" />
      <path d="M47 43H63L66 57H44Z" fill="var(--ornament-light)" className="nv-art-outline" />
      <path d="M18 28C28 24 38 33 44 42M91 28C81 24 72 33 66 42M48 60L39 82" className="nv-art-shine" />
    </svg>
  );
  return (
    <svg className={className} style={style} viewBox="0 0 150 78" aria-hidden>
      <path d="M4 24C37 3 52 66 84 41C106 24 121 20 146 33" fill="none" stroke="var(--ornament)" strokeWidth="12" strokeLinecap="round" />
      <path d="M4 20C37-1 52 62 84 37C106 20 121 16 146 29" fill="none" stroke="var(--ornament-light)" strokeWidth="2.5" strokeLinecap="round" className="nv-art-ribbon-shine" />
      {[20, 45, 72, 101, 128].map((x, i) => <circle key={x} cx={x} cy={[19, 32, 48, 32, 25][i]} r="3" fill="var(--ornament-light)" className="nv-art-glint" />)}
    </svg>
  );
}

export function BookFlourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 42" aria-hidden>
      <path d="M4 25C40 25 48 8 79 17C98 22 104 31 120 31C136 31 142 22 161 17C192 8 200 25 236 25" />
      <path d="M78 17C70 8 63 8 58 10C61 18 68 21 78 17ZM162 17C170 8 177 8 182 10C179 18 172 21 162 17Z" />
      <path d="M112 25L120 14L128 25L120 36Z" />
      <circle cx="120" cy="25" r="3" />
    </svg>
  );
}
