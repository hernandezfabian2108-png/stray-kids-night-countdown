import { describe, expect, it } from "vitest";
import { COVER_THRESHOLD, LETTER_TEXT, MISSION_TEXT, createGrid, coverage, isComplete, paint } from "@/components/days/day16-universe";

const sweep = (grid: ReturnType<typeof createGrid>, rowsTo: number, aspect = 1.6) => {
  for (let pass = 0; pass < 4; pass++)
    for (let y = 0; y <= rowsTo; y += 0.03) for (let x = 0; x <= 1; x += 0.02) paint(grid, x, y, aspect);
};

describe("Day 16 universe", () => {
  it("starts completely dark", () => {
    expect(coverage(createGrid())).toBe(0);
  });

  it("a single touch fills only a small part of the screen", () => {
    const g = createGrid();
    for (let i = 0; i < 10; i++) paint(g, 0.5, 0.5, 1.6);
    expect(coverage(g)).toBeGreaterThan(0);
    expect(coverage(g)).toBeLessThan(0.05);
  });

  it("does not finish when only half the screen is filled", () => {
    const g = createGrid();
    sweep(g, 0.45);
    expect(coverage(g)).toBeLessThan(COVER_THRESHOLD);
    expect(isComplete(g)).toBe(false);
  });

  it("finishes once about 70% of the screen is filled, on wide and tall screens", () => {
    expect(COVER_THRESHOLD).toBe(0.7);
    for (const aspect of [1.6, 0.46]) {
      const g = createGrid();
      sweep(g, 0.8, aspect);
      expect(isComplete(g)).toBe(true);
    }
  });

  it("keeps the mission and letter wording", () => {
    expect(MISSION_TEXT).toBe("Llena el vacío y crea el universo");
    expect(LETTER_TEXT).toBe("Así como llenaste de color mi mundo, me hiciste conocer colores que ni siquiera sabía que existían");
  });
});
