import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import monaLisa from "@/assets/day17-mona-lisa.jpg.asset.json";
import nocheEstrellada from "@/assets/day17-noche-estrellada.jpg.asset.json";
import elBeso from "@/assets/day17-el-beso.jpg.asset.json";
import jovenPerla from "@/assets/day17-joven-perla.jpg.asset.json";
import nacimientoVenus from "@/assets/day17-nacimiento-venus.jpg.asset.json";
import girasoles from "@/assets/day17-girasoles.jpg.asset.json";
import impresion from "@/assets/day17-impresion-sol-naciente.jpg.asset.json";
import granOla from "@/assets/day17-gran-ola.jpg.asset.json";
import {
  ARTWORKS, ESSENCE_TITLE, FINAL_INDEX, FINAL_MESSAGE, REFLECTION_TITLE, STOPS,
  clampStop, neighbor, pose, type Artwork,
} from "./day17-galeria";

const IMAGES: Record<string, string> = {
  "mona-lisa": monaLisa.url,
  "noche-estrellada": nocheEstrellada.url,
  "el-beso": elBeso.url,
  "joven-perla": jovenPerla.url,
  "nacimiento-venus": nacimientoVenus.url,
  girasoles: girasoles.url,
  "impresion-sol-naciente": impresion.url,
  "gran-ola": granOla.url,
};

type Focus = { index: number; from: DOMRect | null };

