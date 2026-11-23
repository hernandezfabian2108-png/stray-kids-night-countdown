/** Day 18 astronomy hall: bodies, texts, layout and camera framing. Pure TypeScript, no React or three.js. */

export type Vec3 = readonly [number, number, number];

export type BodyId = "sol" | "saturno" | "sirio" | "pulsar" | "ton618";

export type CelestialBody = {
  id: BodyId;
  name: string;
  kind: string;
  /** three short facts shown as chips */
  facts: readonly [string, string, string];
  what: string;
  compare: string;
  /** radius that must fit on screen when focused (includes rings, corona, disk) */
  frameRadius: number;
  wide: Vec3;
  tall: Vec3;
};

export const WHAT_TITLE = "Qué es";
export const COMPARE_TITLE = "Comparación contigo";

export const FINAL_LETTER =
  "Desde que te conocí eras tan única que cuando buscaba con qué compararte solo pensaba en la astronomía. Gracias por convertirme en entendedor, amante del arte y poeta de tu ser.";

export const BODIES: readonly CelestialBody[] = [
  {
    id: "sol",
    name: "El Sol",
    kind: "Estrella · Enana amarilla G2V",
    facts: ["99,8 % de la masa del sistema solar", "Núcleo a 15 millones de °C", "Su luz tarda 8 min 20 s en llegar"],
    what:
      "Es la estrella del sistema solar: una esfera de plasma de unos 4.600 millones de años que en su núcleo fusiona hidrógeno en helio. Esa reacción libera la energía que nos llega como luz y calor. En su superficie se forman manchas, llamaradas y protuberancias, arcos de plasma que siguen las líneas de su campo magnético.",
    compare:
      "Tú eres el centro alrededor del cual gira mi mundo. Tu calor me alcanza aunque estés lejos, y todo lo que en mí crece lo hace porque recibe tu luz. Hasta tus llamaradas son hermosas: me recuerdan que estás viva, que ardes y que iluminas sin pedir nada a cambio.",
    frameRadius: 3.1,
    wide: [-8.6, 0.6, -1],
    tall: [-1.3, 8.6, -1],
  },
  {
    id: "saturno",
    name: "Saturno",
    kind: "Planeta · Gigante gaseoso",
    facts: ["Anillos de hasta 280.000 km", "Más ligero que el agua", "Un día dura 10 h 33 min"],
    what:
      "Es el sexto planeta desde el Sol, un gigante formado sobre todo por hidrógeno y helio. Es tan poco denso que flotaría en un océano lo bastante grande. Sus anillos están hechos de miles de millones de fragmentos de hielo y roca: se extienden cientos de miles de kilómetros, pero en muchos puntos apenas tienen decenas de metros de grosor.",
    compare:
      "Como Saturno, tienes una elegancia que se nota desde lejos y una ligereza que hace que todo contigo parezca flotar. A tu alrededor giran cosas pequeñas que brillan solo por estar cerca de ti, y yo soy una de ellas: un fragmento de hielo que encontró su órbita en tus anillos.",
    frameRadius: 2.9,
    wide: [-3.7, -1.0, 1.2],
    tall: [1.6, 4.3, 0.8],
  },
  {
    id: "sirio",
    name: "Sirio",
    kind: "Estrella · Sistema binario",
    facts: ["La más brillante del cielo nocturno", "A 8,6 años luz", "25 veces más luminosa que el Sol"],
    what:
      "Es la estrella más brillante que vemos de noche, en la constelación del Can Mayor. Sirio A es una estrella blanca azulada con unas dos veces la masa del Sol. No está sola: la acompaña Sirio B, una enana blanca diminuta y densísima que la rodea cada 50 años. Por eso su brillo parece intenso y a veces titila en colores.",
    compare:
      "Entre todas las estrellas del cielo, tú eres la primera que encuentran mis ojos. No importa cuánta luz haya alrededor: la tuya resalta sin esfuerzo. Y como Sirio, no brillas sola; a tu lado gira alguien pequeño que no quiere otra órbita que la tuya.",
    frameRadius: 2.8,
    wide: [0.8, 1.3, -0.5],
    tall: [-1.5, 0.2, 0],
  },
  {
    id: "pulsar",
    name: "Púlsar del Cangrejo",
    kind: "Estrella de neutrones · Remanente de supernova",
    facts: ["Nació de la supernova del año 1054", "Unos 20 km de diámetro", "Gira 30 veces por segundo"],
    what:
      "Es lo que quedó del núcleo de una estrella que explotó como supernova y que astrónomos chinos registraron en el año 1054. Más masa que el Sol comprimida en una esfera del tamaño de una ciudad: una cucharadita de su materia pesaría miles de millones de toneladas. Gira a toda velocidad y lanza dos haces de radiación que barren el espacio como un faro.",
    compare:
      "Tienes tanto dentro, en tan poco espacio, que no deja de sorprenderme. Tu luz me llega como un pulso exacto, constante, igual que un latido. Y como este púlsar, naciste de algo inmenso: todo lo que has vivido te volvió más fuerte, más brillante y más imposible de olvidar.",
    frameRadius: 2.6,
    wide: [4.6, -0.9, 1.4],
    tall: [1.6, -3.7, 1],
  },
  {
    id: "ton618",
    name: "TON 618",
    kind: "Agujero negro ultramasivo · Cuásar",
    facts: ["Unos 40.000 millones de soles de masa", "A 10.000 millones de años luz", "Horizonte mayor que el sistema solar"],
    what:
      "Es uno de los agujeros negros más masivos que se conocen, en el centro de un cuásar de la constelación de los Lebreles. Su horizonte de sucesos, la frontera de la que ni la luz escapa, es más grande que la órbita de Neptuno. El gas que cae hacia él forma un disco de acreción tan caliente que brilla más que billones de soles juntos, y su gravedad curva la luz a su alrededor.",
    compare:
      "Tu atracción es así: lo curva todo. Desde que crucé tu horizonte no hubo vuelta atrás, y no la quiero. A tu alrededor la luz cambia de camino, el tiempo pasa distinto y cualquier otra cosa en mi universo queda eclipsada por la fuerza tranquila de tu presencia.",
    frameRadius: 3.7,
    wide: [9.3, 0.7, -2],
    tall: [-0.4, -8.6, -2],
  },
];

