import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { BookOpen, ChevronLeft, ChevronRight, MousePointer2, Sparkles, Trash2, TreePine, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import { BookFlourish, OrnamentArt } from "./day24-art";
import { LETTER_PARAGRAPHS } from "./day24-carta";
import {
  BOXES, MAX_ORNAMENTS, MIN_ORNAMENTS, STORAGE_KEY, canOpenBook, decorationsNeeded, emptyProgress, parseProgress, usedKinds,
  type DecorationKind, type DecorationOption, type PlacedDecoration, type TreeProgress,
} from "./day24-navidad";
import { TreeCanvas, type TreeHandle } from "./day24-tree";

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `nv-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Ghost = { option: DecorationOption; x: number; y: number; active: boolean };
type DragState = { option: DecorationOption; pointer: number; startX: number; startY: number; moved: boolean };

/** Día 24: un árbol navideño decorable y una carta completa en un libro de papel antiguo. */
export function Day24() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="nv-launch" aria-label="Abrir la Navidad del Día 24" onClick={() => setOpen(true)}>
        <TreePine className="nv-launch-icon" strokeWidth={1.5} />
        <span className="nv-launch-label">Nuestra Navidad</span>
      </Button>
      {hydrated && open && createPortal(<Navidad onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Navidad({ onClose }: { onClose: () => void }) {
  const tree = useRef<TreeHandle>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const progressRef = useRef<TreeProgress>(emptyProgress());
  const [progress, setProgress] = useState<TreeProgress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [openBox, setOpenBox] = useState<DecorationKind | null>(null);
  const [armed, setArmed] = useState<DecorationOption | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  progressRef.current = progress;

  useEffect(() => {
    setProgress(parseProgress(localStorage.getItem(STORAGE_KEY)));
    setLoaded(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage blocked */ }
  }, [progress, loaded]);

  const place = useCallback((option: DecorationOption, x: number, y: number) => {
    setProgress((current) => {
      if (current.ornaments.length >= MAX_ORNAMENTS) return current;
      const item: PlacedDecoration = {
        id: uid(), kind: option.kind, tone: option.tone, x, y,
        scale: 0.88 + Math.random() * 0.22,
        rotation: option.kind === "cinta" || option.kind === "luz" ? 0 : -7 + Math.random() * 14,
      };
      return { ...current, ornaments: [...current.ornaments, item] };
    });
  }, []);

  const move = useCallback((id: string, x: number, y: number) => {
    setProgress((current) => ({ ...current, ornaments: current.ornaments.map((item) => item.id === id ? { ...item, x, y } : item) }));
  }, []);

  const remove = useCallback((id: string) => {
    setProgress((current) => ({ ...current, ornaments: current.ornaments.filter((item) => item.id !== id) }));
    setSelected(null);
  }, []);

  const undo = () => {
    setProgress((current) => ({ ...current, ornaments: current.ornaments.slice(0, -1) }));
    setSelected(null);
  };

  const beginDrag = (e: RPointerEvent<HTMLButtonElement>, option: DecorationOption) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { option, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false };
    setGhost({ option, x: e.clientX, y: e.clientY, active: false });
  };
  const moveDrag = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 7) d.moved = true;
    setGhost({ option: d.option, x: e.clientX, y: e.clientY, active: d.moved });
  };
  const endDrag = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    if (d.moved) {
      tree.current?.placeFromClient(d.option, e.clientX, e.clientY);
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
      setOpenBox(null);
    }
    drag.current = null;
    setGhost(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const choose = (option: DecorationOption) => {
    if (suppressClick.current) return;
    setArmed((current) => current?.name === option.name ? null : option);
    setOpenBox(null);
    setSelected(null);
    window.setTimeout(() => tree.current?.focus(), 0);
  };

  const ornaments = progress.ornaments;
  const ready = canOpenBook(ornaments);
  const kinds = usedKinds(ornaments);
  const needed = decorationsNeeded(ornaments);
  const currentBox = BOXES.find((box) => box.kind === openBox) ?? null;

  const openLetter = () => {
    setBookOpen(true);
    setArmed(null);
    setOpenBox(null);
    setProgress((current) => ({ ...current, letterOpened: true }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (bookOpen) return;
      if (e.key === "Escape") {
        if (armed) setArmed(null); else if (openBox) setOpenBox(null); else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [armed, openBox, bookOpen, onClose]);

  return (
    <section className="nv-scene fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Nuestra Navidad" data-radiant={ready || undefined}>
      <div className="nv-atmosphere" aria-hidden />
      <div className="nv-aurora" aria-hidden />
      <div className="nv-bokeh" aria-hidden>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>

      <TreeCanvas ref={tree} ornaments={ornaments} armed={armed} selectedId={selected} dragging={!!ghost?.active} radiant={ready}
        onPlace={place} onMove={move} onSelect={setSelected} onRemove={remove} />

      <header className="nv-header">
        <div>
          <p className="nv-kicker">Día 24 · Nuestra Navidad</p>
          <h1 className="nv-title">Un árbol para nosotros</h1>
        </div>
        <div className="nv-header-actions">
          {ornaments.length > 0 && <Button variant="native" type="button" className="nv-round-button" aria-label="Deshacer el último adorno" onClick={undo}><Undo2 size={18} /></Button>}
          <Button variant="native" type="button" className="nv-round-button" aria-label="Salir del árbol" onClick={onClose}><X size={20} /></Button>
        </div>
      </header>

      {armed && (
        <div className="nv-armed" role="status">
          <MousePointer2 size={15} aria-hidden />
          <span>Toca las ramas para colocar {armed.name.toLowerCase()}</span>
          <button type="button" aria-label="Cancelar colocación" onClick={() => setArmed(null)}><X size={15} /></button>
        </div>
      )}

      {selected && (
        <Button variant="native" type="button" className="nv-remove" onClick={() => remove(selected)}><Trash2 size={15} />Quitar adorno</Button>
      )}

      {!ready && (
        <p className="nv-guidance" aria-live="polite">
          {ornaments.length === 0
            ? "Abre una caja y arrastra algo hermoso hacia el árbol"
            : needed > 0
              ? `${ornaments.length} adornos colocados · faltan ${needed} para abrir el libro`
              : `${ornaments.length} adornos colocados · añade un detalle de cada caja`}
        </p>
      )}

      {ready && !bookOpen && (
        <Button variant="native" type="button" className="nv-open-book" onClick={openLetter}>
          <BookOpen size={18} strokeWidth={1.7} />
          <span>Abrir nuestro libro</span>
          <Sparkles size={16} strokeWidth={1.5} />
        </Button>
      )}

      {currentBox && (
        <div className="nv-palette" role="group" aria-label={`Decoraciones de ${currentBox.name.toLowerCase()}`}>
          <div className="nv-palette-heading">
            <div><strong>{currentBox.name}</strong><span>{currentBox.note}</span></div>
            <button type="button" aria-label="Cerrar caja" onClick={() => setOpenBox(null)}><X size={16} /></button>
          </div>
          <div className="nv-options">
            {currentBox.options.map((option) => (
              <Button key={option.name} variant="native" type="button" className="nv-option" aria-label={`${option.name}. Arrastrar o elegir`}
                onPointerDown={(e) => beginDrag(e, option)} onPointerMove={moveDrag} onPointerUp={endDrag}
                onPointerCancel={() => { drag.current = null; setGhost(null); }} onClick={() => choose(option)}>
                <OrnamentArt kind={option.kind} tone={option.tone} className="nv-option-art" />
                <span>{option.name}</span>
              </Button>
            ))}
          </div>
          <p className="nv-palette-tip">Arrastra al árbol o toca para elegir</p>
        </div>
      )}

      <div className="nv-box-tray" aria-label="Cajas de decoraciones">
        <div className="nv-boxes">
          {BOXES.map((box) => (
            <Button key={box.kind} variant="native" type="button" className="nv-box" data-open={openBox === box.kind || undefined}
              data-used={kinds.has(box.kind) || undefined} aria-expanded={openBox === box.kind}
              aria-label={`${openBox === box.kind ? "Cerrar" : "Abrir"} caja de ${box.name.toLowerCase()}`}
              onClick={() => { setOpenBox((current) => current === box.kind ? null : box.kind); setArmed(null); setSelected(null); }}>
              <span className="nv-box-flap nv-box-flap-back" aria-hidden />
              <span className="nv-box-content" aria-hidden><OrnamentArt kind={box.kind} tone={box.options[0]!.tone} /></span>
              <span className="nv-box-front" aria-hidden><i />{box.name}</span>
              <span className="nv-box-flap nv-box-flap-left" aria-hidden />
              <span className="nv-box-flap nv-box-flap-right" aria-hidden />
              <span className="nv-box-tape" aria-hidden />
            </Button>
          ))}
        </div>
      </div>

      {ghost?.active && (
        <div className="nv-drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden>
          <OrnamentArt kind={ghost.option.kind} tone={ghost.option.tone} />
          <span>Suelta sobre las ramas</span>
        </div>
      )}

      {bookOpen && <LetterBook onClose={() => setBookOpen(false)} />}
    </section>
  );
}

/** A continuous letter, divided only after measuring the actual height available on this device. */
function LetterBook({ onClose }: { onClose: () => void }) {
  const body = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const turnTimer = useRef<number | null>(null);
  const [pages, setPages] = useState<string[][]>([]);
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<1 | -1 | null>(null);

  const rebuild = useCallback(() => {
    const visible = body.current, ruler = measure.current;
    if (!visible || !ruler) return;
    const box = visible.getBoundingClientRect();
    if (box.width < 40 || box.height < 80) return;
    ruler.style.width = `${box.width}px`;
    ruler.style.height = `${box.height}px`;
    const next = paginateByHeight(LETTER_PARAGRAPHS, ruler);
    setPages(next);
    setPage((current) => Math.min(current, Math.max(0, next.length - 1)));
  }, []);

  useLayoutEffect(() => {
    rebuild();
    const ro = new ResizeObserver(rebuild);
    if (body.current) ro.observe(body.current);
    let active = true;
    document.fonts?.ready.then(() => { if (active) rebuild(); });
    return () => { active = false; ro.disconnect(); };
  }, [rebuild]);

  const go = useCallback((direction: 1 | -1) => {
    if (turn || !pages.length) return;
    const next = page + direction;
    if (next < 0 || next >= pages.length) return;
    setTurn(direction);
    setPage(next);
    if (turnTimer.current) window.clearTimeout(turnTimer.current);
    turnTimer.current = window.setTimeout(() => setTurn(null), reducedMotion() ? 0 : 520);
  }, [page, pages.length, turn]);

  useEffect(() => () => { if (turnTimer.current) window.clearTimeout(turnTimer.current); }, []);

  useEffect(() => {
    if (pages.length > 0 && page === pages.length - 1) markDayCompleted(window.localStorage, 24);
  }, [page, pages.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => { swipe.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId }; };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    const start = swipe.current; swipe.current = null;
    if (!start || start.pointer !== e.pointerId) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="nv-book-overlay" role="dialog" aria-modal="true" aria-label="Carta de Navidad">
      <div className="nv-book-glow" aria-hidden />
      <div className="nv-book-shell">
        <div className="nv-book-topline">
          <span>Para ti</span>
          <Button variant="native" type="button" className="nv-book-close" aria-label="Cerrar el libro" onClick={onClose} autoFocus><X size={19} /></Button>
        </div>
        <div className="nv-book-stack" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          <div className="nv-under-page nv-under-page-one" aria-hidden />
          <div className="nv-under-page nv-under-page-two" aria-hidden />
          <article className="nv-sheet" key={page} data-turn={turn ?? undefined}>
            <span className="nv-paper-fold" aria-hidden />
            <BookFlourish className="nv-page-flourish" />
            <div className="nv-page-body" ref={body}>
              {(pages[page] ?? []).map((paragraph, i) => (
                <p key={`${page}-${i}`} className={paragraph === "Feliz Navidad y Feliz Año Nuevo." ? "nv-final-line" : undefined}>{paragraph}</p>
              ))}
            </div>
            {pages.length > 0 && page === pages.length - 1 && <BookFlourish className="nv-end-flourish" />}
            <button type="button" className="nv-page-click nv-page-click-left" aria-label="Leer la parte anterior" disabled={page === 0} onClick={() => go(-1)} />
            <button type="button" className="nv-page-click nv-page-click-right" aria-label="Seguir leyendo" disabled={page >= pages.length - 1} onClick={() => go(1)} />
          </article>
        </div>
        <div className="nv-book-navigation">
          <Button variant="native" type="button" className="nv-page-button" aria-label="Pasar hacia atrás" disabled={page === 0 || !pages.length} onClick={() => go(-1)}><ChevronLeft size={21} /></Button>
          <div className="nv-reading-progress" aria-hidden><i style={{ transform: `scaleX(${pages.length ? (page + 1) / pages.length : 0})` }} /></div>
          <Button variant="native" type="button" className="nv-page-button" aria-label="Pasar hacia adelante" disabled={page >= pages.length - 1 || !pages.length} onClick={() => go(1)}><ChevronRight size={21} /></Button>
        </div>
      </div>
      <div ref={measure} className="nv-page-body nv-measure" aria-hidden />
    </div>
  );
}

/** DOM-based pagination: no page count or character estimate is hardcoded. */
function paginateByHeight(paragraphs: readonly string[], ruler: HTMLDivElement): string[][] {
  const remaining = [...paragraphs];
  const pages: string[][] = [];
  const fits = (content: string[]) => {
    ruler.replaceChildren(...content.map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      if (text === "Feliz Navidad y Feliz Año Nuevo.") p.className = "nv-final-line";
      return p;
    }));
    return ruler.scrollHeight <= ruler.clientHeight + 1;
  };

  let guard = 0;
  while (remaining.length && guard++ < 500) {
    const current: string[] = [];
    while (remaining.length) {
      const candidate = remaining[0]!;
      if (fits([...current, candidate])) {
        current.push(candidate);
        remaining.shift();
        continue;
      }
      if (current.length) break;

      // A very long paragraph may continue on the next sheet without losing or repeating a word.
      const words = candidate.split(/\s+/);
      let low = 1, high = words.length, best = 0;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (fits([words.slice(0, mid).join(" ")])) { best = mid; low = mid + 1; } else high = mid - 1;
      }
      if (best === 0) best = 1;
      current.push(words.slice(0, best).join(" "));
      const rest = words.slice(best).join(" ");
      if (rest) remaining[0] = rest; else remaining.shift();
      break;
    }
    if (current.length) pages.push(current); else break;
  }
  return pages;
}
