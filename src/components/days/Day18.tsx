import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Orbit, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import {
  BODIES, COMPARE_TITLE, FINAL_LETTER, WHAT_TITLE, allVisited, stepBody,
  type BodyId, type CelestialBody, type HallPhase, type HallRig,
} from "./day18-sala";

const HallScene = lazy(() => import("./day18-scene"));

/** Day 18: a silent 3D astronomy hall with real celestial bodies and a final letter. */
export function Day18() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="a-launch" aria-label="Entrar a la Sala de Astronomía" onClick={() => setOpen(true)}>
        <Orbit className="a-launch-icon" strokeWidth={1.3} />
        <span className="a-launch-label">Sala de Astronomía</span>
      </Button>
      {hydrated && open && createPortal(<Hall onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() {
    if (this.state.failed) return <p className="a-loading">Este navegador no pudo encender la sala en 3D. Prueba abrirla en otro navegador o dispositivo.</p>;
    return this.props.children;
  }
}

function Hall({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<HallPhase>("intro");
  const [focus, setFocus] = useState<BodyId | null>(null);
  const [visited, setVisited] = useState<Set<BodyId>>(() => new Set());
  const [ready, setReady] = useState(false);
  const [letter, setLetter] = useState(false);
  const rig = useRef<HallRig>({ phase: "intro", focus: null, drag: { dx: 0, dy: 0 } });
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => { rig.current.phase = phase; rig.current.focus = focus; }, [phase, focus]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const select = useCallback((id: BodyId) => {
    if (rig.current.phase === "intro" || rig.current.phase === "letter") return;
    setFocus(id);
    setPhase("focus");
    setVisited((v) => (v.has(id) ? v : new Set(v).add(id)));
  }, []);

  const backToHall = useCallback(() => { setFocus(null); setPhase("overview"); setLetter(false); }, []);

  const complete = useCallback(() => {
    setFocus(null);
    setPhase("letter");
    markDayCompleted(window.localStorage, 18);
  }, []);

  useEffect(() => {
    if (phase !== "letter") return;
    const t = window.setTimeout(() => setLetter(true), 1700);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (phase === "focus" || phase === "letter") backToHall(); else onClose();
      } else if (phase === "focus" && focus && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        select(stepBody(focus, e.key === "ArrowRight" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, focus, backToHall, onClose, select]);

  const onDown = (e: RPointerEvent<HTMLDivElement>) => { pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    rig.current.drag.dx += e.clientX - p.x;
    rig.current.drag.dy += e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => { if (pointer.current?.id === e.pointerId) pointer.current = null; };

  const body = focus ? BODIES.find((b) => b.id === focus) : undefined;
  const done = allVisited(visited);

  return (
    <section role="dialog" aria-modal="true" aria-label="Sala de Astronomía" className="a-scene fixed inset-0 z-[60]" data-phase={phase}>
      <div
        className="a-canvas"
        data-scene-ready={ready ? "true" : undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
      >
        <SceneBoundary>
          <Suspense fallback={<p className="a-loading">Encendiendo la sala</p>}>
            <HallScene rig={rig} phase={phase} focus={focus} onSelect={select} onReady={() => setReady(true)} />
          </Suspense>
        </SceneBoundary>
      </div>
      <div className="a-vignette" aria-hidden />

      <header className="a-hud">
        <div className="a-hud-title">
          <span className="a-kicker">Día 18</span>
          <span className="a-hud-name">Sala de Astronomía</span>
        </div>
        <Button variant="native" type="button" className="a-icon-btn" aria-label="Salir de la sala" onClick={onClose}><X size={20} /></Button>
      </header>

      {phase === "intro" && (
        <div className="a-intro">
          <p className="a-kicker">Cinco maravillas reales del universo</p>
          <h2 className="a-intro-title">Sala de Astronomía</h2>
          <p className="a-intro-sub">Acércate a cada cuerpo celeste, gíralo con el dedo o el cursor y descubre a quién se parece.</p>
          <Button variant="native" type="button" className="a-primary" onClick={() => setPhase("overview")} autoFocus disabled={!ready}>
            {ready ? "Entrar a la sala" : "Encendiendo la sala"}
          </Button>
        </div>
      )}

      {phase === "overview" && (
        <div className="a-dock">
          <p className="a-hint">Toca un cuerpo celeste para acercarte. Arrastra para mirar alrededor.</p>
          <nav className="a-chips" aria-label="Cuerpos celestes">
            {BODIES.map((b) => (
              <Button key={b.id} variant="native" type="button" className="a-chip" data-visited={visited.has(b.id) ? "true" : undefined} onClick={() => select(b.id)}>
                <span className="a-chip-dot" aria-hidden />{b.name}
                {visited.has(b.id) && <span className="sr-only"> (visitado)</span>}
              </Button>
            ))}
          </nav>
          <Button variant="native" type="button" className="a-complete" data-ready={done ? "true" : undefined} onClick={complete}>
            Completar recorrido <span className="a-complete-count">{visited.size}/{BODIES.length}</span>
          </Button>
        </div>
      )}

      {phase === "focus" && body && (
        <BodyCard key={body.id} body={body} done={done} onStep={(d) => select(stepBody(body.id, d))} onBack={backToHall} onComplete={complete} />
      )}

      {phase === "letter" && letter && (
        <div className="a-letter-wrap">
          <article className="a-letter" role="dialog" aria-modal="true" aria-label="Carta final">
            <svg className="a-letter-orbit" viewBox="0 0 120 36" aria-hidden focusable="false">
              <ellipse cx="60" cy="18" rx="54" ry="11" />
              <circle cx="60" cy="18" r="6" className="a-letter-sun" />
              <circle cx="112" cy="16" r="2.2" className="a-letter-planet" />
            </svg>
            <p className="a-letter-text">
              {FINAL_LETTER.split(" ").map((w, i) => (
                <span key={i} className="a-word" style={{ animationDelay: `${0.4 + i * 0.09}s` }}>{w} </span>
              ))}
            </p>
            <Button variant="native" type="button" className="a-primary a-letter-btn" style={{ animationDelay: `${0.8 + FINAL_LETTER.split(" ").length * 0.09}s` }} onClick={backToHall}>
              Volver a la sala
            </Button>
          </article>
        </div>
      )}
    </section>
  );
}

function BodyCard({ body, done, onStep, onBack, onComplete }: {
  body: CelestialBody; done: boolean; onStep: (d: 1 | -1) => void; onBack: () => void; onComplete: () => void;
}) {
  const prev = BODIES.find((b) => b.id === stepBody(body.id, -1)) as CelestialBody;
  const next = BODIES.find((b) => b.id === stepBody(body.id, 1)) as CelestialBody;
  return (
    <aside className="a-card" role="dialog" aria-label={body.name}>
      <div className="a-card-scroll">
        <p className="a-kicker">{body.kind}</p>
        <h2 className="a-name">{body.name}</h2>
        <ul className="a-facts">
          {body.facts.map((f) => <li key={f}>{f}</li>)}
        </ul>
        <section className="a-what" aria-label={WHAT_TITLE}>
          <h3 className="a-section">{WHAT_TITLE}</h3>
          <p>{body.what}</p>
        </section>
        <section className="a-compare" aria-label={COMPARE_TITLE}>
          <h3 className="a-section">{COMPARE_TITLE}</h3>
          <p>{body.compare}</p>
        </section>
        <p className="a-drag">Arrastra sobre {body.name === "El Sol" ? "el Sol" : body.name} para girarlo en 360 grados.</p>
      </div>
      <footer className="a-card-nav">
        <Button variant="native" type="button" className="a-step" aria-label={`Anterior: ${prev.name}`} onClick={() => onStep(-1)}><ChevronLeft size={18} /></Button>
        {done ? (
          <Button variant="native" type="button" className="a-primary a-card-main" onClick={onComplete}>Completar recorrido</Button>
        ) : (
          <Button variant="native" type="button" className="a-ghost a-card-main" onClick={onBack}>Volver a la sala</Button>
        )}
        <Button variant="native" type="button" className="a-step" aria-label={`Siguiente: ${next.name}`} onClick={() => onStep(1)}><ChevronRight size={18} /></Button>
      </footer>
    </aside>
  );
}
