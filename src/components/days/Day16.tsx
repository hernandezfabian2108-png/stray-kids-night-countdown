import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { RotateCcw, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import { BRUSH, LETTER_TEXT, MISSION_TEXT, coverage, createGrid, isComplete, paint, type Grid } from "./day16-universe";

type Phase = "intro" | "create" | "finale" | "letter" | "free";

/** Day 16: a mission to fill a dark void with moving nebulae and stars until a letter appears. */
export function Day16() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="u-launch" aria-label="Abrir la misión del universo" onClick={() => setOpen(true)}>
        <Sparkles className="u-launch-icon" strokeWidth={1.6} />
        <span className="u-launch-label">Crear el universo</span>
      </Button>
      {hydrated && open && createPortal(<Universo onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Universo({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [touched, setTouched] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const phaseRef = useRef<Phase>("intro");
  phaseRef.current = phase;

  const complete = useCallback(() => {
    if (phaseRef.current !== "create") return;
    setPhase("finale");
    markDayCompleted(window.localStorage, 16);
  }, []);

  useEffect(() => {
    const cv = canvas.current;
    const root = scene.current;
    if (!cv || !root) return;
    const e = createEngine(cv, root, complete);
    engine.current = e;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { e.dispose(); engine.current = null; document.body.style.overflow = prev; };
  }, [complete]);

  useEffect(() => {
    engine.current?.setFinale(phase === "finale" || phase === "letter");
    if (phase !== "finale") return;
    const t = window.setTimeout(() => setPhase("letter"), 2600);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (phaseRef.current === "letter") setPhase("free"); else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const painting = phase === "create" || phase === "free";
  const onPointer = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!painting) return;
    const down = e.buttons > 0 || e.pointerType !== "mouse";
    if (e.type === "pointerdown") { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); engine.current?.lift(); }
    if (e.pointerType === "mouse" || down) {
      const points = typeof e.nativeEvent.getCoalescedEvents === "function" ? e.nativeEvent.getCoalescedEvents() : [];
      const list = points.length ? points : [e.nativeEvent];
      for (const p of list) engine.current?.stroke(p.clientX, p.clientY, phaseRef.current === "create");
      if (!touched) setTouched(true);
    }
  };
  const restart = () => {
    engine.current?.reset();
    setTouched(false);
    setPhase("intro");
  };

  return (
    <section ref={scene} role="dialog" aria-modal="true" aria-label="Misión: crear el universo" className="u-scene fixed inset-0 z-[60]" data-phase={phase}>
      <canvas
        ref={canvas}
        className="u-canvas"
        aria-label="Lienzo del universo: pasa el dedo o el cursor para llenarlo de nebulosas y estrellas"
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerUp={() => engine.current?.lift()}
        onPointerLeave={() => engine.current?.lift()}
        onPointerCancel={() => engine.current?.lift()}
      />
      <div className="u-vignette" aria-hidden />

      <header className="u-hud">
        {phase === "free" ? (
          <Button variant="native" type="button" className="u-chip" onClick={() => setPhase("letter")}>Ver la carta</Button>
        ) : <span />}
        <Button variant="native" type="button" className="u-icon-btn" aria-label="Salir" onClick={onClose}><X size={20} /></Button>
      </header>

      {phase === "intro" && (
        <div className="u-intro">
          <span className="u-seed" aria-hidden />
          <p className="u-eyebrow">Tu misión</p>
          <h2 className="u-mission">{MISSION_TEXT}</h2>
          <p className="u-sub">Pasa el dedo o el cursor por la oscuridad. Cada trazo despierta nebulosas, polvo de estrellas y constelaciones.</p>
          <Button variant="native" type="button" className="u-start" onClick={() => setPhase("create")} autoFocus>Iniciar misión</Button>
        </div>
      )}
      {phase === "create" && !touched && <p className="u-whisper" aria-live="polite">El vacío te espera. Empieza a dibujar luz.</p>}

      {phase === "letter" && (
        <div className="u-letter-wrap" role="dialog" aria-modal="true" aria-label="Carta">
          <article className="u-letter">
            <svg className="u-letter-stars" viewBox="0 0 220 40" aria-hidden>
              <path d="M20 26 L70 12 L110 22 L150 8 L200 24" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
              {[[20, 26], [70, 12], [110, 22], [150, 8], [200, 24]].map(([x, y], i) => (
                <circle key={i} className="u-node" style={{ animationDelay: `${i * 0.25}s` }} cx={x} cy={y} r={i === 2 ? 3 : 2} fill="currentColor" />
              ))}
            </svg>
            <p className="u-letter-kicker">Misión cumplida</p>
            <p className="u-letter-text">
              {LETTER_TEXT.split(" ").map((w, i) => (
                <span key={i} className="u-word" style={{ animationDelay: `${0.6 + i * 0.11}s` }}>{w} </span>
              ))}
            </p>
            <div className="u-letter-actions">
              <Button variant="native" type="button" className="u-start u-start-soft" onClick={() => setPhase("free")}>Seguir creando</Button>
              <Button variant="native" type="button" className="u-start" onClick={restart}><RotateCcw size={16} aria-hidden /> Crear otro universo</Button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

/* ---------------- canvas engine (browser only) ---------------- */

type Engine = { stroke: (x: number, y: number, count: boolean) => void; lift: () => void; reset: () => void; setFinale: (on: boolean) => void; dispose: () => void };
type Star = { x: number; y: number; vx: number; vy: number; r: number; tone: number; ph: number; tw: number; anchor: boolean; born: number; trail: boolean };
type Link = { a: Star; b: Star; born: number };

const NEB_SCALE = 0.5;
const MAX_STARS = 720;

function createEngine(cv: HTMLCanvasElement, root: HTMLElement, onComplete: () => void): Engine {
  const ctx = cv.getContext("2d")!;
  const neb = document.createElement("canvas");
  const nctx = neb.getContext("2d")!;
  const css = getComputedStyle(root);
  const tok = (n: string, fb: string) => css.getPropertyValue(n).trim() || fb;
  const nebTones = ["--u-violet", "--u-blue", "--u-pink", "--u-magenta", "--u-indigo"].map((n) => tok(n, "0.55 0.2 300"));
  const starTones = ["--u-star", "--u-star-pink", "--u-star-blue", "--u-star-gold"].map((n) => tok(n, "0.98 0.02 280"));
  const space = tok("--u-space", "0.08 0.02 280");
  const col = (lch: string, a: number) => `oklch(${lch} / ${a})`;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Pre-render a soft glow sprite per star tone.
  const sprites = starTones.map((tone) => {
    const s = document.createElement("canvas");
    s.width = s.height = 64;
    const g = s.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, col("1 0 0", 1));
    grad.addColorStop(0.12, col(tone, 1));
    grad.addColorStop(0.35, col(tone, 0.35));
    grad.addColorStop(1, col(tone, 0));
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return s;
  });

  let W = 0, H = 0, dpr = 1;
  let grid: Grid = createGrid();
  let stars: Star[] = [];
  let anchors: Star[] = [];
  let links: Link[] = [];
  let last: { x: number; y: number } | null = null;
  let spawnCount = 0;
  let speed = 1, speedTarget = 1, glow = 0, glowTarget = 0;
  let nextShoot = 0;
  let shoots: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  let raf = 0;
  let lastCheck = 0;

  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const keep = document.createElement("canvas");
    keep.width = neb.width; keep.height = neb.height;
    if (neb.width) keep.getContext("2d")!.drawImage(neb, 0, 0);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    neb.width = Math.max(1, Math.round(w * NEB_SCALE)); neb.height = Math.max(1, Math.round(h * NEB_SCALE));
    if (keep.width) nctx.drawImage(keep, 0, 0, neb.width, neb.height);
    if (W) { const sx = w / W, sy = h / H; for (const s of stars) { s.x *= sx; s.y *= sy; } }
    W = w; H = h;
  };
  resize();

  const rand = (a: number, b: number) => a + Math.random() * (b - a);
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!;

  // Smooth regional hue: nearby strokes share a colour family, so the sky forms distinct violet, blue and pink clouds.
  const regionTone = (x: number, y: number, jitter: number) => {
    const u = x / Math.max(W, 1), v = y / Math.max(H, 1);
    const f = Math.sin(u * 5.1 + v * 1.7) + Math.cos(v * 4.3 - u * 2.2) + Math.sin((u + v) * 2.6);
    const i = Math.floor(((f + 3) / 6) * nebTones.length + jitter);
    return nebTones[((i % nebTones.length) + nebTones.length) % nebTones.length]!;
  };

  function nebulaStamp(x: number, y: number) {
    const R = BRUSH * Math.min(W, H) * NEB_SCALE;
    const nx = x * NEB_SCALE, ny = y * NEB_SCALE;
    nctx.globalCompositeOperation = "source-over";
    for (let k = 0; k < 2; k++) {
      const r = R * rand(0.9, 1.8);
      const ox = nx + rand(-R, R) * 0.7, oy = ny + rand(-R, R) * 0.7;
      const g = nctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      const tone = regionTone(x, y, k === 0 ? 0 : rand(-0.6, 0.6));
      g.addColorStop(0, col(tone, 0.085));
      g.addColorStop(0.55, col(tone, 0.035));
      g.addColorStop(1, col(tone, 0));
      nctx.fillStyle = g;
      nctx.fillRect(ox - r, oy - r, r * 2, r * 2);
    }
    // Dark dust lanes keep depth so the clouds never turn into a flat wash.
    if (Math.random() < 0.35) {
      const r = R * rand(0.3, 0.7);
      const dx = nx + rand(-R, R), dy = ny + rand(-R, R);
      const g = nctx.createRadialGradient(dx, dy, 0, dx, dy, r);
      g.addColorStop(0, col(space, 0.09));
      g.addColorStop(1, col(space, 0));
      nctx.fillStyle = g;
      nctx.fillRect(dx - r, dy - r, r * 2, r * 2);
    }
    // Bright filaments: small additive cores give the clouds glow.
    nctx.globalCompositeOperation = "lighter";
    const r2 = R * rand(0.2, 0.45);
    const cx = nx + rand(-R, R) * 0.5, cy = ny + rand(-R, R) * 0.5;
    const g2 = nctx.createRadialGradient(cx, cy, 0, cx, cy, r2);
    const t2 = regionTone(x, y, rand(-1, 1));
    g2.addColorStop(0, col(t2, 0.045));
    g2.addColorStop(1, col(t2, 0));
    nctx.fillStyle = g2;
    nctx.fillRect(cx - r2, cy - r2, r2 * 2, r2 * 2);
    // Fixed stardust baked into the cloud.
    for (let i = 0; i < 3; i++) {
      nctx.fillStyle = col(pick(starTones), rand(0.25, 0.7));
      nctx.fillRect(nx + rand(-R, R) * 1.2, ny + rand(-R, R) * 1.2, 1, 1);
    }
    nctx.globalCompositeOperation = "source-over";
  }

  function spawn(x: number, y: number) {
    spawnCount++;
    const anchor = spawnCount % 7 === 0;
    const fast = !anchor && Math.random() < 0.05;
    const a = Math.random() * Math.PI * 2;
    const v = anchor ? rand(0.02, 0.08) : fast ? rand(1.2, 2.4) : rand(0.06, 0.45);
    const s: Star = {
      x: x + rand(-30, 30), y: y + rand(-30, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: anchor ? rand(2.4, 3.6) : fast ? rand(1.4, 2) : rand(0.6, 2.1), tone: Math.floor(Math.random() * sprites.length),
      ph: Math.random() * Math.PI * 2, tw: rand(0.6, 2.2), anchor, born: performance.now(), trail: fast,
    };
    stars.push(s);
    if (anchor) {
      const prev = anchors[anchors.length - 1];
      const near = Math.min(W, H) * 0.24;
      if (prev && Math.hypot(prev.x - s.x, prev.y - s.y) < near && links.length < 140) links.push({ a: prev, b: s, born: s.born });
      const other = anchors[anchors.length - 3];
      if (other && Math.random() < 0.35 && Math.hypot(other.x - s.x, other.y - s.y) < near && links.length < 140) links.push({ a: other, b: s, born: s.born });
      anchors.push(s);
    }
    if (stars.length > MAX_STARS) {
      const i = stars.findIndex((st) => !st.anchor);
      if (i >= 0) stars.splice(i, 1);
    }
  }

  const stroke = (x: number, y: number, count: boolean) => {
    const step = BRUSH * Math.min(W, H) * 0.35;
    const from = last ?? { x, y };
    const dist = Math.hypot(x - from.x, y - from.y);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let i = 1; i <= n; i++) {
      const px = from.x + ((x - from.x) * i) / n, py = from.y + ((y - from.y) * i) / n;
      nebulaStamp(px, py);
      if (Math.random() < (reduced ? 0.4 : 0.9)) spawn(px, py);
      paint(grid, px / W, py / H, W / H, 0.18);
    }
    last = { x, y };
    if (count) {
      const now = performance.now();
      if (now - lastCheck > 120) { lastCheck = now; if (isComplete(grid)) onComplete(); }
    }
  };

  const frame = (now: number) => {
    speed += (speedTarget - speed) * 0.02;
    glow += (glowTarget - glow) * 0.02;
    const t = now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = col(space, 1);
    ctx.fillRect(0, 0, W, H);

    // Nebula: a base layer plus a slowly drifting, breathing copy so the clouds feel alive.
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(neb, 0, 0, W, H);
    if (!reduced) {
      const s = 1.04 + Math.sin(t * 0.13) * 0.02;
      const ox = Math.sin(t * 0.07) * 18 - (W * (s - 1)) / 2, oy = Math.cos(t * 0.09) * 14 - (H * (s - 1)) / 2;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.16 + glow * 0.22;
      ctx.drawImage(neb, ox, oy, W * s, H * s);
      ctx.globalAlpha = 1;
    }

    // Constellation lines.
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 0.8;
    for (const l of links) {
      const a = Math.min(1, (now - l.born) / 1400) * (0.26 + glow * 0.2);
      ctx.strokeStyle = col(starTones[0]!, a);
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
    }

    // Stars drift, wrap at the edges and twinkle.
    const mv = reduced ? 0.2 : speed;
    for (const s of stars) {
      s.x += s.vx * mv; s.y += s.vy * mv;
      if (s.x < -20) s.x = W + 20; else if (s.x > W + 20) s.x = -20;
      if (s.y < -20) s.y = H + 20; else if (s.y > H + 20) s.y = -20;
      const age = Math.min(1, (now - s.born) / 600);
      const tw = 0.6 + 0.4 * Math.sin(t * s.tw + s.ph);
      const size = s.r * (5 + glow * 2.5) * (0.6 + 0.4 * age);
      ctx.globalAlpha = Math.min(1, age * tw * (0.85 + glow * 0.3));
      if (s.trail) {
        const sp = Math.hypot(s.vx, s.vy) || 1;
        const g = ctx.createLinearGradient(s.x, s.y, s.x - (s.vx / sp) * 40, s.y - (s.vy / sp) * 40);
        g.addColorStop(0, col(starTones[s.tone]!, 0.8)); g.addColorStop(1, col(starTones[s.tone]!, 0));
        ctx.strokeStyle = g; ctx.lineWidth = s.r;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - (s.vx / sp) * 40, s.y - (s.vy / sp) * 40); ctx.stroke();
      }
      ctx.drawImage(sprites[s.tone]!, s.x - size / 2, s.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;

    // Shooting stars appear once the universe is taking shape.
    if (!reduced && now > nextShoot && coverage(grid) > 0.2) {
      nextShoot = now + rand(2500, 6000);
      const fromLeft = Math.random() < 0.5;
      shoots.push({ x: fromLeft ? rand(-40, W * 0.4) : rand(W * 0.6, W + 40), y: rand(-20, H * 0.4), vx: (fromLeft ? 1 : -1) * rand(7, 11), vy: rand(2.5, 4.5), life: 1 });
    }
    shoots = shoots.filter((sh) => sh.life > 0);
    for (const sh of shoots) {
      sh.x += sh.vx * speed; sh.y += sh.vy * speed; sh.life -= 0.012;
      const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 14, sh.y - sh.vy * 14);
      g.addColorStop(0, col(starTones[0]!, sh.life)); g.addColorStop(1, col(starTones[1]!, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 14, sh.y - sh.vy * 14); ctx.stroke();
    }

    if (glow > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
      g.addColorStop(0, col(nebTones[2]!, 0.12 * glow)); g.addColorStop(1, col(nebTones[0]!, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = "source-over";
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  window.addEventListener("resize", resize);

  return {
    stroke,
    lift: () => { last = null; },
    reset: () => {
      nctx.clearRect(0, 0, neb.width, neb.height);
      stars = []; anchors = []; links = []; shoots = []; grid = createGrid(); last = null; spawnCount = 0;
      speedTarget = 1; glowTarget = 0;
    },
    setFinale: (on) => { speedTarget = on ? 0.22 : 1; glowTarget = on ? 1 : 0; },
    dispose: () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); },
  };
}
