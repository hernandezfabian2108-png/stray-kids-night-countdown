import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import { FINAL_LETTER, JARS, SWARM_PER_JAR, allOpened, canReadFinal, pointerForce, spiralLaunch, type Jar, type JarId } from "./day19-luciernagas";

/** Día 19: un prado nocturno con cinco frascos de luciérnagas que se liberan y siguen el dedo. */
export function Day19() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="ff-launch" aria-label="Abrir el prado de luciérnagas" onClick={() => setOpen(true)}>
        <span className="ff-launch-dot" aria-hidden />
        <span className="ff-launch-label">Ir al prado</span>
      </Button>
      {hydrated && open && createPortal(<Prado onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Prado({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [opened, setOpened] = useState<Set<JarId>>(() => new Set());
  const [card, setCard] = useState<Jar | null>(null);
  const [played, setPlayed] = useState(0);
  const [letter, setLetter] = useState(false);
  const playedRef = useRef(0);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const e = createEngine(cv, (d) => {
      playedRef.current += d;
      setPlayed(Math.round(playedRef.current / 50) * 50);
    });
    engine.current = e;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { e.dispose(); engine.current = null; document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (letter) setLetter(false); else if (card) setCard(null); else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [letter, card, onClose]);

  useEffect(() => { engine.current?.setRadiant(letter); }, [letter]);

  const openJar = useCallback((jar: Jar, el: HTMLElement) => {
    if (opened.has(jar.id)) { setCard(jar); return; }
    const r = el.getBoundingClientRect();
    window.setTimeout(() => engine.current?.release(r.left + r.width / 2, r.top + r.height * 0.22, jar.tone), 380);
    setOpened((s) => new Set(s).add(jar.id));
    setCard(jar);
  }, [opened]);

  const onPointer = (e: RPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" && e.type === "pointermove" && e.buttons === 0 && e.pressure === 0) return;
    engine.current?.point(e.clientX, e.clientY);
  };

  const all = allOpened(opened);
  const ready = canReadFinal(opened, played);
  const openLetter = () => { setCard(null); setLetter(true); markDayCompleted(window.localStorage, 19); };

  return (
    <section role="dialog" aria-modal="true" aria-label="Prado de luciérnagas" className="ff-scene fixed inset-0 z-[60]"
      data-all={all || undefined} data-letter={letter || undefined}
      onPointerMove={onPointer} onPointerDown={onPointer}
      onPointerLeave={() => engine.current?.leave()} onPointerUp={(e) => { if (e.pointerType !== "mouse") engine.current?.leave(); }}>
      <div className="ff-sky" aria-hidden />
      <div className="ff-moon" aria-hidden />
      <svg className="ff-hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden>
        <path className="ff-hill-far" d="M0 170 C180 110 330 150 480 120 C650 85 820 150 980 115 C1080 95 1150 120 1200 110 V300 H0Z" />
        <path className="ff-hill-near" d="M0 220 C200 180 380 210 600 190 C820 170 1000 215 1200 185 V300 H0Z" />
      </svg>
      <canvas ref={canvas} className="ff-canvas" aria-hidden />

      <div className="ff-meadow">
        {JARS.map((jar, i) => (
          <JarButton key={jar.id} jar={jar} index={i} open={opened.has(jar.id)} onOpen={openJar} />
        ))}
      </div>

      <header className="ff-hud">
        <p className="ff-count" aria-live="polite">{opened.size} de {JARS.length} frascos abiertos</p>
        <Button variant="native" type="button" className="ff-icon-btn" aria-label="Salir" onClick={onClose}><X size={20} /></Button>
      </header>

      {opened.size === 0 && !card && <p className="ff-hint">Toca un frasco para destapar su luz</p>}
      {all && !ready && !card && !letter && <p className="ff-hint">Mueve el cursor o desliza el dedo entre las luciérnagas</p>}

      {ready && !letter && (
        <Button variant="native" type="button" className="ff-final-btn" onClick={openLetter}>Leer mensaje final</Button>
      )}

      {card && !letter && (
        <div className="ff-card-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) setCard(null); }}>
          <article className="ff-card" style={{ "--tone": `var(${card.tone})` } as CSSProperties} aria-live="polite">
            <span className="ff-card-dot" aria-hidden />
            <p className="ff-card-kicker">{card.name}</p>
            <p className="ff-card-text">{card.phrase}</p>
            <Button variant="native" type="button" className="ff-soft-btn" onClick={() => setCard(null)} autoFocus>Seguir en el prado</Button>
          </article>
        </div>
      )}

      {letter && (
        <div className="ff-letter-wrap" role="dialog" aria-modal="true" aria-label="Mensaje final">
          <article className="ff-letter">
            <p className="ff-card-kicker">Para ti</p>
            <p className="ff-letter-text">
              {FINAL_LETTER.split(" ").map((w, i) => (
                <span key={i} className="ff-word" style={{ animationDelay: `${0.4 + i * 0.09}s` }}>{w} </span>
              ))}
            </p>
            <Button variant="native" type="button" className="ff-soft-btn" onClick={() => setLetter(false)}>Volver al prado</Button>
          </article>
        </div>
      )}
    </section>
  );
}

function JarButton({ jar, index, open, onOpen }: { jar: Jar; index: number; open: boolean; onOpen: (j: Jar, el: HTMLElement) => void }) {
  const style = { "--x": `${jar.x * 100}%`, "--lift": jar.lift, "--tilt": `${jar.tilt}deg`, "--tone": `var(${jar.tone})`, "--delay": `${index * -1.3}s` } as CSSProperties;
  const gid = `ff-glass-${jar.id}`;
  return (
    <Button variant="native" type="button" className="ff-jar" data-open={open || undefined} style={style}
      aria-label={open ? `${jar.name}: volver a leer su frase` : `Destapar el frasco de ${jar.name.toLowerCase()}`}
      onClick={(e) => onOpen(jar, e.currentTarget)}>
      <span className="ff-jar-halo" aria-hidden />
      <svg viewBox="0 0 100 150" className="ff-jar-svg" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="1">
            <stop offset="0" stopColor="oklch(0.9 0.03 220)" stopOpacity="0.38" />
            <stop offset="0.25" stopColor="oklch(0.9 0.02 220)" stopOpacity="0.08" />
            <stop offset="0.75" stopColor="oklch(0.9 0.02 220)" stopOpacity="0.06" />
            <stop offset="1" stopColor="oklch(0.9 0.03 220)" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="146" rx="34" ry="4" className="ff-jar-shadow" />
        <path className="ff-glass" fill={`url(#${gid})`}
          d="M34 28 H66 V36 C66 40 82 46 84 62 V128 C84 140 74 144 50 144 C26 144 16 140 16 128 V62 C18 46 34 40 34 36Z" />
        <path className="ff-glass-rim" d="M32 26 H68 V32 H32Z" />
        <path className="ff-shine" d="M24 66 C24 56 30 50 36 47 M23 76 V118" />
        <g className="ff-inside">
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} className="ff-bug" r={i % 3 === 0 ? 2.6 : 1.8}
              cx={28 + ((i * 37) % 44)} cy={70 + ((i * 23) % 60)} style={{ animationDelay: `${i * -0.7}s`, animationDuration: `${3 + (i % 4)}s` }} />
          ))}
        </g>
        <g className="ff-cork">
          <path d="M36 8 H64 L62 28 H38Z" className="ff-cork-body" />
          <ellipse cx="50" cy="8" rx="14" ry="3.2" className="ff-cork-top" />
          <circle cx="44" cy="16" r="1.2" className="ff-cork-pore" /><circle cx="55" cy="21" r="1" className="ff-cork-pore" /><circle cx="52" cy="12" r="0.8" className="ff-cork-pore" />
        </g>
        <path className="ff-string" d="M34 33 C42 37 58 37 66 33" />
      </svg>
    </Button>
  );
}

