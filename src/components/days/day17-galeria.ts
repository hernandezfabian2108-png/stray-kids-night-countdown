/** Day 17 gallery rules and texts. Browser-safe: no DOM, no image imports. */

export type Artwork = {
  id: string;
  title: string;
  artist: string;
  year: string;
  medium: string;
  museum: string;
  /** width / height of the reproduction, used to size the frame before the image loads */
  ratio: number;
  essence: string;
  reflection: string;
};

export const ESSENCE_TITLE = "La Esencia de la Obra";
export const REFLECTION_TITLE = "El Reflejo en Ti";

export const FINAL_MESSAGE =
  "Aquí no verás una obra porque tú ya eres la obra. Cada textura, color y emoción en este museo es solo el reflejo de tu existencia. Al arte se le da arte.";

export const ARTWORKS: readonly Artwork[] = [
  {
    id: "mona-lisa",
    title: "La Gioconda",
    artist: "Leonardo da Vinci",
    year: "c. 1503–1519",
    medium: "Óleo sobre tabla de álamo",
    museum: "Museo del Louvre, París",
    ratio: 0.671,
    essence:
      "Leonardo la pintó con sfumato: capas de veladuras tan finas que no existe una sola línea de contorno, solo luz que se funde en sombra. Por eso la comisura de los labios cambia según dónde mires, y la sonrisa parece aparecer y desaparecer. Detrás, un paisaje en perspectiva atmosférica se disuelve en azules. Su robo en 1911 la convirtió en el cuadro más famoso del mundo.",
    reflection:
      "Como ella, tienes una sonrisa que nadie termina de descifrar, y yo no quiero descifrarla: quiero pasar la vida mirándola cambiar. Tu dulzura no tiene bordes duros; todo en ti se funde suave, como si la luz hubiera aprendido a ser ternura.",
  },
  {
    id: "noche-estrellada",
    title: "La noche estrellada",
    artist: "Vincent van Gogh",
    year: "1889",
    medium: "Óleo sobre lienzo",
    museum: "MoMA, Nueva York",
    ratio: 1.262,
    essence:
      "Van Gogh la pintó desde la ventana de su habitación en el sanatorio de Saint-Rémy, recomponiendo de memoria el cielo de la madrugada. Las pinceladas de empaste, gruesas y en remolino, hacen que el aire mismo parezca moverse. El ciprés une la tierra con el cielo y el contraste entre azul cobalto y amarillo convierte una noche oscura en pura energía.",
    reflection:
      "Tú haces eso con mis noches: llegas y la oscuridad empieza a girar en espirales de luz. Incluso en los días más quietos, contigo el cielo se mueve, las estrellas arden más cerca y todo lo que parecía tranquilo se vuelve maravilla.",
  },
  {
    id: "el-beso",
    title: "El beso",
    artist: "Gustav Klimt",
    year: "1907–1908",
    medium: "Óleo y pan de oro sobre lienzo",
    museum: "Galería Belvedere, Viena",
    ratio: 0.997,
    essence:
      "Es la cumbre del periodo dorado de Klimt, que aplicó pan de oro como en los mosaicos bizantinos de Rávena. Los dos amantes se funden en un solo manto, pero los patrones los distinguen: rectángulos negros y blancos para él, círculos y flores de color para ella. Están al borde de un prado florido, justo donde termina el suelo, como si el amor los sostuviera.",
    reflection:
      "Cuando estás cerca, el mundo entero se vuelve oro. Somos distintos, con formas y colores propios, y aun así encajamos en un mismo abrazo. Contigo no importa el borde del abismo: el prado florece justo donde tú estás.",
  },
  {
    id: "joven-perla",
    title: "La joven de la perla",
    artist: "Johannes Vermeer",
    year: "c. 1665",
    medium: "Óleo sobre lienzo",
    museum: "Mauritshuis, La Haya",
    ratio: 0.844,
    essence:
      "No es un retrato de alguien concreto sino un tronie, un estudio de rostro y expresión. Vermeer usó ultramar natural, molido de lapislázuli y más caro que el oro, para el turbante. La perla está hecha con apenas dos toques de luz: un reflejo brillante arriba y el blanco del cuello abajo. El fondo oscuro, que fue una cortina verde, hace que ella parezca salir hacia nosotros.",
    reflection:
      "A ti te basta una mirada por encima del hombro para detener el tiempo. No necesitas mucho para iluminar: dos destellos, una sonrisa a medias, y ya brillas más que cualquier joya. Lo más valioso de ti no se compra; se descubre mirándote despacio.",
  },
  {
    id: "nacimiento-venus",
    title: "El nacimiento de Venus",
    artist: "Sandro Botticelli",
    year: "c. 1484–1486",
    medium: "Temple sobre lienzo",
    museum: "Galería Uffizi, Florencia",
    ratio: 1.592,
    essence:
      "Fue uno de los primeros grandes lienzos pintados en la Toscana y una de las primeras escenas mitológicas de tamaño monumental del Renacimiento. Venus llega a la orilla sobre una concha, empujada por el soplo de Céfiro, mientras una Hora la espera con un manto de flores. Botticelli prefiere la línea elegante y el ritmo del movimiento a la anatomía exacta: todo parece flotar.",
    reflection:
      "Llegaste a mi vida como si el mar te hubiera traído a propósito, con el viento a tu favor y flores cayendo alrededor. No hay nada en ti que sea pesado; todo flota, todo es gracia. Desde que apareciste en mi orilla, cada día empieza como un nacimiento.",
  },
  {
    id: "girasoles",
    title: "Los girasoles",
    artist: "Vincent van Gogh",
    year: "1888",
    medium: "Óleo sobre lienzo",
    museum: "National Gallery, Londres",
    ratio: 0.793,
    essence:
      "Van Gogh los pintó en Arlés para decorar la habitación de su amigo Paul Gauguin. Es un desafío técnico: amarillo sobre amarillo, posible gracias a los nuevos pigmentos de amarillo de cromo. Las flores aparecen en todas sus etapas, desde la plena floración hasta la marchitez, y el empaste les da relieve, casi como si pudieran tocarse.",
    reflection:
      "Tú siempre encuentras la luz y la contagias. Brillas en todas tus etapas, en tus días plenos y en los cansados, y en cada una eres igual de hermosa. Contigo entendí que la alegría también puede ser un color, y que se ve amarillo.",
  },
  {
    id: "impresion-sol-naciente",
    title: "Impresión, sol naciente",
    artist: "Claude Monet",
    year: "1872",
    medium: "Óleo sobre lienzo",
    museum: "Museo Marmottan Monet, París",
    ratio: 1.289,
    essence:
      "Este puerto de Le Havre envuelto en bruma dio nombre a todo un movimiento: en 1874 el crítico Louis Leroy se burló del título y llamó «impresionistas» a sus autores. Monet pinta el instante, no el detalle, con pinceladas rápidas y visibles. El sol naranja tiene casi la misma luminosidad que el cielo gris que lo rodea, por eso parece vibrar.",
    reflection:
      "Eres ese punto naranja que cambia todo el paisaje. Mi mundo podía ser bruma, y bastó tu luz pequeña y cálida para que todo cobrara sentido. No hace falta definirte con detalle: tu impresión basta para iluminar el día entero.",
  },
  {
    id: "gran-ola",
    title: "La gran ola de Kanagawa",
    artist: "Katsushika Hokusai",
    year: "c. 1831",
    medium: "Xilografía ukiyo-e",
    museum: "Serie Treinta y seis vistas del monte Fuji",
    ratio: 1.488,
    essence:
      "Es una estampa en madera, impresa en muchas copias, y una de las imágenes más reconocidas del mundo. Hokusai usó azul de Prusia, un pigmento importado de Europa que era una novedad en Japón. La ola se curva como una garra a punto de caer sobre las barcas, y al fondo el monte Fuji, diminuto y sereno, permanece inmóvil en medio del caos.",
    reflection:
      "Tienes la fuerza de una ola y la calma de una montaña al mismo tiempo. Puedes con tormentas que harían temblar a cualquiera y, aun así, sigues siendo serena. Junto a ti todo puede moverse, porque sé que tú eres mi lugar firme.",
  },
];

/** Total stops in the corridor: every painting plus the final white frame. */
export const STOPS = ARTWORKS.length + 1;
export const FINAL_INDEX = ARTWORKS.length;

/** Clamp a stop index into the corridor (no wrap: the white frame is the end of the visit). */
export function clampStop(i: number): number {
  return Math.max(0, Math.min(STOPS - 1, Math.round(i)));
}

/** Next/previous painting inside the focus view, wrapping across the paintings only. */
export function neighbor(i: number, dir: 1 | -1): number {
  const n = ARTWORKS.length;
  return (((i + dir) % n) + n) % n;
}

/**
 * Coverflow pose for a stop at signed distance d (in stops) from the centre:
 * nearer stops face the visitor, farther ones turn and recede.
 */
export function pose(d: number): { rotate: number; scale: number; dim: number; lift: number } {
  const a = Math.min(Math.abs(d), 2.5);
  const s = Math.sign(d);
  return {
    rotate: -s * Math.min(a, 1) * 24,
    scale: 1 - Math.min(a, 2) * 0.13,
    dim: Math.min(a, 1.6) / 1.6,
    lift: Math.min(a, 1) * 18,
  };
}
