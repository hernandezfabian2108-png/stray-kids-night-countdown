import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { BookOpenText, ChevronLeft, ChevronRight, Library, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markDayCompleted } from "@/lib/completed-days";
import {
  BookcaseCrown, Chandelier, CoverFace, Emblem, Endpaper, Filigree, Flourish, LibraryBackdrop, LibraryDefs, LightBeams, ShelfProp, WaxSeal,
} from "./day15-art";
import {
  BOOKS, BOOK_COUNT, SHELVES, STORAGE_KEY, allRead, emptyProgress, markOpened, markRead, paginate, parseProgress,
  type Book, type PoemPage, type Progress,
} from "./day15-biblioteca";

type Mode = "spread" | "single";
type Phase = "fly-in" | "opening" | "open" | "closing" | "fly-out";
type Leaf = { kind: "end" } | { kind: "poem"; page: PoemPage; n: number };
type Turn = { dir: 1 | -1; key: number };

const FLY_MS = 780;
const COVER_MS = 1000;
const TURN_MS = 760;
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pickMode = (): Mode => (window.innerWidth >= 820 && window.innerWidth / window.innerHeight >= 1.05 ? "spread" : "single");

/** Day 15: a fairy-tale castle library where each of the 16 poems of "Arte al arte" is its own book. */
export function Day15() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="bb-launch" aria-label="Entrar a la biblioteca" onClick={() => setOpen(true)}>
        <Library className="bb-launch-icon" strokeWidth={1.8} />
        <span className="bb-launch-label">La biblioteca</span>
      </Button>
      {hydrated && open && createPortal(<Biblioteca onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Biblioteca({ onClose }: { onClose: () => void }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [pulled, setPulled] = useState<number | null>(null);
  const [returning, setReturning] = useState<number | null>(null);
  const [reader, setReader] = useState<{ id: number; phase: Phase } | null>(null);
  const [mode, setMode] = useState<Mode>("spread");
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [ladderRight, setLadderRight] = useState(false);

  const spines = useRef(new Map<number, HTMLButtonElement>());
  const busy = useRef(false);
  const modeRef = useRef<Mode>("spread");

  /* load + save progress, lock page scroll, follow the screen shape */
  useEffect(() => {
    setProgress(parseProgress(localStorage.getItem(STORAGE_KEY)));
    setLoaded(true);
    const m = pickMode();
    modeRef.current = m;
    setMode(m);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onResize = () => {
      const next = pickMode();
      if (next === modeRef.current) return;
      // Keep her place in the poem when the screen turns.
      setAt((s) => (next === "single" ? Math.max(0, 2 * s - 1) : Math.ceil(s / 2)));
      setTurn(null);
      modeRef.current = next;
      setMode(next);
    };
    window.addEventListener("resize", onResize);
    return () => { document.body.style.overflow = prev; window.removeEventListener("resize", onResize); };
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage blocked */ }
    if (allRead(progress)) markDayCompleted(window.localStorage, 15);
  }, [progress, loaded]);

  const book = reader ? BOOKS[reader.id] ?? null : null;
  const pages = useMemo(() => (book ? paginate(book.poem) : []), [book]);
  const leaves: Leaf[] = useMemo(() => {
    const poem = pages.map((page, i): Leaf => ({ kind: "poem", page, n: i + 1 }));
    return mode === "spread" ? [{ kind: "end" }, ...poem] : poem;
  }, [pages, mode]);
  const stops = mode === "spread" ? Math.ceil(leaves.length / 2) : leaves.length;

  const openBook = useCallback((id: number) => {
    if (reader || busy.current) return;
    busy.current = true;
    setPulled(id);
    setProgress((p) => markOpened(p, id));
    const rm = reducedMotion();
    window.setTimeout(() => {
      setPulled(null);
      setAt(0);
      setTurn(null);
      setReader({ id, phase: rm ? "open" : "fly-in" });
      busy.current = false;
    }, rm ? 0 : 340);
  }, [reader]);

  const closeBook = useCallback(() => {
    if (!reader || reader.phase !== "open") return;
    if (reducedMotion()) {
      const id = reader.id;
      setReader(null);
      spines.current.get(id)?.focus();
      return;
    }
    setTurn(null);
    setAt(0);
    setReader({ id: reader.id, phase: "closing" });
  }, [reader]);

  const go = useCallback((dir: 1 | -1) => {
    if (!reader || reader.phase !== "open" || turn) return;
    const next = at + dir;
    if (next < 0 || next >= stops) return;
    if (reducedMotion()) { setAt(next); return; }
    setTurn({ dir, key: Date.now() });
  }, [reader, turn, at, stops]);

  // Finish a page turn.
  useEffect(() => {
    if (!turn) return;
    const t = window.setTimeout(() => { setAt((s) => s + turn.dir); setTurn(null); }, TURN_MS);
    return () => window.clearTimeout(t);
  }, [turn]);

  // Phase timing for cover opening/closing.
  useEffect(() => {
    if (!reader) return;
    if (reader.phase === "opening") {
      const t = window.setTimeout(() => setReader((r) => (r ? { ...r, phase: "open" } : r)), COVER_MS);
      return () => window.clearTimeout(t);
    }
    if (reader.phase === "closing") {
      const t = window.setTimeout(() => setReader((r) => (r ? { ...r, phase: "fly-out" } : r)), COVER_MS);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [reader]);

  // A poem counts as read once its last page is in view.
  useEffect(() => {
    if (!reader || reader.phase !== "open" || turn) return;
    const lastVisible = mode === "spread" ? 2 * at + 1 >= leaves.length - 1 : at === leaves.length - 1;
    if (lastVisible) setProgress((p) => markRead(p, reader.id));
  }, [reader, turn, at, mode, leaves.length]);

  const finishFlyOut = useCallback(() => {
    setReader((r) => {
      if (r) {
        setReturning(r.id);
        window.setTimeout(() => setReturning(null), 700);
        window.setTimeout(() => spines.current.get(r.id)?.focus({ preventScroll: true }), 0);
      }
      return null;
    });
  }, []);

  /* keyboard */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); if (reader) closeBook(); else onClose(); }
      else if (reader && e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (reader && e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reader, closeBook, go, onClose]);

  const readCount = progress.read.length;

  return (
    <section role="dialog" aria-modal="true" aria-label="Biblioteca Arte al arte" className="bb-scene fixed inset-0 z-[60]">
      <LibraryDefs />
      <LibraryBackdrop ladderRight={ladderRight} onLadder={() => setLadderRight((v) => !v)} />
      <Chandelier className="bb-chandelier bb-chandelier-l" />
      <Chandelier className="bb-chandelier bb-chandelier-r" />

      <div className="bb-case-wrap">
        <div className="bb-crown">
          <BookcaseCrown />
          <span className="bb-crown-title">Arte al arte</span>
        </div>
        <div className="bb-case">
          {SHELVES.map((row, ri) => (
            <div key={ri} className="bb-shelf"><div className="bb-shelf-row">
              {row.map((slot, si) => {
                const edge = si <= 1 ? "start" : si >= row.length - 2 ? "end" : "mid";
                if ("book" in slot) {
                  const b = BOOKS[slot.book];
                  if (!b) return null;
                  return (
                    <Spine
                      key={`b${b.id}`}
                      book={b}
                      edge={edge}
                      read={progress.read.includes(b.id)}
                      pulled={pulled === b.id}
                      out={reader?.id === b.id}
                      returning={returning === b.id}
                      disabled={!!reader}
                      onOpen={() => openBook(b.id)}
                      register={(el) => { if (el) spines.current.set(b.id, el); else spines.current.delete(b.id); }}
                    />
                  );
                }
                if (slot.prop === "relleno") return <Filler key={`s${si}`} seed={ri * 7 + si} />;
                return <div key={`s${si}`} className="bb-prop" data-prop={slot.prop}><ShelfProp kind={slot.prop} /></div>;
              })}
            </div></div>
          ))}
        </div>
      </div>

      <LightBeams />

      <header className="bb-hud">
        <p className="bb-counter" aria-live="polite">
          <BookOpenText size={15} strokeWidth={2} aria-hidden />
          <span><strong>{readCount}</strong> de {BOOK_COUNT} leídos</span>
        </p>
        <Button variant="native" type="button" className="bb-icon-btn" aria-label="Salir de la biblioteca" onClick={onClose}><X size={20} /></Button>
      </header>
      {progress.opened.length === 0 && !reader && <p className="bb-hint">Toca un libro para leer su poema</p>}

      {reader && book && (
        <Reader
          key={reader.id}
          book={book}
          phase={reader.phase}
          mode={mode}
          leaves={leaves}
          at={at}
          stops={stops}
          turn={turn}
          origin={() => spines.current.get(reader.id) ?? null}
          onFlownIn={() => setReader((r) => (r && r.phase === "fly-in" ? { ...r, phase: "opening" } : r))}
          onFlownOut={finishFlyOut}
          onClose={closeBook}
          onTurn={go}
          pagesCount={pages.length}
        />
      )}
    </section>
  );
}

/* ---------------- shelf pieces ---------------- */

function Spine({ book, edge, read, pulled, out, returning, disabled, onOpen, register }: {
  book: Book; edge: string; read: boolean; pulled: boolean; out: boolean; returning: boolean; disabled: boolean;
  onOpen: () => void; register: (el: HTMLButtonElement | null) => void;
}) {
  const style = {
    "--c": `var(--bb-cover-${book.cover})`, "--rib": `var(--bb-cover-${book.ribbon})`,
    "--h": book.height, "--w": book.width, "--lean": `${book.lean}deg`,
  } as CSSProperties;
  return (
    <button
      ref={register}
      type="button"
      className="bb-spine"
      style={style}
      data-edge={edge}
      data-lean={book.lean !== 0 ? (book.lean > 0 ? "r" : "l") : undefined}
      data-pull={pulled || undefined}
      data-out={out || undefined}
      data-return={returning || undefined}
      data-read={read || undefined}
      data-light={book.cover === "marfil" || book.cover === "dorado" || undefined}
      aria-label={`${book.poem.numeral}. ${book.poem.title}${read ? " · leído" : ""}`}
      aria-disabled={disabled || undefined}
      onClick={() => { if (!disabled) onOpen(); }}
    >
      <span className="bb-spine-tilt">
        <span className="bb-spine-body" data-tooling={book.tooling}>
          <span className="bb-band bb-band-top" />
          <span className="bb-spine-num">{book.poem.numeral}</span>
          <Emblem name={book.emblem} className="bb-spine-emblem" />
          <span className="bb-spine-title">{book.poem.title}</span>
          <span className="bb-band bb-band-bottom" />
          {read && <span className="bb-spine-seal" aria-hidden />}
        </span>
        <span className="bb-spine-ribbon" aria-hidden />
      </span>
      <span className="bb-tag" aria-hidden>
        <span className="bb-tag-num">{book.poem.numeral}</span>
        <span className="bb-tag-title">{book.poem.title}</span>
      </span>
    </button>
  );
}

const FILLER_TONES = ["cuero", "vino", "medianoche", "esmeralda", "terracota", "zafiro", "violeta", "rosa"];
function Filler({ seed }: { seed: number }) {
  const spines = Array.from({ length: 7 }, (_, i) => {
    const k = (seed * 13 + i * 7) % 17;
    return { tone: FILLER_TONES[(seed + i * 3) % FILLER_TONES.length] ?? "cuero", h: 0.66 + (k % 6) * 0.05, w: 0.42 + (k % 4) * 0.08 };
  });
  return (
    <div className="bb-filler" aria-hidden>
      {spines.map((s, i) => (
        <span key={i} className="bb-filler-spine" style={{ "--c": `var(--bb-cover-${s.tone})`, "--h": s.h, "--w": s.w } as CSSProperties} />
      ))}
    </div>
  );
}

/* ---------------- the open book ---------------- */

function PageView({ leaf, book, side, stamp }: { leaf: Leaf | undefined; book: Book; side: "left" | "right"; stamp: boolean }) {
  if (leaf?.kind === "end") return <div className="bb-page bb-page-end" data-side={side}><Endpaper book={book} /></div>;
  if (!leaf) {
    return (
      <div className="bb-page" data-side={side}>
        <Filigree />
        <div className="bb-page-blank"><Emblem name={book.emblem} className="bb-blank-emblem" /><Flourish className="bb-flourish" /></div>
      </div>
    );
  }
  const { page, n } = leaf;
  return (
    <div className="bb-page" data-side={side}>
      <Filigree />
      <div className="bb-page-inner">
        {page.first && (
          <header className="bb-poem-head">
            <span className="bb-poem-num">{book.poem.numeral}</span>
            <h3 className="bb-poem-title">{book.poem.title}</h3>
            <Flourish className="bb-flourish" />
          </header>
        )}
        <div className="bb-verses">
          {page.verses.map((v, i) => (
            <p key={i} className="bb-verse" data-stanza={v.stanzaStart && i > 0 ? "" : undefined}>{v.text}</p>
          ))}
        </div>
        {page.last && (
          <div className="bb-colophon" data-alone={page.verses.length === 0 || undefined}>
            {page.verses.length === 0 && (
              <>
                <Emblem name={book.emblem} className="bb-fin-emblem" />
                <span className="bb-fin">Fin</span>
                <span className="bb-fin-note">{book.poem.numeral}. {book.poem.title}</span>
              </>
            )}
            {stamp ? <WaxSeal book={book} className="bb-seal" /> : <span className="bb-seal-space" />}
            <Flourish className="bb-flourish bb-flourish-end" />
          </div>
        )}
      </div>
      <span className="bb-folio">{n}</span>
    </div>
  );
}

function Reader({ book, phase, mode, leaves, at, stops, turn, origin, onFlownIn, onFlownOut, onClose, onTurn, pagesCount }: {
  book: Book; phase: Phase; mode: Mode; leaves: Leaf[]; at: number; stops: number; turn: Turn | null;
  origin: () => HTMLElement | null; onFlownIn: () => void; onFlownOut: () => void; onClose: () => void; onTurn: (dir: 1 | -1) => void; pagesCount: number;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const flying = phase === "fly-in" || phase === "fly-out";
  const closed = phase === "fly-in" || phase === "closing" || phase === "fly-out";
  const coverStyle = { "--c": `var(--bb-cover-${book.cover})`, "--rib": `var(--bb-cover-${book.ribbon})` } as CSSProperties;

  // Fly the book between its shelf spot and the reading position.
  useLayoutEffect(() => {
    if (!flying) return;
    const el = flyer.current;
    const target = slot.current;
    const spine = origin();
    if (!el || !target || !spine) { if (phase === "fly-in") onFlownIn(); else onFlownOut(); return; }
    const a = spine.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const [from, to] = phase === "fly-in" ? [a, b] : [b, a];
    const place = (r: DOMRect, turned: boolean) => {
      el.style.left = `${r.left}px`;
      el.style.top = `${r.top}px`;
      el.style.width = `${r.width}px`;
      el.style.height = `${r.height}px`;
      el.style.transform = turned ? "perspective(900px) rotateY(78deg)" : "perspective(900px) rotateY(0deg)";
    };
    el.style.transition = "none";
    place(from, phase === "fly-in");
    el.style.opacity = "1";
    void el.offsetWidth;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        el.style.transition = `left ${FLY_MS}ms var(--bb-ease), top ${FLY_MS}ms var(--bb-ease), width ${FLY_MS}ms var(--bb-ease), height ${FLY_MS}ms var(--bb-ease), transform ${FLY_MS}ms var(--bb-ease), opacity ${FLY_MS}ms ease-in`;
        place(to, phase === "fly-out");
        if (phase === "fly-out") el.style.opacity = "0.4";
      });
    });
    const t = window.setTimeout(() => (phase === "fly-in" ? onFlownIn() : onFlownOut()), FLY_MS + 40);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (phase === "open") nextBtn.current?.focus({ preventScroll: true }); }, [phase]);

  const spread = mode === "spread";
  // What sits under and on the turning leaf.
  let left: Leaf | undefined, right: Leaf | undefined, front: Leaf | undefined, back: Leaf | undefined;
  if (spread) {
    if (turn?.dir === 1) { left = leaves[2 * at]; right = leaves[2 * at + 3]; front = leaves[2 * at + 1]; back = leaves[2 * at + 2]; }
    else if (turn?.dir === -1) { left = leaves[2 * at - 2]; right = leaves[2 * at + 1]; front = leaves[2 * at - 1]; back = leaves[2 * at]; }
    else { left = leaves[2 * at]; right = leaves[2 * at + 1]; }
  } else {
    if (turn?.dir === 1) { right = leaves[at + 1]; front = leaves[at]; }
    else if (turn?.dir === -1) { right = leaves[at]; front = leaves[at - 1]; }
    else right = leaves[at];
  }
  const showCover = phase === "fly-in" || phase === "opening" || phase === "closing";
  const blankBack = !spread;

  const label = (() => {
    if (spread) {
      const a = 2 * at, b = Math.min(2 * at + 1, pagesCount);
      return a === 0 ? `Página 1 de ${pagesCount}` : a === b ? `Página ${a} de ${pagesCount}` : `Páginas ${a}–${b} de ${pagesCount}`;
    }
    return `Página ${at + 1} de ${pagesCount}`;
  })();

  const onDown = (e: RPointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: RPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) onTurn(dx < 0 ? 1 : -1);
  };

  return (
    <div className="bb-reader" data-phase={phase} role="dialog" aria-modal="true" aria-label={`${book.poem.numeral}. ${book.poem.title}`}>
      <button type="button" className="bb-veil" aria-label="Cerrar el libro" tabIndex={-1} onClick={onClose} />
      <div className="bb-stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { swipe.current = null; }}>
        <div className="bb-book" data-mode={mode} data-closed={closed} data-hidden={flying || undefined} style={coverStyle}>
          {spread && (
            <div className="bb-half bb-half-left" data-show={phase === "open" || undefined}>
              <PageView leaf={left} book={book} side="left" stamp={!turn} />
            </div>
          )}
          <div ref={slot} className="bb-half bb-half-right">
            <PageView leaf={right} book={book} side="right" stamp={!turn} />
            <span className="bb-ribbon" aria-hidden />
          </div>
          {turn && (
            <div key={turn.key} className="bb-leaf" data-dir={turn.dir > 0 ? "fwd" : "back"} data-mode={mode}>
              <div className="bb-face bb-face-front"><PageView leaf={front} book={book} side="right" stamp={false} /><span className="bb-leaf-shade" /></div>
              <div className="bb-face bb-face-back">
                {blankBack ? <div className="bb-page bb-page-verso" data-side="left"><Filigree /></div> : <PageView leaf={back} book={book} side="left" stamp={false} />}
                <span className="bb-leaf-shade" />
              </div>
            </div>
          )}
          {showCover && (
            <div className="bb-cover" data-anim={phase === "opening" ? "open" : phase === "closing" ? "close" : "rest"} data-mode={mode}>
              <div className="bb-face bb-face-front"><CoverFace book={book} /></div>
              <div className="bb-face bb-face-back"><Endpaper book={book} /></div>
            </div>
          )}
        </div>
      </div>

      <div className="bb-controls" data-show={phase === "open" || undefined}>
        <Button variant="native" type="button" className="bb-icon-btn" aria-label="Página anterior" disabled={at === 0 || !!turn} onClick={() => onTurn(-1)}><ChevronLeft size={22} /></Button>
        <span className="bb-pageno" aria-live="polite">{label}</span>
        <Button ref={nextBtn} variant="native" type="button" className="bb-icon-btn" aria-label="Página siguiente" disabled={at >= stops - 1 || !!turn} onClick={() => onTurn(1)}><ChevronRight size={22} /></Button>
      </div>
      <Button variant="native" type="button" className="bb-return-btn" data-show={phase === "open" || undefined} onClick={onClose}>
        <Undo2 size={16} aria-hidden /> Devolver a la estantería
      </Button>

      {flying && <div ref={flyer} className="bb-flyer" style={coverStyle} aria-hidden><CoverFace book={book} /></div>}
    </div>
  );
}
