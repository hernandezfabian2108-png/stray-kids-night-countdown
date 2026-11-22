import { describe, expect, it } from "vitest";
import { ARTWORKS, FINAL_INDEX, FINAL_MESSAGE, STOPS, clampStop, neighbor, pose } from "@/components/days/day17-galeria";

describe("día 17 galería", () => {
  it("cuelga las obras pedidas: Mona Lisa, La Noche Estrellada, El Beso y La Joven de la Perla", () => {
    const titles = ARTWORKS.map((a) => a.title);
    expect(titles).toEqual(expect.arrayContaining(["La Gioconda", "La noche estrellada", "El beso", "La joven de la perla"]));
  });

  it("cada obra tiene sus dos textos: la esencia y el reflejo", () => {
    for (const a of ARTWORKS) {
      expect(a.essence.length).toBeGreaterThan(120);
      expect(a.reflection.length).toBeGreaterThan(80);
    }
  });

  it("el marco blanco es la última parada del recorrido", () => {
    expect(STOPS).toBe(ARTWORKS.length + 1);
    expect(FINAL_INDEX).toBe(STOPS - 1);
    expect(clampStop(99)).toBe(FINAL_INDEX);
    expect(clampStop(-3)).toBe(0);
  });

  it("anterior y siguiente en la vista de una obra recorren solo las pinturas", () => {
    expect(neighbor(0, -1)).toBe(ARTWORKS.length - 1);
    expect(neighbor(ARTWORKS.length - 1, 1)).toBe(0);
  });

  it("la obra centrada mira de frente y las lejanas se apagan", () => {
    expect(pose(0)).toEqual({ rotate: -0, scale: 1, dim: 0, lift: 0 });
    expect(pose(3).dim).toBe(1);
  });

  it("el mensaje final es exacto", () => {
    expect(FINAL_MESSAGE).toBe(
      "Aquí no verás una obra porque tú ya eres la obra. Cada textura, color y emoción en este museo es solo el reflejo de tu existencia. Al arte se le da arte.",
    );
  });
});
