import { describe, expect, it } from "vitest";
import { POEMS } from "@/components/days/day15-poems";
import {
  BOOKS, ROWS_PER_PAGE, SHELVES, allRead, emptyProgress, markOpened, markRead, pageRows, paginate, parseProgress,
} from "@/components/days/day15-biblioteca";

const TITLES = [
  "El arte que mereces", "Un beso al despertar", "Mil soles infinitos", "Aquí va, voy a tratar de rimar",
  "Esto es algo sencillo", "Yo soy tu poeta", "Más que el Cosmos", "TE AMO IN ALL LES LANGUES", "BRIGHTER THAN THE SUN",
  "LA ESTRUCTURA DE LO IMPOSIBLE", "Siempre tú", "¿QUÉ SERÍA DE ESTE POETA SIN TI?", "Tu forma de pensar",
  "EL ARTE SE QUEDA CORTO", "TE REGALARÍA MIS OJOS", "DONDE NACEN LOS SUEÑOS",
];

describe("Day 15 library", () => {
  it("holds exactly the 16 poems of ARTE AL ARTE, in order, with roman numerals", () => {
    expect(POEMS.map((p) => p.title)).toEqual(TITLES);
    expect(POEMS.map((p) => p.numeral)).toEqual(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"]);
  });

  it("keeps the full text from the PDF: first and last verses and no footer page numbers", () => {
    expect(POEMS[0]!.stanzas[0]![0]).toBe("Amo que esto sea tan real,");
    expect(POEMS[0]!.stanzas.at(-1)!.at(-1)).toBe("el arte merece arte, y por eso te lo dedico a ti.");
    expect(POEMS[15]!.stanzas.at(-1)!.at(-1)).toBe("a mí me encanta el arte de soñarte sin fin.");
    expect(POEMS.reduce((n, p) => n + p.stanzas.flat().length, 0)).toBe(795);
    const verses = POEMS.flatMap((p) => p.stanzas.flat());
    expect(verses.some((v) => /^(Página\s*)?\d+$/.test(v.trim()))).toBe(false);
  });

  it("gives every poem its own book and puts all 16 on the shelves exactly once", () => {
    expect(BOOKS).toHaveLength(16);
    const onShelves = SHELVES.flat().flatMap((s) => ("book" in s ? [s.book] : []));
    expect([...onShelves].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
    expect(new Set(BOOKS.map((b) => b.emblem)).size).toBe(16);
  });

  it("splits long poems into pages without losing, reordering or overfilling verses", () => {
    for (const poem of POEMS) {
      const pages = paginate(poem);
      expect(pages.flatMap((p) => p.verses.map((v) => v.text))).toEqual(poem.stanzas.flat());
      expect(pages[0]!.first).toBe(true);
      expect(pages.at(-1)!.last).toBe(true);
      for (const page of pages) expect(pageRows(page)).toBeLessThanOrEqual(ROWS_PER_PAGE);
    }
    expect(paginate(POEMS[15]!).length).toBeGreaterThan(5);
  });

  it("counts a book as read once, and opening alone does not count as read", () => {
    let p = markOpened(emptyProgress(), 3);
    expect(p.read).toEqual([]);
    p = markRead(markRead(p, 3), 3);
    expect(p.read).toEqual([3]);
    expect(allRead(p)).toBe(false);
    for (let i = 0; i < 16; i++) p = markRead(p, i);
    expect(allRead(p)).toBe(true);
  });

  it("ignores corrupt saved progress", () => {
    expect(parseProgress("{nope")).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ opened: [1, 99], read: [] }))).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ opened: [], read: [2] }))).toEqual({ opened: [2], read: [2] });
  });
});
