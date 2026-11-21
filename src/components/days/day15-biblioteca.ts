import { POEMS, type Poem } from "./day15-poems";

/** Day 15 library rules: one book per poem, how each looks on the shelf, how poems split into pages, and read progress. */
export const STORAGE_KEY = "skz-day15-biblioteca-v1";
export const BOOK_COUNT = POEMS.length;

export type Cover = "vino" | "medianoche" | "esmeralda" | "dorado" | "marfil" | "rosa" | "violeta" | "terracota" | "zafiro" | "cuero";
export type Emblem =
  | "marco" | "corazon" | "sol" | "pluma" | "estrella" | "corona" | "planeta" | "rosa"
  | "espada" | "pincel" | "llave" | "nota" | "destello" | "paleta" | "ojo" | "luna";
export type Tooling = "bandas" | "rombos" | "floral" | "lisa";

export type Book = {
  id: number;
  poem: Poem;
  cover: Cover;
  ribbon: Cover;
  emblem: Emblem;
  tooling: Tooling;
  /** Height relative to the shelf (0..1) and width relative to a standard spine. */
  height: number;
  width: number;
  /** Degrees; positive leans right onto its neighbour. */
  lean: number;
};

const LOOKS: Omit<Book, "id" | "poem">[] = [
  { cover: "vino", ribbon: "dorado", emblem: "marco", tooling: "floral", height: 0.92, width: 1.05, lean: 0 },
  { cover: "rosa", ribbon: "vino", emblem: "corazon", tooling: "bandas", height: 0.84, width: 0.95, lean: 0 },
  { cover: "dorado", ribbon: "terracota", emblem: "sol", tooling: "rombos", height: 0.96, width: 1.1, lean: 0 },
  { cover: "medianoche", ribbon: "rosa", emblem: "pluma", tooling: "bandas", height: 0.88, width: 1, lean: 7 },
  { cover: "esmeralda", ribbon: "dorado", emblem: "estrella", tooling: "lisa", height: 0.9, width: 0.95, lean: 0 },
  { cover: "violeta", ribbon: "marfil", emblem: "corona", tooling: "floral", height: 0.97, width: 1.1, lean: 0 },
  { cover: "zafiro", ribbon: "dorado", emblem: "planeta", tooling: "rombos", height: 0.86, width: 1, lean: 0 },
  { cover: "marfil", ribbon: "vino", emblem: "rosa", tooling: "floral", height: 0.92, width: 1.05, lean: -6 },
  { cover: "terracota", ribbon: "dorado", emblem: "espada", tooling: "bandas", height: 0.95, width: 1.05, lean: 6 },
  { cover: "cuero", ribbon: "esmeralda", emblem: "pincel", tooling: "rombos", height: 0.88, width: 1.1, lean: 0 },
  { cover: "vino", ribbon: "marfil", emblem: "llave", tooling: "lisa", height: 0.97, width: 1.2, lean: 0 },
  { cover: "medianoche", ribbon: "dorado", emblem: "nota", tooling: "floral", height: 0.94, width: 1.2, lean: 0 },
  { cover: "esmeralda", ribbon: "rosa", emblem: "destello", tooling: "bandas", height: 0.87, width: 1, lean: 0 },
  { cover: "rosa", ribbon: "violeta", emblem: "paleta", tooling: "rombos", height: 0.9, width: 1, lean: -7 },
  { cover: "zafiro", ribbon: "marfil", emblem: "ojo", tooling: "floral", height: 0.93, width: 1.05, lean: 0 },
  { cover: "violeta", ribbon: "dorado", emblem: "luna", tooling: "bandas", height: 0.98, width: 1.2, lean: 0 },
];

export const BOOKS: Book[] = POEMS.map((poem, i) => ({ id: i, poem, ...(LOOKS[i] ?? LOOKS[0]!) }));

