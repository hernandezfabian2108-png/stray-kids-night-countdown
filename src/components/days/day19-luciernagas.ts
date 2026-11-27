/** Día 19 · Frascos de luciérnagas: contenido y reglas puras (sin DOM). */

export type JarId = "dorado" | "ambar" | "turquesa" | "lavanda" | "calido";

export interface Jar {
  id: JarId;
  name: string;
  /** CSS custom property holding the bare "L C H" glow tone. */
  tone: string;
  /** Horizontal position as a fraction of the meadow width. */
  x: number;
  /** Lift above the ground as a fraction of jar height, so they don't sit in a straight row. */
  lift: number;
  tilt: number;
  phrase: string;
}

export const JARS: readonly Jar[] = [
  { id: "dorado", name: "Luz dorada", tone: "--ff-gold", x: 0.13, lift: 0.05, tilt: -6,
    phrase: "Cuando el día se apaga, tu voz es la primera luz que vuelve a encenderse en mí." },
  { id: "ambar", name: "Luz ámbar", tone: "--ff-amber", x: 0.315, lift: 0.22, tilt: 4,
    phrase: "Hasta mis noches más largas aprendieron a brillar desde que caminas a mi lado." },
  { id: "turquesa", name: "Luz turquesa", tone: "--ff-teal", x: 0.5, lift: 0, tilt: -2,
    phrase: "Contigo la oscuridad deja de dar miedo y se convierte en un cielo por descubrir." },
  { id: "lavanda", name: "Luz lavanda", tone: "--ff-lavender", x: 0.685, lift: 0.18, tilt: 5,
    phrase: "Cada vez que sonríes, mis días se llenan de pequeñas luces que no sabía que tenía." },
  { id: "calido", name: "Luz cálida", tone: "--ff-warm", x: 0.87, lift: 0.06, tilt: -4,
    phrase: "Eres esa chispa tranquila que convierte cualquier momento oscuro en un recuerdo hermoso." },
];

export const FINAL_LETTER =
  "Hay personas que pasan por la vida y otras que, como las luciérnagas en medio de la noche, logran que hasta la oscuridad más profunda se vea hermosa. Gracias por ser esa luz en mis días.";

/** Fireflies released per jar; five jars give a few hundred in the sky. */
export const SWARM_PER_JAR = 64;
/** Pointer travel (CSS px) among the swarm needed after all jars are open. */
export const PLAY_GOAL = 1800;

export function allOpened(opened: ReadonlySet<JarId>): boolean {
  return JARS.every((j) => opened.has(j.id));
}

export function canReadFinal(opened: ReadonlySet<JarId>, played: number): boolean {
  return allOpened(opened) && played >= PLAY_GOAL;
}

/** Pointer influence on a firefly: pull toward the pointer plus a swirl, fading to zero at the radius. */
export function pointerForce(dx: number, dy: number, radius: number, strength = 0.6): { fx: number; fy: number; glow: number } {
  const d = Math.hypot(dx, dy);
  if (d >= radius || d < 0.0001) return { fx: 0, fy: 0, glow: 0 };
  const k = 1 - d / radius;
  const nx = dx / d;
  const ny = dy / d;
  // Pull eases off very close to the pointer so they orbit instead of collapsing to a point.
  const pull = strength * k * Math.min(1, d / (radius * 0.18));
  const swirl = strength * 0.7 * k;
  return { fx: nx * pull - ny * swirl, fy: ny * pull + nx * swirl, glow: k };
}

/** Initial spiral velocity for the i-th firefly leaving a jar. */
export function spiralLaunch(i: number, count: number): { vx: number; vy: number } {
  const a = (i / count) * Math.PI * 6;
  const speed = 1.2 + (i % 7) * 0.25;
  return { vx: Math.cos(a) * speed, vy: -2.4 - Math.abs(Math.sin(a)) * speed };
}
