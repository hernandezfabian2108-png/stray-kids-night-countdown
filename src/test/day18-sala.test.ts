import { describe, expect, it } from "vitest";
import { BODIES, FINAL_LETTER, allVisited, bodyPosition, focusFraming, overviewDistance, stepBody, type BodyId } from "@/components/days/day18-sala";

describe("día 18 sala de astronomía", () => {
  it("incluye TON 618, el Sol, Saturno y Sirio, más una estrella de neutrones", () => {
    expect(BODIES.map((b) => b.id)).toEqual(["sol", "saturno", "sirio", "pulsar", "ton618"]);
  });

  it("cada cuerpo tiene su explicación y su comparación contigo", () => {
    for (const b of BODIES) {
      expect(b.what.length).toBeGreaterThan(150);
      expect(b.compare.length).toBeGreaterThan(120);
    }
  });

  it("el recorrido se completa solo cuando se visitaron los cinco", () => {
    const some = new Set<BodyId>(["sol", "saturno", "sirio", "pulsar"]);
    expect(allVisited(some)).toBe(false);
    some.add("ton618");
    expect(allVisited(some)).toBe(true);
  });

  it("siguiente y anterior dan la vuelta", () => {
    expect(stepBody("ton618", 1)).toBe("sol");
    expect(stepBody("sol", -1)).toBe("ton618");
  });

  it("en pantallas altas los cuerpos se ordenan en columna y en anchas en fila", () => {
    const sol = BODIES[0]!;
    const ton = BODIES[4]!;
    const wideSpan = Math.abs(bodyPosition(ton, 16 / 9)[0] - bodyPosition(sol, 16 / 9)[0]);
    const tallSpan = Math.abs(bodyPosition(ton, 390 / 844)[1] - bodyPosition(sol, 390 / 844)[1]);
    expect(wideSpan).toBeGreaterThan(15);
    expect(tallSpan).toBeGreaterThan(15);
  });

  it("al enfocar, el cuerpo cabe en su mitad de pantalla", () => {
    const fov = 45;
    const t = Math.tan((fov * Math.PI) / 360);
    const wide = focusFraming(3.7, fov, 16 / 9);
    expect(3.7 / (wide.distance * t)).toBeLessThanOrEqual(0.72 + 1e-9);
    expect(wide.ndcX).toBeLessThan(0);
    const tall = focusFraming(3.7, fov, 390 / 844);
    expect(3.7 / (tall.distance * t * (390 / 844))).toBeLessThanOrEqual(0.86 + 1e-9);
    expect(tall.ndcY).toBeGreaterThan(0);
  });

  it("la vista general es más lejana que cualquier enfoque", () => {
    expect(overviewDistance(45, 16 / 9)).toBeGreaterThan(focusFraming(3.7, 45, 16 / 9).distance);
    expect(overviewDistance(45, 390 / 844)).toBeGreaterThan(focusFraming(3.7, 45, 390 / 844).distance);
  });

  it("la carta final es exacta", () => {
    expect(FINAL_LETTER).toBe(
      "Desde que te conocí eras tan única que cuando buscaba con qué compararte solo pensaba en la astronomía. Gracias por convertirme en entendedor, amante del arte y poeta de tu ser.",
    );
  });
});