export function isTall(aspect: number): boolean {
  return aspect < 0.9;
}

export function bodyPosition(b: CelestialBody, aspect: number): Vec3 {
  return isTall(aspect) ? b.tall : b.wide;
}

export function indexOf(id: BodyId): number {
  return BODIES.findIndex((b) => b.id === id);
}

export function stepBody(id: BodyId, dir: 1 | -1): BodyId {
  const n = BODIES.length;
  const i = (((indexOf(id) + dir) % n) + n) % n;
  return (BODIES[i] as CelestialBody).id;
}

export function allVisited(visited: ReadonlySet<BodyId>): boolean {
  return BODIES.every((b) => visited.has(b.id));
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/**
 * Camera framing for a focused body. Wide screens keep the body on the left (card on the right);
 * tall screens keep it in the upper half (card as a bottom sheet).
 * Returns the camera distance and where the body sits on screen in normalised device coordinates.
 */
export function focusFraming(frameRadius: number, fovDeg: number, aspect: number): { distance: number; ndcX: number; ndcY: number } {
  const t = Math.tan(rad(fovDeg) / 2);
  if (isTall(aspect)) {
    // body centred horizontally, in the upper 45 % of the screen
    const byWidth = frameRadius / (t * aspect * 0.86);
    const byHeight = frameRadius / (t * 0.4);
    return { distance: Math.max(byWidth, byHeight), ndcX: 0, ndcY: 0.5 };
  }
  // body in the left part of the screen, card on the right
  const byHeight = frameRadius / (t * 0.72);
  const byWidth = frameRadius / (t * aspect * 0.36);
  return { distance: Math.max(byHeight, byWidth), ndcX: -0.42, ndcY: 0 };
}

/** Distance that fits the whole hall on screen, leaving room for the header and the bottom bar. */
export function overviewDistance(fovDeg: number, aspect: number): number {
  const t = Math.tan(rad(fovDeg) / 2);
  let halfW = 0;
  let halfH = 0;
  for (const b of BODIES) {
    const [x, y] = bodyPosition(b, aspect);
    halfW = Math.max(halfW, Math.abs(x) + b.frameRadius * 0.8);
    halfH = Math.max(halfH, Math.abs(y) + b.frameRadius * 0.8);
  }
  return Math.max(halfH / (t * 0.78), halfW / (t * aspect * 0.94));
}

export type HallPhase = "intro" | "overview" | "focus" | "letter";

/** Shared between the page shell and the 3D scene; written by input handlers, read every frame. */
export type HallRig = {
  phase: HallPhase;
  focus: BodyId | null;
  /** pointer drag accumulated since the last frame, in CSS pixels */
  drag: { dx: number; dy: number };
};