/** Day 17: a dark, silent gallery of masterpieces that ends in a white frame. */
export function Day17() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="g-launch" aria-label="Entrar a la galería" onClick={() => setOpen(true)}>
        <span className="g-launch-frame" aria-hidden><span /></span>
        <span className="g-launch-label">Entrar a la galería</span>
      </Button>
      {hydrated && open && createPortal(<Galeria onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Galeria({ onClose }: { onClose: () => void }) {
  const scene = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [reveal, setReveal] = useState<DOMRect | null>(null);
  const [moved, setMoved] = useState(false);
  const overlayOpen = useRef(false);
  overlayOpen.current = focus !== null || reveal !== null;
  const suppressClick = useRef(false);

  const goTo = useCallback((i: number, behavior: ScrollBehavior = "smooth") => {
    const t = track.current;
    const el = items.current[clampStop(i)];
    if (!t || !el) return;
    t.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - t.clientWidth / 2, behavior });
  }, []);

  // Corridor pose: every scroll frame turns, scales and lights each stop by its distance to the centre.
  useEffect(() => {
    const t = track.current;
    const root = scene.current;
    if (!t || !root) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const center = t.scrollLeft + t.clientWidth / 2;
      const cs = items.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : 0));
      const last = cs.length - 1;
      let pos = 0;
      const c0 = cs[0] ?? 0;
      const cl = cs[last] ?? 0;
      if (center <= c0) pos = -(c0 - center) / Math.max(1, (cs[1] ?? c0 + 1) - c0);
      else if (center >= cl) pos = last + (center - cl) / Math.max(1, cl - (cs[last - 1] ?? cl - 1));
      else {
        for (let k = 0; k < last; k++) {
          const a = cs[k] ?? 0;
          const b = cs[k + 1] ?? a + 1;
          if (center >= a && center <= b) { pos = k + (center - a) / Math.max(1, b - a); break; }
        }
      }
      items.current.forEach((el, i) => {
        if (!el) return;
        const p = pose(i - pos);
        el.style.setProperty("--rot", `${p.rotate.toFixed(2)}deg`);
        el.style.setProperty("--sc", p.scale.toFixed(3));
        el.style.setProperty("--dim", p.dim.toFixed(3));
        el.style.setProperty("--lift", `${p.lift.toFixed(1)}px`);
      });
      root.style.setProperty("--pos", pos.toFixed(3));
      const a = clampStop(pos);
      if (a !== activeRef.current) { activeRef.current = a; setActive(a); }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onScroll = () => { queue(); setMoved(true); };
    update();
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", queue);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", queue);
      document.body.style.overflow = prev;
    };
  }, []);

  // Ambient dust floating in the spotlights.
  useEffect(() => {
    const cv = dust.current;
    if (!cv) return;
    return runParticles(cv, "dust");
  }, []);

  // Vertical wheel walks the corridor one stop at a time.
  useEffect(() => {
    const root = scene.current;
    if (!root) return;
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      if (overlayOpen.current) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lock || Math.abs(e.deltaY) < 4) return;
      lock = now + 520;
      goTo(activeRef.current + (e.deltaY > 0 ? 1 : -1));
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [goTo]);

  // Mouse drag scrolls like a swipe; touch keeps native scrolling.
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let drag: { x: number; left: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: t.scrollLeft, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; t.classList.add("is-drag"); }
      if (drag.moved) t.scrollLeft = drag.left - dx;
    };
    const up = () => {
      if (!drag) return;
      if (drag.moved) {
        suppressClick.current = true;
        t.classList.remove("is-drag");
        goTo(activeRef.current);
        window.setTimeout(() => { suppressClick.current = false; }, 60);
      }
      drag = null;
    };
    t.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      t.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [goTo]);

  const openStop = (i: number, el: HTMLElement) => {
    if (suppressClick.current) return;
    const target = el.querySelector<HTMLElement>(".g-canvas") ?? el;
    const rect = target.getBoundingClientRect();
    goTo(i);
    if (i === FINAL_INDEX) {
      setReveal(rect);
      markDayCompleted(window.localStorage, 17);
    } else setFocus({ index: i, from: rect });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen.current) return;
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") { e.preventDefault(); goTo(activeRef.current + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(activeRef.current - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, onClose]);

  const navFocus = (dir: 1 | -1) => {
    setFocus((f) => {
      if (!f) return f;
      const next = neighbor(f.index, dir);
      goTo(next, "auto");
      return { index: next, from: null };
    });
  };

  const current = active === FINAL_INDEX ? null : ARTWORKS[active];

  return (
    <section ref={scene} role="dialog" aria-modal="true" aria-label="Galería de arte" className="g-scene fixed inset-0 z-[60]" data-overlay={overlayOpen.current ? "on" : "off"}>
      <GoldDefs />
      <div className="g-room" aria-hidden>
        <div className="g-far" />
        <div className="g-pilasters" />
        <div className="g-rail" />
        <div className="g-floor"><div className="g-floor-grid" /></div>
      </div>
      <canvas ref={dust} className="g-dust" aria-hidden />

      <div className="contents" inert={overlayOpen.current}>
      <header className="g-hud">
        <div className="g-hud-title">
          <span className="g-hud-kicker">Sala de las obras maestras</span>
          <span className="g-hud-name">Galería Arte al arte</span>
        </div>
        <Button variant="native" type="button" className="g-icon-btn" aria-label="Salir de la galería" onClick={onClose}><X size={20} /></Button>
      </header>

      <div ref={track} className="g-track" aria-label="Pasillo de la galería">
        {ARTWORKS.map((art, i) => (
          <Button
            key={art.id}
            variant="native"
            type="button"
            ref={(el) => { items.current[i] = el; }}
            className="g-item"
            data-hidden={focus?.index === i ? "true" : undefined}
            style={{ "--delay": `${-i * 0.9}s`, "--light-delay": `${0.3 + i * 0.14}s` } as CSSProperties}
            aria-label={`${art.title}, ${art.artist}. Ver la obra`}
            onFocus={() => goTo(i)}
            onClick={(e) => openStop(i, e.currentTarget)}
          >
            <span className="g-spot" aria-hidden />
            <span className="g-float">
              <GoldFrame ratio={art.ratio}>
                <img src={IMAGES[art.id]} alt={`${art.title} de ${art.artist}`} className="g-img" draggable={false} loading={i < 3 ? "eager" : "lazy"} decoding="async" />
              </GoldFrame>
            </span>
            <span className="g-plaque">
              <span className="g-plaque-title">{art.title}</span>
              <span className="g-plaque-meta">{art.artist} · {art.year}</span>
            </span>
          </Button>
        ))}
        <Button
          variant="native"
          type="button"
          ref={(el) => { items.current[FINAL_INDEX] = el; }}
          className="g-item g-item-final"
          data-hidden={reveal ? "true" : undefined}
          style={{ "--delay": "-2s", "--light-delay": `${0.3 + FINAL_INDEX * 0.14}s` } as CSSProperties}
          aria-label="El último marco, blanco y radiante. Tócalo"
          onFocus={() => goTo(FINAL_INDEX)}
          onClick={(e) => openStop(FINAL_INDEX, e.currentTarget)}
        >
          <span className="g-spot g-spot-white" aria-hidden />
          <span className="g-float">
            <FinalHalo />
            <GoldFrame ratio={0.8} white>
              <span className="g-white-canvas" aria-hidden><span className="g-white-sheen" /></span>
            </GoldFrame>
          </span>
          <span className="g-plaque g-plaque-white">
            <span className="g-plaque-title">La obra final</span>
            <span className="g-plaque-meta">Toca el lienzo</span>
          </span>
        </Button>
      </div>

      <footer className="g-nav">
        <Button variant="native" type="button" className="g-icon-btn" aria-label="Obra anterior" disabled={active === 0} onClick={() => goTo(active - 1)}><ChevronLeft size={22} /></Button>
        <div className="g-nav-center" aria-live="polite">
          <span className="g-count">{String(active + 1).padStart(2, "0")} <i>/ {String(STOPS).padStart(2, "0")}</i></span>
          <span className="g-nav-title">{current ? current.title : "La obra final"}</span>
          <span className="g-progress" aria-hidden><span style={{ width: `${((active + 1) / STOPS) * 100}%` }} /></span>
        </div>
        <Button variant="native" type="button" className="g-icon-btn" aria-label="Obra siguiente" disabled={active === STOPS - 1} onClick={() => goTo(active + 1)}><ChevronRight size={22} /></Button>
      </footer>
      {!moved && <p className="g-hint">Desliza o usa las flechas para recorrer la galería. Toca una obra para contemplarla.</p>}
      </div>

      {focus && <FocusView key="focus" focus={focus} onNav={navFocus} onClose={() => setFocus(null)} />}
      {reveal && <Revelation from={reveal} onClose={() => setReveal(null)} />}
    </section>
  );
}

