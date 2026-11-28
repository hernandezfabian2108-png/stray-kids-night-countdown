import { forwardRef, useEffect, useImperativeHandle, useRef, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { clampToTree, treeHalfWidth, type DecorationOption, type PlacedDecoration, type Tone } from "./day24-navidad";

export type TreeHandle = { placeFromClient: (option: DecorationOption, x: number, y: number) => boolean; focus: () => void };
type Geometry = { cx: number; top: number; width: number; height: number; bottom: number };
type Props = {
  ornaments: readonly PlacedDecoration[];
  armed: DecorationOption | null;
  selectedId: string | null;
  dragging: boolean;
  radiant: boolean;
  onPlace: (option: DecorationOption, x: number, y: number) => void;
  onMove: (id: string, x: number, y: number) => void;
  onSelect: (id: string | null) => void;
  onRemove: (id: string) => void;
};

type Engine = {
  burst: (x: number, y: number, tone: Tone) => void;
  hover: (x: number, y: number, active: boolean) => void;
  sync: (items: readonly PlacedDecoration[], selected: string | null, isDragging: boolean, isRadiant: boolean) => void;
  dispose: () => void;
};
type Burst = { x: number; y: number; vx: number; vy: number; age: number; tone: Tone; size: number };

const TONES: Tone[] = ["vino", "oro", "rosa", "hielo", "marfil", "verde", "miel"];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const noise = (n: number) => { const x = Math.sin(n * 91.173 + 17.31) * 43758.5453; return x - Math.floor(x); };

/** Canvas tree: all artwork is procedural and all animation lives inside this client-only effect. */
export const TreeCanvas = forwardRef<TreeHandle, Props>(function TreeCanvas(props, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const geometry = useRef<Geometry>({ cx: 0, top: 0, width: 1, height: 1, bottom: 1 });
  const latest = useRef(props);
  latest.current = props;
  const drag = useRef<{ id: string; pointer: number } | null>(null);

  const normalize = (clientX: number, clientY: number, clampResult = true) => {
    const cv = canvas.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const g = geometry.current;
    const rawX = 0.5 + (clientX - r.left - g.cx) / g.width;
    const rawY = (clientY - r.top - g.top) / g.height;
    if (!clampResult && (rawY < 0.02 || rawY > 1.02 || Math.abs(rawX - 0.5) > treeHalfWidth(rawY) + 0.09)) return null;
    return clampToTree(rawX, rawY);
  };

  const place = (option: DecorationOption, clientX: number, clientY: number) => {
    const p = normalize(clientX, clientY, false);
    if (!p) return false;
    latest.current.onPlace(option, p.x, p.y);
    engine.current?.burst(p.x, p.y, option.tone);
    return true;
  };

  useImperativeHandle(ref, () => ({
    placeFromClient: place,
    focus: () => canvas.current?.focus(),
  }));

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const e = createTreeEngine(cv, geometry);
    engine.current = e;
    const ro = new ResizeObserver(() => e.hover(0, 0, false));
    ro.observe(cv);
    return () => { ro.disconnect(); e.dispose(); engine.current = null; };
  }, []);

  useEffect(() => { engine.current?.hover(0, 0, false); }, [props.armed]);
  useEffect(() => {
    engine.current?.sync(props.ornaments, props.selectedId, props.dragging, props.radiant);
  }, [props.ornaments, props.selectedId, props.dragging, props.radiant]);

  const hit = (clientX: number, clientY: number): PlacedDecoration | null => {
    const cv = canvas.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const px = clientX - r.left, py = clientY - r.top;
    const g = geometry.current;
    const items = latest.current.ornaments;
    for (let i = items.length - 1; i >= 0; i--) {
      const d = items[i]!;
      const x = g.cx + (d.x - 0.5) * g.width, y = g.top + d.y * g.height;
      const unit = Math.max(15, Math.min(g.width * 0.068, 34)) * d.scale;
      const rx = d.kind === "cinta" || d.kind === "luz" ? unit * 2.8 : unit;
      const ry = d.kind === "cinta" || d.kind === "luz" ? unit * 0.85 : unit;
      if (Math.abs(px - x) <= rx && Math.abs(py - y) <= ry) return d;
    }
    return null;
  };

  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const item = hit(e.clientX, e.clientY);
    if (item) {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: item.id, pointer: e.pointerId };
      latest.current.onSelect(item.id);
    }
  };
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    const p = normalize(e.clientX, e.clientY);
    if (p) engine.current?.hover(p.x, p.y, true);
    if (drag.current && p) latest.current.onMove(drag.current.id, p.x, p.y);
  };
  const onUp = (e: RPointerEvent<HTMLCanvasElement>) => {
    const moving = drag.current;
    drag.current = null;
    if (moving) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      return;
    }
    if (latest.current.armed) {
      if (place(latest.current.armed, e.clientX, e.clientY)) latest.current.onSelect(null);
    } else if (!hit(e.clientX, e.clientY)) latest.current.onSelect(null);
  };
  const onKey = (e: RKeyboardEvent<HTMLCanvasElement>) => {
    const { armed, ornaments, selectedId, onPlace, onMove, onRemove } = latest.current;
    if ((e.key === "Enter" || e.key === " ") && armed) {
      e.preventDefault();
      const index = ornaments.length;
      const y = 0.18 + ((index * 0.173) % 0.7);
      const p = clampToTree(0.5 + Math.sin(index * 2.399) * treeHalfWidth(y) * 0.55, y);
      onPlace(armed, p.x, p.y);
      engine.current?.burst(p.x, p.y, armed.tone);
    } else if (selectedId && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      onRemove(selectedId);
    } else if (selectedId && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const d = ornaments.find((item) => item.id === selectedId);
      if (!d) return;
      const dx = e.key === "ArrowLeft" ? -0.025 : e.key === "ArrowRight" ? 0.025 : 0;
      const dy = e.key === "ArrowUp" ? -0.025 : e.key === "ArrowDown" ? 0.025 : 0;
      const p = clampToTree(d.x + dx, d.y + dy);
      onMove(d.id, p.x, p.y);
    }
  };

  return <canvas ref={canvas} className="nv-tree-canvas" data-armed={!!props.armed || undefined} data-dragging={props.dragging || undefined}
    role="button" tabIndex={0} aria-label={props.armed ? `Colocar ${props.armed.name} en el árbol` : "Árbol de Navidad decorable. Elige un adorno de una caja."}
    onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; }}
    onPointerLeave={() => { if (!drag.current) engine.current?.hover(0, 0, false); }} onKeyDown={onKey} />;
});

