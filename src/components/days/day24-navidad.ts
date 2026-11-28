/** Día 24 · Reglas del árbol y progreso local, sin dependencias del DOM. */

export const STORAGE_KEY = "skz-day24-navidad-v1";
export const MIN_ORNAMENTS = 12;
export const MAX_ORNAMENTS = 100;

export const DECORATION_KINDS = ["esfera", "luz", "estrella", "lazo", "cinta"] as const;
export type DecorationKind = (typeof DECORATION_KINDS)[number];
export type Tone = "vino" | "oro" | "rosa" | "hielo" | "marfil" | "verde" | "miel";

export type DecorationOption = { kind: DecorationKind; tone: Tone; name: string };
export type DecorationBox = { kind: DecorationKind; name: string; note: string; options: readonly DecorationOption[] };

export const BOXES: readonly DecorationBox[] = [
  {
    kind: "esfera", name: "Esferas", note: "Cristal y terciopelo",
    options: [
      { kind: "esfera", tone: "vino", name: "Esfera de vino" },
      { kind: "esfera", tone: "oro", name: "Esfera dorada" },
      { kind: "esfera", tone: "rosa", name: "Esfera rosa" },
      { kind: "esfera", tone: "hielo", name: "Esfera de escarcha" },
    ],
  },
  {
    kind: "luz", name: "Luces", note: "Pequeños soles",
    options: [
      { kind: "luz", tone: "miel", name: "Luces cálidas" },
      { kind: "luz", tone: "rosa", name: "Luces rosas" },
      { kind: "luz", tone: "hielo", name: "Luces azules" },
      { kind: "luz", tone: "oro", name: "Luces doradas" },
    ],
  },
  {
    kind: "estrella", name: "Estrellas", note: "Destellos de papel",
    options: [
      { kind: "estrella", tone: "oro", name: "Estrella dorada" },
      { kind: "estrella", tone: "marfil", name: "Estrella marfil" },
      { kind: "estrella", tone: "rosa", name: "Estrella rosa" },
    ],
  },
  {
    kind: "lazo", name: "Lazos", note: "Cinta anudada a mano",
    options: [
      { kind: "lazo", tone: "vino", name: "Lazo de vino" },
      { kind: "lazo", tone: "oro", name: "Lazo dorado" },
      { kind: "lazo", tone: "rosa", name: "Lazo rosa" },
    ],
  },
  {
    kind: "cinta", name: "Cintas", note: "Guirnaldas suaves",
    options: [
      { kind: "cinta", tone: "oro", name: "Cinta dorada" },
      { kind: "cinta", tone: "vino", name: "Cinta de vino" },
      { kind: "cinta", tone: "hielo", name: "Cinta de escarcha" },
    ],
  },
] as const;

export type PlacedDecoration = {
  id: string;
  kind: DecorationKind;
  tone: Tone;
  x: number;
  y: number;
  scale: number;
  rotation: number;
};

export type TreeProgress = { ornaments: PlacedDecoration[]; letterOpened: boolean };
export const emptyProgress = (): TreeProgress => ({ ornaments: [], letterOpened: false });

const tones: readonly Tone[] = ["vino", "oro", "rosa", "hielo", "marfil", "verde", "miel"];
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Half-width of the fir silhouette at a normalized height. */
export function treeHalfWidth(y: number): number {
  return 0.055 + 0.43 * Math.pow(clamp(y, 0, 1), 0.82);
}

/** Keeps every ornament on the branches, including after a screen rotation. */
export function clampToTree(x: number, y: number): { x: number; y: number } {
  const cy = clamp(Number.isFinite(y) ? y : 0.5, 0.075, 0.94);
  const half = treeHalfWidth(cy) * 0.88;
  return { x: clamp(Number.isFinite(x) ? x : 0.5, 0.5 - half, 0.5 + half), y: cy };
}

/** A deterministic, well-spread suggestion for click-to-place and keyboard use. */
export function suggestedPosition(index: number, kind: DecorationKind): { x: number; y: number } {
  const ki = Math.max(0, DECORATION_KINDS.indexOf(kind));
  const y = 0.14 + ((index * 0.173 + ki * 0.071) % 0.74);
  const x = 0.5 + Math.sin(index * 2.399 + ki * 1.17) * treeHalfWidth(y) * 0.64;
  return clampToTree(x, y);
}

export function usedKinds(items: readonly PlacedDecoration[]): Set<DecorationKind> {
  return new Set(items.map((item) => item.kind));
}

/** The closing book arrives after all five boxes have contributed and the tree feels full. */
export function canOpenBook(items: readonly PlacedDecoration[]): boolean {
  const kinds = usedKinds(items);
  return items.length >= MIN_ORNAMENTS && DECORATION_KINDS.every((kind) => kinds.has(kind));
}

export function decorationsNeeded(items: readonly PlacedDecoration[]): number {
  return Math.max(0, MIN_ORNAMENTS - items.length);
}

const isKind = (value: unknown): value is DecorationKind => typeof value === "string" && (DECORATION_KINDS as readonly string[]).includes(value);
const isTone = (value: unknown): value is Tone => typeof value === "string" && tones.includes(value as Tone);

export function parseProgress(raw: string | null): TreeProgress {
  try {
    const data: unknown = raw ? JSON.parse(raw) : null;
    if (!data || typeof data !== "object") return emptyProgress();
    const record = data as Record<string, unknown>;
    if (!Array.isArray(record["ornaments"])) return emptyProgress();
    const ornaments: PlacedDecoration[] = [];
    for (const value of record["ornaments"].slice(0, MAX_ORNAMENTS)) {
      if (!value || typeof value !== "object") continue;
      const item = value as Record<string, unknown>;
      if (typeof item["id"] !== "string" || !isKind(item["kind"]) || !isTone(item["tone"]) || typeof item["x"] !== "number" || typeof item["y"] !== "number") continue;
      const p = clampToTree(item["x"], item["y"]);
      const scale = item["scale"];
      const rotation = item["rotation"];
      ornaments.push({
        id: item["id"].slice(0, 80), kind: item["kind"], tone: item["tone"], x: p.x, y: p.y,
        scale: clamp(typeof scale === "number" && Number.isFinite(scale) ? scale : 1, 0.7, 1.4),
        rotation: clamp(typeof rotation === "number" && Number.isFinite(rotation) ? rotation : 0, -30, 30),
      });
    }
    return { ornaments, letterOpened: record["letterOpened"] === true };
  } catch {
    return emptyProgress();
  }
}