/** Shared SVG gradients for the ornament corners. */
function GoldDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="g17-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--g-gold-hi)" />
          <stop offset="0.45" stopColor="var(--g-gold)" />
          <stop offset="1" stopColor="var(--g-gold-deep)" />
        </linearGradient>
        <linearGradient id="g17-pearl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--g-pearl-hi)" />
          <stop offset="0.5" stopColor="var(--g-pearl)" />
          <stop offset="1" stopColor="var(--g-pearl-deep)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg className={`g-corner ${className}`} viewBox="0 0 64 64" aria-hidden focusable="false">
      <path className="g-corner-fill" d="M2 2h30c-7 2-12 6-13 12 5-5 13-6 18-2-7 0-12 4-13 10 4-3 9-3 12 0-6 1-9 5-9 10-2-6-7-9-13-8 4-3 5-8 3-12-4 2-8 1-10-2 4-1 6-4 6-8C9 8 5 9 2 12z" />
      <path className="g-corner-line" d="M6 6c10 0 17 5 20 13M6 6c0 10 5 17 13 20" />
      <circle className="g-corner-fill" cx="10" cy="10" r="3.2" />
      <circle className="g-corner-fill" cx="36" cy="5" r="1.8" />
      <circle className="g-corner-fill" cx="5" cy="36" r="1.8" />
    </svg>
  );
}

function GoldFrame({ ratio, white = false, children }: { ratio: number; white?: boolean; children: ReactNode }) {
  return (
    <span className={`g-frame${white ? " g-frame-white" : ""}`} style={{ "--ar": ratio } as CSSProperties}>
      <span className="g-moulding">
        <Corner className="g-c-tl" />
        <Corner className="g-c-tr" />
        <Corner className="g-c-br" />
        <Corner className="g-c-bl" />
        <span className="g-crest" aria-hidden />
        <span className="g-liner">
          <span className="g-canvas">{children}</span>
        </span>
      </span>
    </span>
  );
}

function FinalHalo() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    return runParticles(cv, "halo");
  }, []);
  return <canvas ref={ref} className="g-halo" aria-hidden />;
}

