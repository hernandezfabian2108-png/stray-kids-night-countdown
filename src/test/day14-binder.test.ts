import { describe, it, expect } from "vitest";
import {
  CARDS, INKS, PAGES, SIZE_MAX, SIZE_MIN, bringToFront, emptyPages, normRot, placeItem,
  removeItem, updateItem, validPages, type Item,
} from "@/components/days/day14-binder";

const card: Item = { id: "a", kind: "card", value: "han", x: 40, y: 40, rot: 0, size: 1, ink: "negro", font: "mano", sleeve: "cristal", flipped: false };
const text: Item = { ...card, id: "t", kind: "text", value: "Te quiero", sleeve: "ninguna" };

describe("Día 14: librito argollado", () => {
  it("tiene cinco hojas independientes", () => {
    const pages = emptyPages();
    expect(PAGES.length).toBe(5);
    pages[1] = [card];
    expect(pages[0]).toEqual([]);
    expect(pages[1]).toEqual([card]);
  });

  it("ofrece las cuatro tintas pedidas", () => {
    expect(INKS.map((i) => i.name)).toEqual(["Negro suave", "Café", "Rosa pastel", "Rojo vino"]);
  });

  it("incluye una photocard por cada integrante de Stray Kids", () => {
    expect(CARDS.map((c) => c.member)).toEqual(["Bang Chan", "Lee Know", "Changbin", "Hyunjin", "HAN", "Felix", "Seungmin", "I.N"]);
  });

  it("mantiene cada decoración dentro de la hoja", () => {
    const [placed] = placeItem([], { ...card, x: -20, y: 140 });
    expect(placed).toMatchObject({ x: 3, y: 97 });
  });

  it("limita el tamaño y normaliza el giro", () => {
    expect(updateItem([card], "a", { size: 9 })[0]?.size).toBe(SIZE_MAX);
    expect(updateItem([card], "a", { size: 0.01 })[0]?.size).toBe(SIZE_MIN);
    expect(normRot(270)).toBe(-90);
    expect(updateItem([card], "a", { rot: -200 })[0]?.rot).toBe(160);
  });

  it("guarda la photocard en su funda y la voltea", () => {
    const [updated] = updateItem([card], "a", { sleeve: "encaje", flipped: true });
    expect(updated).toMatchObject({ sleeve: "encaje", flipped: true });
  });

  it("quita solo la decoración elegida y puede traerla al frente", () => {
    expect(removeItem([card, text], "a")).toEqual([text]);
    expect(bringToFront([card, text], "a").map((i) => i.id)).toEqual(["t", "a"]);
  });

  it("acepta el librito guardado y rechaza contenido inválido", () => {
    expect(validPages([[card, text], [], [], [], []])).toBe(true);
    expect(validPages([[{ ...card, value: "otra" }], [], [], [], []])).toBe(false);
    expect(validPages([[{ ...text, ink: "azul" }], [], [], [], []])).toBe(false);
    expect(validPages([[{ ...text, value: "   " }], [], [], [], []])).toBe(false);
    expect(validPages([[], [], []])).toBe(false);
  });
});
