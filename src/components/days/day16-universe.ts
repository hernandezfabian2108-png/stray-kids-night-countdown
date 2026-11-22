/** Day 16 rules: an invisible grid tracks how much of the dark canvas her strokes have filled. */

export const GRID_COLS = 24;
export const GRID_ROWS = 16;
/** Share of the screen that must be filled before the finale starts. */
export const COVER_THRESHOLD = 0.7;
/** Paint a cell needs before it counts as filled. */
export const CELL_FULL = 1;
/** Brush radius as a share of the screen's shorter side. */
export const BRUSH = 0.09;

export const LETTER_TEXT = "Así como llenaste de color mi mundo, me hiciste conocer colores que ni siquiera sabía que existían";
export const MISSION_TEXT = "Llena el vacío y crea el universo";

export type Grid = { cols: number; rows: number; cells: Float32Array };

export const createGrid = (cols = GRID_COLS, rows = GRID_ROWS): Grid => ({ cols, rows, cells: new Float32Array(cols * rows) });

/**
 * Adds paint around a point given in screen fractions (0..1). `aspect` is width / height so the brush stays round.
 * Paint fades from the centre to the brush edge and each cell is capped at full.
 */
export function paint(grid: Grid, x: number, y: number, aspect: number, strength = 0.35): void {
  const { cols, rows, cells } = grid;
  const shorter = Math.min(aspect, 1);
  const rx = (BRUSH * (aspect >= 1 ? 1 / aspect : 1)) / Math.max(shorter, 1e-6) * shorter;
  const ry = BRUSH * (aspect >= 1 ? 1 : aspect);
  const c0 = Math.max(0, Math.floor((x - rx) * cols));
  const c1 = Math.min(cols - 1, Math.floor((x + rx) * cols));
  const r0 = Math.max(0, Math.floor((y - ry) * rows));
  const r1 = Math.min(rows - 1, Math.floor((y + ry) * rows));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const dx = ((c + 0.5) / cols - x) / rx;
      const dy = ((r + 0.5) / rows - y) / ry;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) continue;
      const i = r * cols + c;
      cells[i] = Math.min(CELL_FULL, (cells[i] ?? 0) + strength * (1 - d * 0.6));
    }
  }
}

/** Share of cells that are full (0..1). */
export function coverage(grid: Grid): number {
  let full = 0;
  for (const v of grid.cells) if (v >= CELL_FULL) full++;
  return full / grid.cells.length;
}

export const isComplete = (grid: Grid) => coverage(grid) >= COVER_THRESHOLD;