function FocusView({ focus, onNav, onClose }: { focus: Focus; onNav: (dir: 1 | -1) => void; onClose: () => void }) {
  const art = ARTWORKS[focus.index] as Artwork;
  const frame = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const first = useRef(true);

  // FLIP: the painting travels from its place on the wall to the centre of the view.
  useLayoutEffect(() => {
    const el = frame.current;
    const from = focus.from;
    if (!el) return;
    if (!first.current || !from) {
      el.animate([{ opacity: 0, transform: "translateY(14px) scale(0.97)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
      return;
    }
    first.current = false;
    const canvasEl = el.querySelector<HTMLElement>(".g-canvas") ?? el;
    const to = canvasEl.getBoundingClientRect();
    if (!to.width) return;
    const s = from.width / to.width;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "none" }],
      { duration: 760, easing: "cubic-bezier(.22,.9,.24,1)" },
    );
  }, [focus]);

  useEffect(() => { panel.current?.scrollTo({ top: 0 }); }, [focus.index]);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, 320);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") onNav(1);
      else if (e.key === "ArrowLeft") onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, onNav]);

  const onTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.current.style.setProperty("--tx", `${(-y * 7).toFixed(2)}deg`);
    tilt.current.style.setProperty("--ty", `${(x * 9).toFixed(2)}deg`);
    tilt.current.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    tilt.current.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const resetTilt = () => {
    tilt.current?.style.setProperty("--tx", "0deg");
    tilt.current?.style.setProperty("--ty", "0deg");
  };

  const prev = ARTWORKS[neighbor(focus.index, -1)] as Artwork;
  const next = ARTWORKS[neighbor(focus.index, 1)] as Artwork;

  return (
    <div className="g-focus" data-closing={closing ? "true" : undefined} role="dialog" aria-modal="true" aria-label={`${art.title}, ${art.artist}`}>
      <div className="g-focus-backdrop" onClick={close} aria-hidden />
      <Button variant="native" type="button" className="g-icon-btn g-focus-close" aria-label="Volver a la galería" onClick={close} autoFocus><X size={20} /></Button>
      <div ref={panel} className="g-focus-scroll">
        <div className="g-focus-stage">
          <div className="g-focus-art" onPointerMove={onTilt} onPointerLeave={resetTilt}>
            <div ref={frame} className="g-focus-frame">
              <div ref={tilt} className="g-tilt">
                <GoldFrame ratio={art.ratio}>
                  <img src={IMAGES[art.id]} alt={`${art.title} de ${art.artist}`} className="g-img" draggable={false} />
                  <span className="g-glare" aria-hidden />
                </GoldFrame>
              </div>
            </div>
          </div>
          <article key={art.id} className="g-focus-text">
            <header className="g-focus-head">
              <p className="g-focus-artist">{art.artist} · {art.year}</p>
              <h2 className="g-focus-title">{art.title}</h2>
              <p className="g-focus-medium">{art.medium} · {art.museum}</p>
            </header>
            <section className="g-essence" aria-label={ESSENCE_TITLE}>
              <h3 className="g-section-label"><span>I</span>{ESSENCE_TITLE}</h3>
              <p>{art.essence}</p>
            </section>
            <svg className="g-divider" viewBox="0 0 200 16" aria-hidden focusable="false">
              <path d="M0 8h80M120 8h80" />
              <path className="g-divider-fill" d="M100 1l5 7-5 7-5-7z" />
              <circle className="g-divider-fill" cx="86" cy="8" r="1.8" />
              <circle className="g-divider-fill" cx="114" cy="8" r="1.8" />
            </svg>
            <section className="g-reflection" aria-label={REFLECTION_TITLE}>
              <h3 className="g-section-label"><span>II</span>{REFLECTION_TITLE}</h3>
              <p>{art.reflection}</p>
            </section>
            <nav className="g-focus-nav" aria-label="Otras obras">
              <Button variant="native" type="button" className="g-step" onClick={() => onNav(-1)}>
                <ChevronLeft size={18} aria-hidden /><span><small>Anterior</small>{prev.title}</span>
              </Button>
              <Button variant="native" type="button" className="g-step g-step-next" onClick={() => onNav(1)}>
                <span><small>Siguiente</small>{next.title}</span><ChevronRight size={18} aria-hidden />
              </Button>
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}

function Revelation({ from, onClose }: { from: DOMRect; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [closing, setClosing] = useState(false);
  const words = FINAL_MESSAGE.split(" ");
  const tail = "Al arte se le da arte.";
  const tailStart = words.length - tail.split(" ").length;

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    return runParticles(c, "rise");
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, 700);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const style = {
    "--ox": `${from.left + from.width / 2}px`,
    "--oy": `${from.top + from.height / 2}px`,
  } as CSSProperties;

  return (
    <div className="g-reveal" style={style} data-closing={closing ? "true" : undefined} role="dialog" aria-modal="true" aria-label="El mensaje final">
      <div className="g-reveal-light" aria-hidden />
      <canvas ref={cv} className="g-reveal-particles" aria-hidden />
      <div className="g-reveal-body">
        <p className="g-reveal-kicker">La obra final</p>
        <p className="g-reveal-text">
          {words.slice(0, tailStart).map((w, i) => (
            <span key={i} className="g-word" style={{ animationDelay: `${1.5 + i * 0.12}s` }}>{w} </span>
          ))}
        </p>
        <p className="g-reveal-tail" style={{ animationDelay: `${1.9 + tailStart * 0.12}s` }}>{tail}</p>
        <Button variant="native" type="button" className="g-reveal-btn" style={{ animationDelay: `${2.6 + tailStart * 0.12}s` }} onClick={close}>
          Volver a la galería
        </Button>
      </div>
    </div>
  );
}