/* ---------------- canvas engine ---------------- */

interface Engine {
  release: (x: number, y: number, tone: string) => void;
  point: (x: number, y: number) => void;
  leave: () => void;
  setRadiant: (on: boolean) => void;
  dispose: () => void;
}

interface Fly { x: number; y: number; vx: number; vy: number; sprite: HTMLCanvasElement; tone: string; phase: number; size: number; glow: number; hx: number[]; hy: number[]; }

function createEngine(cv: HTMLCanvasElement, onPlay: (d: number) => void): Engine {
  const ctx = cv.getContext("2d")!;
  const css = getComputedStyle(cv);
  const tone = (v: string) => css.getPropertyValue(v).trim() || "0.9 0.15 85";
  let w = 0, h = 0, dpr = 1;
  const sprites = new Map<string, HTMLCanvasElement>();
  const sprite = (t: string) => {
    let s = sprites.get(t);
    if (s) return s;
    s = document.createElement("canvas");
    s.width = s.height = 64;
    const c = s.getContext("2d")!;
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    const lch = tone(t);
    g.addColorStop(0, `oklch(0.99 0.03 90)`);
    g.addColorStop(0.12, `oklch(${lch})`);
    g.addColorStop(0.35, `oklch(${lch} / 0.35)`);
    g.addColorStop(1, `oklch(${lch} / 0)`);
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    sprites.set(t, s);
    return s;
  };
  type Star = { x: number; y: number; r: number; p: number; s: number };
  type Blade = { x: number; hgt: number; bend: number; p: number; shade: number };
  let stars: Star[] = [];
  let blades: Blade[] = [];
  const flies: Fly[] = [];
  const ambient: Fly[] = [];
  const pointer = { x: 0, y: 0, active: false, last: 0 };
  let radiant = 0, radiantTarget = 0;
  const grassA = `oklch(${tone("--ff-grass")})`;
  const grassB = `oklch(${tone("--ff-grass-light")})`;
  const starC = tone("--ff-star");

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round((w * h) / 4200) }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.7, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5 }));
    blades = Array.from({ length: Math.round(w / 4) }, (_, i) => ({ x: (i / (w / 4)) * w + Math.random() * 4, hgt: 30 + Math.random() * (h * 0.09), bend: Math.random() * 0.6 - 0.3, p: Math.random() * 6.28, shade: Math.random() }));
    if (!ambient.length) {
      const tones = JARS.map((j) => j.tone);
      for (let i = 0; i < 14; i++) ambient.push(makeFly(Math.random() * w, h * (0.55 + Math.random() * 0.35), 0, 0, tones[i % tones.length]!, 0.7));
    }
  };
  const makeFly = (x: number, y: number, vx: number, vy: number, t: string, size = 1): Fly => ({ x, y, vx, vy, sprite: sprite(t), tone: t, phase: Math.random() * 100, size: size * (0.7 + Math.random() * 0.6), glow: 0, hx: [], hy: [] });

  const ro = new ResizeObserver(resize);
  ro.observe(cv); resize();

  let raf = 0, t0 = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(2, (now - t0) / 16.67); t0 = now;
    const t = now / 1000;
    radiant += (radiantTarget - radiant) * 0.03 * dt;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
      ctx.fillStyle = `oklch(${starC} / ${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }

    const R = Math.max(110, Math.min(w, h) * 0.22);
    const pointerOn = pointer.active && now - pointer.last < 1500;
    ctx.globalCompositeOperation = "lighter";
    const step = (f: Fly, free: boolean) => {
      f.phase += 0.01 * dt;
      // organic wander from layered sines
      f.vx += (Math.sin(f.phase * 1.7 + f.y * 0.01) * 0.05 + Math.cos(f.phase * 0.6) * 0.03) * dt;
      f.vy += (Math.cos(f.phase * 1.3 + f.x * 0.01) * 0.05 - 0.004) * dt;
      let g = 0;
      if (pointerOn && free) {
        const pf = pointerForce(pointer.x - f.x, pointer.y - f.y, R, 0.55);
        f.vx += pf.fx * dt; f.vy += pf.fy * dt; g = pf.glow;
      }
      f.glow += (g - f.glow) * 0.08 * dt;
      const damp = Math.pow(radiant > 0.5 ? 0.94 : 0.965, dt);
      f.vx *= damp; f.vy *= damp;
      f.x += f.vx * dt; f.y += f.vy * dt;
      const m = 30;
      if (f.x < -m) f.x = w + m; else if (f.x > w + m) f.x = -m;
      if (f.y < -m) f.vy += 0.3; if (f.y > h - 20) f.vy -= 0.2;
      f.hx.push(f.x); f.hy.push(f.y);
      if (f.hx.length > 7) { f.hx.shift(); f.hy.shift(); }
      const flick = 0.55 + 0.45 * Math.sin(f.phase * 9 + f.size * 7);
      const a = Math.min(1, (0.45 + flick * 0.5 + f.glow * 0.6) * (1 + radiant * 0.4));
      const sz = (14 + f.glow * 16 + radiant * 6) * f.size;
      if (f.hx.length > 2 && (Math.abs(f.vx) + Math.abs(f.vy) > 1.2 || f.glow > 0.2)) {
        ctx.strokeStyle = `oklch(${tone(f.tone)} / ${0.12 + f.glow * 0.3})`;
        ctx.lineWidth = 1.6 * f.size;
        ctx.beginPath(); ctx.moveTo(f.hx[0]!, f.hy[0]!);
        for (let i = 1; i < f.hx.length; i++) ctx.lineTo(f.hx[i]!, f.hy[i]!);
        ctx.stroke();
      }
      ctx.globalAlpha = a;
      ctx.drawImage(f.sprite, f.x - sz / 2, f.y - sz / 2, sz, sz);
      ctx.globalAlpha = 1;
    };
    for (const f of ambient) step(f, true);
    for (const f of flies) step(f, true);
    ctx.globalCompositeOperation = "source-over";

    // grass silhouettes swaying in the wind
    const wind = Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9) * 0.2;
    for (const b of blades) {
      let push = 0;
      if (pointerOn) { const dx = b.x - pointer.x; if (Math.abs(dx) < 80 && pointer.y > h - b.hgt - 60) push = (dx > 0 ? 1 : -1) * (1 - Math.abs(dx) / 80) * 14; }
      const sway = (Math.sin(t * 1.4 + b.p + b.x * 0.004) * 6 + wind * 10) * (b.hgt / 80) + push + b.bend * 20;
      ctx.fillStyle = b.shade > 0.5 ? grassA : grassB;
      ctx.beginPath();
      ctx.moveTo(b.x - 2.2, h + 2);
      ctx.quadraticCurveTo(b.x - 1, h - b.hgt * 0.55, b.x + sway, h - b.hgt);
      ctx.quadraticCurveTo(b.x + 1, h - b.hgt * 0.55, b.x + 2.2, h + 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    release(x, y, t) {
      for (let i = 0; i < SWARM_PER_JAR; i++) {
        const v = spiralLaunch(i, SWARM_PER_JAR);
        flies.push(makeFly(x + (Math.random() - 0.5) * 10, y, v.vx, v.vy, t));
      }
    },
    point(x, y) {
      const now = performance.now();
      if (pointer.active && now - pointer.last < 200 && flies.length) {
        let near = 0;
        for (let i = 0; i < flies.length; i += 8) if (Math.hypot(flies[i]!.x - x, flies[i]!.y - y) < 220) near++;
        if (near) onPlay(Math.hypot(x - pointer.x, y - pointer.y));
      }
      pointer.x = x; pointer.y = y; pointer.active = true; pointer.last = now;
    },
    leave() { pointer.active = false; },
    setRadiant(on) { radiantTarget = on ? 1 : 0; },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); },
  };
}