/** What sits on each of the four shelves, left to right: a poem book (by index) or a decoration. */
export type Prop = "rosa" | "vela" | "tetera" | "reloj" | "pila" | "globo" | "relleno";
export type Slot = { book: number } | { prop: Prop };
const b = (book: number): Slot => ({ book });
const p = (prop: Prop): Slot => ({ prop });
export const SHELVES: Slot[][] = [
  [p("relleno"), b(0), b(1), b(2), p("rosa"), b(3), p("relleno")],
  [p("pila"), b(4), b(5), p("relleno"), b(6), b(7), p("vela")],
  [p("reloj"), b(8), b(9), b(10), p("relleno"), b(11), p("relleno")],
  [p("relleno"), b(12), b(13), p("tetera"), b(14), b(15), p("globo")],
];

/* ---------------- pages ---------------- */

/** A page holds this many text rows; a wrapped verse uses more than one row, a stanza gap uses part of one. */
export const ROWS_PER_PAGE = 19;
export const CHARS_PER_ROW = 46;
export const TITLE_ROWS = 3.4;
export const STANZA_GAP = 0.6;
export const SEAL_ROWS = 3.6;

export type Verse = { text: string; stanzaStart: boolean };
export type PoemPage = { verses: Verse[]; first: boolean; last: boolean };

export const rowsFor = (text: string) => Math.max(1, Math.ceil(text.length / CHARS_PER_ROW));

/** Splits a poem into book pages without cutting a verse; the title opens page one and the seal closes the last. */
export function paginate(poem: Poem): PoemPage[] {
  const pages: PoemPage[] = [];
  let verses: Verse[] = [];
  let used = TITLE_ROWS;
  poem.stanzas.forEach((stanza, si) => {
    stanza.forEach((text, li) => {
      const stanzaStart = li === 0 && si > 0;
      const gap = stanzaStart && verses.length > 0 ? STANZA_GAP : 0;
      const need = rowsFor(text) + gap;
      if (used + need > ROWS_PER_PAGE && verses.length > 0) {
        pages.push({ verses, first: pages.length === 0, last: false });
        verses = [];
        used = 0;
      }
      used += verses.length === 0 ? rowsFor(text) : need;
      verses.push({ text, stanzaStart });
    });
  });
  // The closing seal needs room under the last verse; otherwise it gets a page of its own.
  if (used + SEAL_ROWS > ROWS_PER_PAGE) {
    pages.push({ verses, first: pages.length === 0, last: false });
    verses = [];
  }
  pages.push({ verses, first: pages.length === 0, last: true });
  return pages;
}

/** Rows a page actually uses, so layout can trust the budget. */
export function pageRows(page: PoemPage): number {
  let rows = page.first ? TITLE_ROWS : 0;
  page.verses.forEach((v, i) => { rows += rowsFor(v.text) + (v.stanzaStart && i > 0 ? STANZA_GAP : 0); });
  return rows + (page.last ? SEAL_ROWS : 0);
}

/* ---------------- progress ---------------- */

export type Progress = { opened: number[]; read: number[] };
export const emptyProgress = (): Progress => ({ opened: [], read: [] });

const validIds = (v: unknown): v is number[] =>
  Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 0 && n < BOOK_COUNT);

export function parseProgress(raw: string | null): Progress {
  try {
    const data: unknown = raw ? JSON.parse(raw) : null;
    if (data && typeof data === "object") {
      const { opened, read } = data as Record<string, unknown>;
      if (validIds(opened) && validIds(read)) {
        const readSet = [...new Set(read)].sort((x, y) => x - y);
        return { opened: [...new Set([...opened, ...readSet])].sort((x, y) => x - y), read: readSet };
      }
    }
  } catch { /* fall back to a fresh library */ }
  return emptyProgress();
}

const add = (list: number[], id: number) => (list.includes(id) ? list : [...list, id].sort((x, y) => x - y));
export const markOpened = (p: Progress, id: number): Progress => ({ ...p, opened: add(p.opened, id) });
export const markRead = (p: Progress, id: number): Progress => ({ opened: add(p.opened, id), read: add(p.read, id) });
export const allRead = (p: Progress) => p.read.length === BOOK_COUNT;
