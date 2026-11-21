/** Day 14 rules: pages, tools and how decorations stay inside the binder sheet. Browser-safe. */
export const STORAGE_KEY = "skz-day14-librito-v2";

export const PAGES = [
  { id: "rosa", name: "Rosa" },
  { id: "durazno", name: "Durazno" },
  { id: "menta", name: "Menta" },
  { id: "cielo", name: "Cielo" },
  { id: "lavanda", name: "Lavanda" },
] as const;

export const INKS = [
  { id: "negro", name: "Negro suave" },
  { id: "cafe", name: "Café" },
  { id: "rosa", name: "Rosa pastel" },
  { id: "vino", name: "Rojo vino" },
] as const;
export type InkId = (typeof INKS)[number]["id"];

export const FONTS = [
  { id: "mano", name: "Manuscrita" },
  { id: "elegante", name: "Elegante" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];

export const SLEEVES = [
  { id: "ninguna", name: "Sin funda" },
  { id: "cristal", name: "Cristal brillante" },
  { id: "estrellas", name: "Estrellas" },
  { id: "encaje", name: "Encaje" },
  { id: "brillos", name: "Brillos" },
] as const;
export type SleeveId = (typeof SLEEVES)[number]["id"];

export const STICKERS = [
  { id: "estrella", name: "Estrella brillante" },
  { id: "destellos", name: "Destellos" },
  { id: "lazo", name: "Lazo" },
  { id: "corazon", name: "Corazón" },
  { id: "flor", name: "Flor" },
  { id: "notas", name: "Notas musicales" },
  { id: "luna", name: "Luna" },
  { id: "washi-rosa", name: "Cinta washi rosa" },
  { id: "washi-menta", name: "Cinta washi menta" },
  { id: "wolfchan", name: "Wolf Chan" },
  { id: "leebit", name: "Leebit" },
  { id: "dwaekki", name: "Dwaekki" },
  { id: "jiniret", name: "Jiniret" },
  { id: "hanquokka", name: "Han Quokka" },
  { id: "bbokari", name: "BbokAri" },
  { id: "puppym", name: "PuppyM" },
  { id: "foxiny", name: "FoxI.Ny" },
] as const;
export type StickerId = (typeof STICKERS)[number]["id"];

export const EMOJIS = [
  "💖", "✨", "🌸", "🎀", "⭐", "🌙", "💌", "🎶", "🍓", "🧸",
  "🎄", "❄️", "🐺", "🐰", "🐷", "🦊", "🐥", "🐶", "🫶", "🥹",
] as const;

export const CARDS = [
  { id: "chan", member: "Bang Chan", era: "MANIAC", zoo: "wolfchan", back: "Contigo cualquier canción suena a casa." },
  { id: "leeknow", member: "Lee Know", era: "CASE 143", zoo: "leebit", back: "Mi corazón hace 1-4-3 cada vez que te veo." },
  { id: "changbin", member: "Changbin", era: "GOD'S MENU", zoo: "dwaekki", back: "Eres mi plato favorito del menú de la vida." },
  { id: "hyunjin", member: "Hyunjin", era: "MIROH", zoo: "jiniret", back: "Escalaría cada montaña solo para llegar a ti." },
  { id: "han", member: "HAN", era: "5-STAR", zoo: "hanquokka", back: "Contigo, todo es de cinco estrellas." },
  { id: "felix", member: "Felix", era: "ROCK-STAR", zoo: "bbokari", back: "Brillas más que todas las luces del escenario." },
  { id: "seungmin", member: "Seungmin", era: "ATE", zoo: "puppym", back: "Tu voz es mi lugar seguro." },
  { id: "in", member: "I.N", era: "CHRISTMAS EVEL", zoo: "foxiny", back: "Mi regalo favorito de Navidad eres tú." },
] as const;
export type CardId = (typeof CARDS)[number]["id"];

export type ItemKind = "text" | "sticker" | "emoji" | "card";
export type Item = {
  id: string;
  kind: ItemKind;
  value: string;
  x: number;
  y: number;
  rot: number;
  size: number;
  ink: InkId;
  font: FontId;
  sleeve: SleeveId;
  flipped: boolean;
};
export type Pages = Item[][];

export const SIZE_MIN = 0.4;
export const SIZE_MAX = 2.5;
export const EDGE = 3;
export const TEXT_MAX = 240;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const emptyPages = (): Pages => PAGES.map(() => []);

/** Keeps an angle between -180 and 180 degrees. */
export function normRot(r: number) {
  const v = ((((r + 180) % 360) + 360) % 360) - 180;
  return Math.round(v * 10) / 10;
}

/** Every decoration stays on the sheet, at a sensible size. */
export function normalize(item: Item): Item {
  return {
    ...item,
    x: clamp(item.x, EDGE, 100 - EDGE),
    y: clamp(item.y, EDGE, 100 - EDGE),
    size: clamp(item.size, SIZE_MIN, SIZE_MAX),
    rot: normRot(item.rot),
    value: item.kind === "text" ? item.value.slice(0, TEXT_MAX) : item.value,
  };
}

export function placeItem(items: Item[], item: Item): Item[] {
  return [...items, normalize(item)];
}

export function updateItem(items: Item[], id: string, patch: Partial<Omit<Item, "id" | "kind">>): Item[] {
  return items.map((i) => (i.id === id ? normalize({ ...i, ...patch }) : i));
}

export function removeItem(items: Item[], id: string): Item[] {
  return items.filter((i) => i.id !== id);
}

export function bringToFront(items: Item[], id: string): Item[] {
  const item = items.find((i) => i.id === id);
  return item ? [...items.filter((i) => i.id !== id), item] : items;
}

function validValue(kind: unknown, value: unknown): boolean {
  if (typeof value !== "string") return false;
  if (kind === "text") return value.trim().length > 0 && value.length <= TEXT_MAX;
  if (kind === "sticker") return STICKERS.some((s) => s.id === value);
  if (kind === "emoji") return (EMOJIS as readonly string[]).includes(value);
  if (kind === "card") return CARDS.some((c) => c.id === value);
  return false;
}

function validItem(i: unknown): i is Item {
  if (!i || typeof i !== "object") return false;
  const o = i as Record<string, unknown>;
  return (
    typeof o["id"] === "string" &&
    validValue(o["kind"], o["value"]) &&
    ["x", "y", "rot", "size"].every((k) => Number.isFinite(o[k])) &&
    INKS.some((n) => n.id === o["ink"]) &&
    FONTS.some((f) => f.id === o["font"]) &&
    SLEEVES.some((s) => s.id === o["sleeve"]) &&
    typeof o["flipped"] === "boolean"
  );
}

export function validPages(value: unknown): value is Pages {
  return (
    Array.isArray(value) &&
    value.length === PAGES.length &&
    value.every((p) => Array.isArray(p) && p.every(validItem))
  );
}