function createTreeEngine(cv: HTMLCanvasElement, geometry: { current: Geometry }): Engine {
  const ctx = cv.getContext("2d")!;
  const css = getComputedStyle(cv);
  const tones = Object.fromEntries(TONES.map((t) => [t, css.getPropertyValue(`--nv-${t}`).trim() || "0.85 0.12 85"])) as Record<Tone, string>;
  const color = (tone: Tone, alpha = 1) => `oklch(${tones[tone]} / ${alpha})`;
  const pine = css.getPropertyValue("--nv-pine").trim() || "0.25 0.07 155";
  const pineLight = css.getPropertyValue("--nv-pine-light").trim() || "0.38 0.09 155";
  const pineDark = css.getPropertyValue("--nv-pine-dark").trim() || "0.14 0.045 160";
  const snowTone = css.getPropertyValue("--nv-snow-tone").trim() || "0.96 0.015 90";
  let w = 1, h = 1, dpr = 1;
  let flakes: { x: number; y: number; r: number; speed: number; drift: number; phase: number }[] = [];
  let needles: { layer: number; side: number; t: number; len: number; lift: number; light: boolean }[] = [];
  const bursts: Burst[] = [];
  const pointer = { x: 0, y: 0, active: false };
  let ornaments: readonly PlacedDecoration[] = [];
  let selectedId: string | null = null;
  let dragging = false;
  let radiant = false;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, cv.clientWidth); h = Math.max(1, cv.clientHeight);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const compact = w < 720;
    const bottomPad = compact ? Math.min(205, h * 0.29) : Math.min(164, h * 0.22);
    const top = Math.max(74, h * 0.1);
    const height = Math.max(260, h - top - bottomPad);
    const width = Math.min(w * (compact ? 0.91 : 0.58), height * 0.82, 650);
    geometry.current = { cx: w * 0.5, top, width, height, bottom: top + height };
    flakes = Array.from({ length: Math.min(110, Math.round(w * h / 9500)) }, (_, i) => ({
      x: noise(i + 4) * w, y: noise(i + 40) * h, r: 0.6 + noise(i + 80) * 1.9,
      speed: 5 + noise(i + 120) * 13, drift: 5 + noise(i + 160) * 14, phase: noise(i + 200) * Math.PI * 2,
    }));
    needles = [];
    for (let layer = 0; layer < 15; layer++) for (let side of [-1, 1]) for (let j = 0; j < 15; j++) {
      needles.push({ layer, side, t: (j + noise(layer * 80 + j)) / 15, len: 5 + noise(layer * 130 + j) * 15, lift: noise(layer * 200 + j) * 8, light: noise(layer * 270 + j) > 0.56 });
    }
  };
  const ro = new ResizeObserver(resize); ro.observe(cv); resize();

  const starPath = (x: number, y: number, outer: number, inner: number, rotation = -Math.PI / 2) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rotation + i * Math.PI / 5, r = i % 2 ? inner : outer;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  const drawOrnament = (d: PlacedDecoration, now: number, g: Geometry) => {
    const x = g.cx + (d.x - 0.5) * g.width, y = g.top + d.y * g.height;
    const unit = Math.max(15, Math.min(g.width * 0.068, 34)) * d.scale;
    const c = color(d.tone), light = color(d.tone, 0.75);
    ctx.save(); ctx.translate(x, y); ctx.rotate(d.rotation * Math.PI / 180);
    if (d.kind === "esfera") {
      const r = unit * 0.63;
      ctx.strokeStyle = `oklch(${tones.oro} / .65)`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -unit * 1.25); ctx.lineTo(0, -r * 0.75); ctx.stroke();
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.05, 0, 0, r * 1.15);
      grad.addColorStop(0, "oklch(0.98 0.02 90)"); grad.addColorStop(0.18, light); grad.addColorStop(0.58, c); grad.addColorStop(1, color(d.tone, 0.72));
      ctx.shadowColor = c; ctx.shadowBlur = 12;
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = `oklch(${tones.oro})`; ctx.fillRect(-r * 0.26, -r - 4, r * 0.52, 6);
      ctx.strokeStyle = "oklch(1 0 0 / .6)"; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-r * 0.12, -r * 0.1, r * 0.67, Math.PI * 1.08, Math.PI * 1.43); ctx.stroke();
    } else if (d.kind === "estrella") {
      ctx.shadowColor = c; ctx.shadowBlur = 18 + Math.sin(now * 0.003) * 5;
      const grad = ctx.createLinearGradient(-unit, -unit, unit, unit); grad.addColorStop(0, "oklch(0.98 0.04 90)"); grad.addColorStop(0.45, c); grad.addColorStop(1, color(d.tone, 0.75));
      ctx.fillStyle = grad; starPath(0, 0, unit * 0.85, unit * 0.38); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = "oklch(1 0 0 / .5)"; ctx.lineWidth = 1; ctx.stroke();
    } else if (d.kind === "lazo") {
      ctx.fillStyle = c; ctx.strokeStyle = light; ctx.lineWidth = 1.2; ctx.shadowColor = c; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.bezierCurveTo(-unit * 0.5, -unit, -unit * 1.25, -unit * 0.7, -unit, 0); ctx.bezierCurveTo(-unit * 0.8, unit * 0.45, -unit * 0.35, unit * 0.25, -2, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.bezierCurveTo(unit * 0.5, -unit, unit * 1.25, -unit * 0.7, unit, 0); ctx.bezierCurveTo(unit * 0.8, unit * 0.45, unit * 0.35, unit * 0.25, 2, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-unit * 0.18, unit * 0.15); ctx.lineTo(-unit * 0.55, unit * 1.12); ctx.lineTo(-unit * 0.05, unit * 0.86); ctx.lineTo(unit * 0.18, unit * 1.14); ctx.lineTo(unit * 0.25, unit * 0.15); ctx.fill();
      ctx.fillStyle = light; ctx.fillRect(-unit * 0.22, -unit * 0.18, unit * 0.44, unit * 0.42);
    } else if (d.kind === "luz") {
      const span = Math.min(g.width * treeHalfWidth(d.y) * 1.35, unit * 5.6);
      ctx.strokeStyle = "oklch(0.16 0.04 150 / .85)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-span / 2, -unit * 0.25); ctx.quadraticCurveTo(0, unit * 0.8, span / 2, -unit * 0.25); ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const t = i / 6, bx = -span / 2 + span * t, by = -unit * 0.25 + Math.sin(t * Math.PI) * unit * 0.7;
        const pulse = 0.72 + 0.28 * Math.sin(now * 0.003 + i * 1.7 + d.x * 9);
        const glow = ctx.createRadialGradient(bx, by + 4, 0, bx, by + 4, unit * 0.65);
        glow.addColorStop(0, color(d.tone, pulse)); glow.addColorStop(0.18, color(d.tone, pulse * 0.8)); glow.addColorStop(1, color(d.tone, 0));
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(bx, by + 4, unit * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = color(d.tone, pulse); ctx.beginPath(); ctx.ellipse(bx, by + 4, unit * 0.11, unit * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    } else {
      const span = Math.min(g.width * treeHalfWidth(d.y) * 1.65, unit * 6.4);
      ctx.strokeStyle = c; ctx.lineWidth = unit * 0.18; ctx.lineCap = "round"; ctx.shadowColor = c; ctx.shadowBlur = 9;
      ctx.beginPath(); ctx.moveTo(-span / 2, -unit * 0.1); ctx.bezierCurveTo(-span * 0.25, unit * 0.8, span * 0.15, -unit * 0.6, span / 2, unit * 0.18); ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = light; ctx.lineWidth = unit * 0.035;
      ctx.beginPath(); ctx.moveTo(-span / 2, -unit * 0.18); ctx.bezierCurveTo(-span * 0.25, unit * 0.68, span * 0.15, -unit * 0.68, span / 2, unit * 0.1); ctx.stroke();
    }
    if (selectedId === d.id) {
      ctx.shadowBlur = 0; ctx.strokeStyle = "oklch(0.98 0.03 90 / .9)"; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.ellipse(0, 0, d.kind === "cinta" || d.kind === "luz" ? unit * 2.9 : unit * 1.12, unit * 1.25, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  };

  let raf = 0, last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const g = geometry.current;
    ctx.clearRect(0, 0, w, h);

    // Soft floating snow and distant points of warm light.
    for (const f of flakes) {
      f.y += f.speed * dt; f.x += Math.sin(now * 0.00045 + f.phase) * f.drift * dt;
      if (f.y > h + 5) { f.y = -5; f.x = noise(f.phase + now) * w; }
      const a = 0.18 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.001 + f.phase));
      ctx.fillStyle = `oklch(${snowTone} / ${a})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }

    const ground = ctx.createRadialGradient(g.cx, g.bottom, 0, g.cx, g.bottom, g.width * 0.72);
    ground.addColorStop(0, `oklch(${snowTone} / ${radiant ? 0.2 : 0.11})`); ground.addColorStop(1, `oklch(${snowTone} / 0)`);
    ctx.fillStyle = ground; ctx.beginPath(); ctx.ellipse(g.cx, g.bottom + 8, g.width * 0.72, 38, 0, 0, Math.PI * 2); ctx.fill();

    const sway = Math.sin(now * 0.00055) * 0.006 + (pointer.active ? (pointer.x - 0.5) * 0.008 : 0);
    ctx.save(); ctx.translate(g.cx, g.bottom); ctx.rotate(sway); ctx.translate(-g.cx, -g.bottom);
    ctx.fillStyle = "oklch(0.26 0.07 55)"; ctx.fillRect(g.cx - g.width * 0.035, g.bottom - g.height * 0.12, g.width * 0.07, g.height * 0.13);

    for (let layer = 0; layer < 15; layer++) {
      const t = layer / 14, yy = g.top + t * g.height * 0.88;
      const half = g.width * (0.055 + 0.43 * Math.pow(t, 0.82));
      const bh = g.height * (0.13 + t * 0.045);
      const grad = ctx.createLinearGradient(g.cx - half, yy, g.cx + half, yy + bh * 0.3);
      grad.addColorStop(0, `oklch(${pineDark})`); grad.addColorStop(0.43, `oklch(${pineLight})`); grad.addColorStop(0.68, `oklch(${pine})`); grad.addColorStop(1, `oklch(${pineDark})`);
      ctx.fillStyle = grad; ctx.shadowColor = "oklch(0.04 0.02 160 / .35)"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(g.cx, yy - bh * 0.63);
      ctx.bezierCurveTo(g.cx - half * 0.25, yy - bh * 0.15, g.cx - half * 0.72, yy + bh * 0.12, g.cx - half, yy + bh * 0.42);
      ctx.quadraticCurveTo(g.cx - half * 0.72, yy + bh * 0.35, g.cx - half * 0.8, yy + bh * 0.62);
      ctx.quadraticCurveTo(g.cx - half * 0.35, yy + bh * 0.5, g.cx, yy + bh * 0.76);
      ctx.quadraticCurveTo(g.cx + half * 0.35, yy + bh * 0.5, g.cx + half * 0.8, yy + bh * 0.62);
      ctx.quadraticCurveTo(g.cx + half * 0.72, yy + bh * 0.35, g.cx + half, yy + bh * 0.42);
      ctx.bezierCurveTo(g.cx + half * 0.72, yy + bh * 0.12, g.cx + half * 0.25, yy - bh * 0.15, g.cx, yy - bh * 0.63);
      ctx.fill(); ctx.shadowBlur = 0;
      for (const n of needles) if (n.layer === layer) {
        const nx = g.cx + n.side * half * n.t, ny = yy + bh * (0.05 + n.t * 0.35);
        ctx.strokeStyle = `oklch(${n.light ? pineLight : pine} / ${0.35 + n.t * 0.35})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + n.side * n.len, ny + n.len * 0.25 - n.lift); ctx.stroke();
      }
    }
    ctx.restore();

    for (const d of ornaments) drawOrnament(d, now, g);

    if (pointer.active) {
      const px = g.cx + (pointer.x - 0.5) * g.width, py = g.top + pointer.y * g.height;
      const halo = ctx.createRadialGradient(px, py, 0, px, py, 55);
      halo.addColorStop(0, `oklch(${tones.miel} / ${dragging ? 0.2 : 0.1})`); halo.addColorStop(1, `oklch(${tones.miel} / 0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, 55, 0, Math.PI * 2); ctx.fill();
    }

    ctx.globalCompositeOperation = "lighter";
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i]!; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.025 * dt;
      if (p.age > 1.25) { bursts.splice(i, 1); continue; }
      const x = g.cx + (p.x - 0.5) * g.width, y = g.top + p.y * g.height;
      ctx.fillStyle = color(p.tone, (1 - p.age / 1.25) * 0.85); starPath(x, y, p.size, p.size * 0.25, now * 0.002 + i); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);

  return {
    burst(x, y, tone) {
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2 + noise(i) * 0.3, speed = 0.025 + noise(i + 30) * 0.065;
        bursts.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.025, age: 0, tone, size: 1.5 + noise(i + 50) * 3.5 });
      }
    },
    hover(x, y, active) { pointer.x = x; pointer.y = y; pointer.active = active; },
    sync(items, selected, isDragging, isRadiant) {
      ornaments = items; selectedId = selected; dragging = isDragging; radiant = isRadiant;
    },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); },
  };
}