/* ---------------- particles ---------------- */

type Mode = "dust" | "halo" | "rise";
type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; tw: number; c: number; star: boolean };

function runParticles(cv: HTMLCanvasElement, mode: Mode): () => void {
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(cv);
  const tones = (mode === "dust" ? ["--g-p-dust", "--g-p-gold"] : mode === "halo" ? ["--g-p-white", "--g-p-gold", "--g-p-rose"] : ["--g-p-gold", "--g-p-rose", "--g-p-white"])
    .map((v) => css.getPropertyValue(v).trim() || "0.95 0.03 85");
  let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now();
  let ps: P[] = [];
  const glow = mode === "halo" ? 0.08 : 0.16;

  const target = () => {
    const area = w * h;
    const base = mode === "dust" ? area / 16000 : mode === "halo" ? 70 : area / 9000;
    return Math.round(Math.max(24, Math.min(mode === "halo" ? 90 : 140, base)) * (reduce ? 0.4 : 1));
  };
  const spawn = (fresh: boolean): P => {
    let x = Math.random() * w, y = Math.random() * h, vx = 0, vy = 0;
    if (mode === "dust") { vx = (Math.random() - 0.5) * 6; vy = -2 - Math.random() * 6; }
    else if (mode === "halo") {
      // emerge from the frame edge (inner rectangle) and drift outward and up
      const iw = w / 1.9, ih = h / 1.9, cx = w / 2, cy = h / 2;
      const side = Math.random() * (2 * iw + 2 * ih);
      if (side < iw) { x = cx - iw / 2 + side; y = cy - ih / 2; }
      else if (side < iw + ih) { x = cx + iw / 2; y = cy - ih / 2 + (side - iw); }
      else if (side < 2 * iw + ih) { x = cx + iw / 2 - (side - iw - ih); y = cy + ih / 2; }
      else { x = cx - iw / 2; y = cy + ih / 2 - (side - 2 * iw - ih); }
      const ang = Math.atan2(y - cy, x - cx);
      const sp = 6 + Math.random() * 16;
      vx = Math.cos(ang) * sp; vy = Math.sin(ang) * sp - 8;
    } else {
      if (!fresh) y = h + 10;
      vx = (Math.random() - 0.5) * 10; vy = -10 - Math.random() * 24;
    }
    const max = mode === "halo" ? 2 + Math.random() * 3 : 6 + Math.random() * 8;
    return {
      x, y, vx, vy, max,
      life: fresh ? Math.random() * max : 0,
      r: mode === "dust" ? 0.4 + Math.random() * 1.3 : 0.6 + Math.random() * 2,
      tw: Math.random() * Math.PI * 2,
      c: Math.floor(Math.random() * tones.length),
      star: mode !== "dust" && Math.random() < 0.22,
    };
  };
  const resize = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = target();
    while (ps.length < n) ps.push(spawn(true));
    ps.length = n;
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000) * (reduce ? 0.5 : 1);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < ps.length; i++) {
      let p = ps[i] as P;
      p.life += dt; p.tw += dt * 2.2;
      p.x += p.vx * dt + Math.sin(p.tw * 0.6) * 0.15; p.y += p.vy * dt;
      if (p.life > p.max || p.y < -20 || p.x < -20 || p.x > w + 20 || p.y > h + 30) { p = spawn(false); ps[i] = p; }
      const fade = Math.sin(Math.PI * Math.min(1, p.life / p.max));
      let a = fade * (0.55 + 0.45 * Math.sin(p.tw));
      if (mode === "dust") { const dx = (p.x - w / 2) / (w * 0.2); a *= 0.25 + 0.75 * Math.exp(-dx * dx); }
      if (a <= 0.01) continue;
      const tone = tones[p.c] ?? tones[0];
      ctx.fillStyle = `oklch(${tone} / ${(a * glow).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `oklch(${tone} / ${(a * 0.9).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (p.star) {
        const l = p.r * 5 * (0.6 + 0.4 * Math.sin(p.tw * 1.3));
        ctx.strokeStyle = `oklch(${tone} / ${(a * 0.7).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(p.x - l, p.y); ctx.lineTo(p.x + l, p.y); ctx.moveTo(p.x, p.y - l); ctx.lineTo(p.x, p.y + l); ctx.stroke();
      }
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(cv);
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}
