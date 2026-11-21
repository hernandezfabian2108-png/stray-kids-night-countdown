import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@tanstack/react-router";
import { BookHeart, BookOpen, Check, Eraser, FlipHorizontal2, Image as ImageIcon, Layers, Maximize2, Minus, Pencil, Plus, RotateCcw, RotateCw, Sticker, StickyNote, Trash2, Type, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtDefs, CoverArt, ItemArt, PhotocardView, SleeveSample, StickerArt } from "./day14-art";
import {
  CARDS, EMOJIS, FONTS, INKS, PAGES, SLEEVES, STICKERS, STORAGE_KEY, bringToFront, emptyPages, placeItem, removeItem,
  updateItem, validPages, type FontId, type InkId, type Item, type ItemKind, type Pages, type SleeveId,
} from "./day14-binder";

type Tray = "cards" | "sleeves" | "stickers";
type CoverState = "closed" | "opening" | "open" | "closing";
type Editing = { id: string | null; x: number; y: number; value: string; rot: number; size: number };
type Gesture = { mode: "move" | "rotate" | "scale"; id: string; px: number; py: number; orig: Item; cx: number; cy: number; a0: number; d0: number; moved: boolean; wasSelected: boolean };
type TrayDrag = { kind: ItemKind; value: string; sx: number; sy: number; active: boolean };

const RING_SPOTS = [11, 26, 41, 56, 71, 86];
const BOKEH = Array.from({ length: 16 }, (_, i) => ({ l: (i * 61 + 5) % 100, z: 36 + ((i * 37) % 80), d: -((i * 1.9) % 16), t: 15 + ((i * 7) % 11), tone: i % 3 }));
const SPARKS = Array.from({ length: 22 }, (_, i) => ({ l: (i * 43 + 7) % 100, t: (i * 29 + 11) % 100, d: (i * 0.41) % 3.2, z: 8 + ((i * 7) % 12) }));

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `i${Date.now()}${Math.random().toString(36).slice(2)}`);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function itemLabel(item: Item) {
  if (item.kind === "text") return `Texto: ${item.value}`;
  if (item.kind === "emoji") return `Emoji ${item.value}`;
  if (item.kind === "sticker") return `Sticker ${STICKERS.find((s) => s.id === item.value)?.name ?? ""}`;
  const card = CARDS.find((c) => c.id === item.value);
  return `Photocard de ${card?.member ?? ""}${item.flipped ? ", volteada" : ""}`;
}

/** Day 14: a floating ring binder to decorate with handwriting, stickers, emojis and sleeved photocards. */
export function Day14() {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="native" type="button" className="lb-launch" aria-label="Abrir mi librito STAY" onClick={() => setOpen(true)}>
        <span className="lb-launch-rings" aria-hidden />
        <BookHeart className="lb-launch-icon" strokeWidth={2.2} />
        <span className="lb-launch-label">Mi librito</span>
      </Button>
      {hydrated && open && createPortal(<Librito onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function StaticItems({ items }: { items: Item[] }) {
  return (
    <>
      {items.map((item) => (
        <div key={item.id} className="lb-item" data-kind={item.kind} style={{ left: `${item.x}%`, top: `${item.y}%`, "--s": item.size, "--r": `${item.rot}deg` } as CSSProperties}>
          <div className="lb-item-body lb-item-static"><ItemArt item={item} /></div>
        </div>
      ))}
    </>
  );
}

function PaperDecor({ page }: { page: number }) {
  return (
    <>
      <span className="lb-paper-margin" aria-hidden />
      <span className="lb-paper-tape" aria-hidden />
      {RING_SPOTS.map((y) => <span key={y} className="lb-hole" style={{ top: `${y}%` }} aria-hidden />)}
      <span className="lb-paper-num" aria-hidden>{page + 1} / {PAGES.length}</span>
    </>
  );
}

function Librito({ onClose }: { onClose: () => void }) {
  const [pages, setPages] = useState<Pages>(emptyPages);
  const [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState(0);
  const [cover, setCover] = useState<CoverState>("closed");
  const [turn, setTurn] = useState<{ from: number; to: number; dir: 1 | -1; key: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [tray, setTray] = useState<Tray | null>(null);
  const [trayView, setTrayView] = useState<Tray>("cards");
  const [textMode, setTextMode] = useState(false);
  const [ink, setInk] = useState<InkId>("negro");
  const [font, setFont] = useState<FontId>("mano");
  const [sleeve, setSleeve] = useState<SleeveId>("cristal");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [ghost, setGhost] = useState<{ kind: ItemKind; value: string; x: number; y: number } | null>(null);
  const [shine, setShine] = useState<{ id: string; key: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [dragging, setDragging] = useState(false);

  const sheet = useRef<HTMLDivElement>(null);
  const coverBtn = useRef<HTMLButtonElement>(null);
  const firstTool = useRef<HTMLButtonElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const trayDrag = useRef<TrayDrag | null>(null);
  const pagesRef = useRef(pages);
  pagesRef.current = pages;

  const isOpen = cover === "open";
  const shown = turn && turn.dir < 0 ? turn.from : page;
  const items = pages[shown] ?? [];
  const active = items.find((i) => i.id === selected) ?? null;

  /* load, save, lock page scroll */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data: unknown = JSON.parse(raw);
        if (validPages(data)) setPages(data);
      }
    } catch { /* keep an empty binder */ }
    setLoaded(true);
    coverBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  // Flush the latest pages when the binder closes; registered only after loading so it never overwrites saved work.
  useEffect(() => {
    if (!loaded) return;
    return () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pagesRef.current)); } catch { /* storage full or blocked */ }
    };
  }, [loaded]);
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pages)); } catch { /* storage full or blocked */ }
    }, 250);
    return () => clearTimeout(t);
  }, [pages, loaded]);

  /* cover and page-turn timing */
  useEffect(() => {
    if (cover !== "opening" && cover !== "closing") return;
    const t = setTimeout(() => setCover((c) => (c === "opening" ? "open" : "closed")), reducedMotion() ? 0 : 950);
    return () => clearTimeout(t);
  }, [cover]);
  useEffect(() => {
    if (cover === "open") firstTool.current?.focus({ preventScroll: true });
    if (cover === "closed" && loaded) coverBtn.current?.focus({ preventScroll: true });
  }, [cover, loaded]);
  useEffect(() => {
    if (!turn) return;
    const t = setTimeout(() => setTurn(null), 780);
    return () => clearTimeout(t);
  }, [turn]);

  const updatePage = useCallback((fn: (prev: Item[]) => Item[]) => setPages((prev) => prev.map((p, i) => (i === page ? fn(p) : p))), [page]);
  const patch = (id: string, p: Partial<Omit<Item, "id" | "kind">>) => updatePage((list) => updateItem(list, id, p));

  const toPct = (clientX: number, clientY: number) => {
    const r = sheet.current?.getBoundingClientRect();
    return r ? { x: ((clientX - r.left) / r.width) * 100, y: ((clientY - r.top) / r.height) * 100 } : null;
  };

  const makeItem = (kind: ItemKind, value: string, x: number, y: number): Item => ({
    id: uid(), kind, value, x, y, rot: kind === "card" ? rand(-7, 7) : kind === "text" ? 0 : rand(-14, 14), size: 1,
    ink, font, sleeve: kind === "card" ? sleeve : "ninguna", flipped: false,
  });

  const add = (kind: ItemKind, value: string, x = 50 + rand(-12, 12), y = 48 + rand(-12, 12)) => {
    if (!isOpen || turn) return;
    const item = makeItem(kind, value, x, y);
    updatePage((p) => placeItem(p, item));
    setSelected(item.id);
    if (kind === "card") setShine({ id: item.id, key: Date.now() });
  };

  /* text editing */
  const commitEdit = () => {
    const ed = editing;
    if (!ed) return;
    setEditing(null);
    const value = ed.value.trim();
    if (ed.id) {
      const id = ed.id;
      if (!value) updatePage((p) => removeItem(p, id));
      else patch(id, { value, ink, font });
      setSelected(id);
    } else if (value) {
      const item = { ...makeItem("text", value, ed.x, ed.y), rot: ed.rot, size: ed.size };
      updatePage((p) => placeItem(p, item));
    }
  };
  const startEdit = (item: Item) => {
    setInk(item.ink);
    setFont(item.font);
    setSelected(null);
    setEditing({ id: item.id, x: item.x, y: item.y, value: item.value, rot: item.rot, size: item.size });
  };
  const chooseInk = (id: InkId) => { setInk(id); if (active?.kind === "text") patch(active.id, { ink: id }); };
  const chooseFont = (id: FontId) => { setFont(id); if (active?.kind === "text") patch(active.id, { font: id }); };
  const chooseSleeve = (id: SleeveId) => { setSleeve(id); if (active?.kind === "card") patch(active.id, { sleeve: id }); };

  /* page turns, trays and tools */
  const goTo = (n: number) => {
    if (!isOpen || turn || n === page || n < 0 || n >= PAGES.length) return;
    setSelected(null);
    setConfirm(false);
    if (!reducedMotion()) setTurn({ from: page, to: n, dir: n > page ? 1 : -1, key: Date.now() });
    setPage(n);
  };
  const toggleTray = (t: Tray) => {
    setTextMode(false);
    setTray((cur) => (cur === t ? null : t));
    setTrayView(t);
  };
  const openBook = () => { if (cover === "closed") setCover("opening"); };
  const closeBook = () => {
    setSelected(null); setTray(null); setTextMode(false); setEditing(null); setConfirm(false);
    setCover("closing");
  };

  const flip = (item: Item) => { patch(item.id, { flipped: !item.flipped }); setShine({ id: item.id, key: Date.now() }); };
  const rotateBy = (item: Item, d: number) => patch(item.id, { rot: item.rot + d });
  const resizeBy = (item: Item, f: number) => patch(item.id, { size: item.size * f });
  const remove = (id: string) => { updatePage((p) => removeItem(p, id)); setSelected(null); };

  /* pointer gestures on placed items */
  const startGesture = (e: RPointerEvent<HTMLElement>, item: Item, mode: Gesture["mode"]) => {
    if (e.button !== 0 || turn) return;
    e.stopPropagation();
    const box = (e.currentTarget.closest(".lb-item") as HTMLElement | null)?.getBoundingClientRect();
    const cx = box ? box.left + box.width / 2 : e.clientX;
    const cy = box ? box.top + box.height / 2 : e.clientY;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    gesture.current = { mode, id: item.id, px: e.clientX, py: e.clientY, orig: item, cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), d0: Math.max(10, Math.hypot(e.clientX - cx, e.clientY - cy)), moved: false, wasSelected: selected === item.id };
    if (mode === "move") setSelected(item.id);
    setDragging(true);
  };
  const moveGesture = (e: RPointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g) return;
    if (!g.moved && Math.hypot(e.clientX - g.px, e.clientY - g.py) < 4) return;
    g.moved = true;
    if (g.mode === "move") {
      const r = sheet.current?.getBoundingClientRect();
      if (!r) return;
      patch(g.id, { x: g.orig.x + ((e.clientX - g.px) / r.width) * 100, y: g.orig.y + ((e.clientY - g.py) / r.height) * 100 });
    } else if (g.mode === "rotate") {
      const a = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
      patch(g.id, { rot: g.orig.rot + ((a - g.a0) * 180) / Math.PI });
    } else {
      patch(g.id, { size: (g.orig.size * Math.hypot(e.clientX - g.cx, e.clientY - g.cy)) / g.d0 });
    }
  };
  const endGesture = () => {
    const g = gesture.current;
    gesture.current = null;
    setDragging(false);
    if (!g || g.mode !== "move") return;
    if (g.moved) { updatePage((p) => bringToFront(p, g.id)); return; }
    if (g.orig.kind === "card") { if (g.wasSelected) flip(g.orig); else setShine({ id: g.id, key: Date.now() }); }
    if (g.orig.kind === "text" && g.wasSelected) startEdit(g.orig);
  };
  const cancelGesture = () => { gesture.current = null; setDragging(false); };

  const onItemKey = (e: RKeyboardEvent<HTMLElement>, item: Item) => {
    const step = e.shiftKey ? 6 : 2;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const mv = moves[e.key];
    if (mv) { e.preventDefault(); patch(item.id, { x: item.x + mv[0], y: item.y + mv[1] }); return; }
    if (e.key === "r") { e.preventDefault(); rotateBy(item, 15); }
    if (e.key === "R") { e.preventDefault(); rotateBy(item, -15); }
    if (e.key === "+" || e.key === "=") { e.preventDefault(); resizeBy(item, 1.12); }
    if (e.key === "-") { e.preventDefault(); resizeBy(item, 1 / 1.12); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(item.id); }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (item.kind === "card") flip(item);
      if (item.kind === "text") startEdit(item);
    }
  };

  /* dragging from a tray onto the sheet; a plain tap places it in the middle */
  const pickProps = (kind: ItemKind, value: string) => ({
    onPointerDown: (e: RPointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      trayDrag.current = { kind, value, sx: e.clientX, sy: e.clientY, active: false };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    },
    onPointerMove: (e: RPointerEvent<HTMLButtonElement>) => {
      const d = trayDrag.current;
      if (!d) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
        d.active = true;
        setDragging(true);
      }
      setGhost({ kind, value, x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e: RPointerEvent<HTMLButtonElement>) => {
      const d = trayDrag.current;
      trayDrag.current = null;
      setGhost(null);
      setDragging(false);
      if (!d) return;
      if (!d.active) { add(kind, value); return; }
      const pos = toPct(e.clientX, e.clientY);
      if (pos && pos.x >= 0 && pos.x <= 100 && pos.y >= 0 && pos.y <= 100) add(kind, value, pos.x, pos.y);
    },
    onPointerCancel: () => { trayDrag.current = null; setGhost(null); setDragging(false); },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => { if (e.detail === 0) add(kind, value); },
  });

  const onSheetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isOpen || turn) return;
    if ((e.target as HTMLElement).closest(".lb-item, .lb-editor")) return;
    if (textMode) {
      const pos = toPct(e.clientX, e.clientY);
      if (pos) { setSelected(null); setEditing({ id: null, x: pos.x, y: pos.y, value: "", rot: 0, size: 1 }); }
    } else setSelected(null);
  };

  /* Escape always steps back one layer */
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    if (e.key !== "Escape") return;
    if (confirm) setConfirm(false);
    else if (editing) setEditing(null);
    else if (tray) setTray(null);
    else if (selected) setSelected(null);
    else if (textMode) setTextMode(false);
    else onClose();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const keepFocus = { onPointerDown: (e: RPointerEvent) => e.preventDefault() };
  const inkChooser = (
    <>
      {INKS.map((n) => (
        <Button key={n.id} variant="native" type="button" className="lb-swatch" data-ink={n.id} aria-label={`Tinta ${n.name}`} title={n.name} aria-pressed={(active?.kind === "text" ? active.ink : ink) === n.id} onClick={() => chooseInk(n.id)} {...keepFocus} />
      ))}
      <span className="lb-context-sep" aria-hidden />
      {FONTS.map((f) => (
        <Button key={f.id} variant="native" type="button" className="lb-chip lb-chip-font" data-font={f.id} aria-pressed={(active?.kind === "text" ? active.font : font) === f.id} onClick={() => chooseFont(f.id)} {...keepFocus}>{f.name}</Button>
      ))}
    </>
  );

  let hint = "";
  if (!isOpen) hint = "";
  else if (editing) hint = "Escribe y pulsa Enter para pegar";
  else if (textMode) hint = "Toca la hoja donde quieras escribir";
  else if (!active) hint = tray ? "Toca o arrastra hasta la hoja" : "Elige una herramienta para decorar";

  const editingItem = editing?.id ?? null;
  const ghostItem = ghost ? { ...makeItem(ghost.kind, ghost.value, 0, 0), rot: -6 } : null;
  const activeCard = active?.kind === "card" ? CARDS.find((c) => c.id === active.value) : undefined;

  return (
    <section role="dialog" aria-modal="true" aria-label="Mi librito STAY" className="lb-scene" data-cover={cover} data-tray={tray ? "open" : "closed"} data-text={textMode} data-dragging={dragging}>
      <ArtDefs />
      <div className="lb-ambient" aria-hidden>
        <span className="lb-rays" />
        {BOKEH.map((b, i) => <span key={i} className="lb-bokeh" data-tone={b.tone} style={{ "--l": `${b.l}%`, "--z": `${b.z}px`, "--d": `${b.d}s`, "--t": `${b.t}s` } as CSSProperties} />)}
        {SPARKS.map((s, i) => <span key={i} className="lb-spark" style={{ "--l": `${s.l}%`, "--tp": `${s.t}%`, "--d": `${s.d}s`, "--z": `${s.z}px` } as CSSProperties} />)}
      </div>

      <header className="lb-header">
        <div>
          <p className="lb-kicker">Día 14 · Stray Kids</p>
          <h2 className="lb-title">Mi librito STAY</h2>
        </div>
        <Button variant="native" type="button" className="lb-round" aria-label="Volver a la puerta" title="Volver a la puerta" onClick={onClose}><X size={20} strokeWidth={2.6} /></Button>
      </header>

      <div className="lb-stage">
        <div className="lb-float">
          <div className="lb-book" data-turning={turn ? "true" : "false"}>
            <div className="lb-board" aria-hidden />
            <nav className="lb-tabs" role="tablist" aria-label="Hojas del librito">
              {PAGES.map((p, i) => (
                <Button key={p.id} variant="native" type="button" role="tab" data-tab={p.id} aria-selected={i === page} aria-label={`Hoja ${i + 1}: ${p.name}`} className="lb-tab" tabIndex={isOpen ? 0 : -1} onClick={() => goTo(i)}>
                  <span>{p.name}</span>
                </Button>
              ))}
            </nav>
            <div ref={sheet} className="lb-sheet lb-paper" data-tab={PAGES[shown]?.id} role="region" aria-label={`Hoja ${shown + 1}, ${PAGES[shown]?.name}`} onClick={onSheetClick}>
              <PaperDecor page={shown} />
              {items.filter((i) => i.id !== editingItem).map((item) => {
                const isSel = selected === item.id && isOpen;
                return (
                  <div key={item.id} className="lb-item" data-kind={item.kind} data-selected={isSel} style={{ left: `${item.x}%`, top: `${item.y}%`, "--s": item.size, "--r": `${item.rot}deg` } as CSSProperties}>
                    <div role="button" tabIndex={isOpen ? 0 : -1} aria-label={itemLabel(item)} aria-pressed={isSel} className="lb-item-body"
                      onPointerDown={(e) => startGesture(e, item, "move")} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={cancelGesture}
                      onFocus={() => setSelected(item.id)} onKeyDown={(e) => onItemKey(e, item)}>
                      <ItemArt item={item} shineKey={shine?.id === item.id ? shine.key : 0} />
                    </div>
                    {isSel && (
                      <>
                        <Button variant="native" type="button" tabIndex={-1} className="lb-handle lb-handle-rotate" aria-label="Girar" title="Arrastra para girar"
                          onPointerDown={(e) => startGesture(e, item, "rotate")} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={cancelGesture}><RotateCw size={15} strokeWidth={2.6} /></Button>
                        <Button variant="native" type="button" tabIndex={-1} className="lb-handle lb-handle-scale" aria-label="Cambiar tamaño" title="Arrastra para cambiar el tamaño"
                          onPointerDown={(e) => startGesture(e, item, "scale")} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={cancelGesture}><Maximize2 size={14} strokeWidth={2.6} /></Button>
                        <Button variant="native" type="button" className="lb-handle lb-handle-delete" aria-label="Quitar de la hoja" title="Quitar" onPointerDown={(e) => e.stopPropagation()} onClick={() => remove(item.id)}><X size={14} strokeWidth={3} /></Button>
                      </>
                    )}
                  </div>
                );
              })}
              {editing && (
                <textarea
                  autoFocus
                  className="lb-editor"
                  data-ink={ink}
                  data-font={font}
                  rows={2}
                  maxLength={240}
                  placeholder="Escribe aquí…"
                  aria-label="Texto para la hoja"
                  value={editing.value}
                  style={{ left: `${editing.x}%`, top: `${editing.y}%`, "--s": editing.size, "--r": `${editing.rot}deg` } as CSSProperties}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commitEdit(); }
                  }}
                />
              )}
              {isOpen && items.length === 0 && !editing && <p className="lb-empty">Esta hoja espera tus recuerdos</p>}
            </div>
            {turn && (
              <div key={turn.key} className="lb-turn lb-paper" data-dir={turn.dir} data-tab={PAGES[turn.dir > 0 ? turn.from : turn.to]?.id} aria-hidden>
                <PaperDecor page={turn.dir > 0 ? turn.from : turn.to} />
                <StaticItems items={pages[turn.dir > 0 ? turn.from : turn.to] ?? []} />
              </div>
            )}
            <Button ref={coverBtn} variant="native" type="button" className="lb-cover" data-state={cover} aria-label="Abrir el librito" aria-hidden={cover !== "closed"} tabIndex={cover === "closed" ? 0 : -1} onClick={openBook}>
              <CoverArt />
              <span className="lb-cover-inside" aria-hidden />
            </Button>
            <div className="lb-rings" aria-hidden>{RING_SPOTS.map((y) => <span key={y} className="lb-ring" style={{ top: `${y}%` }} />)}</div>
          </div>
        </div>
        <span className="lb-ground" aria-hidden />
      </div>

      {cover === "closed" && <p className="lb-closed-hint">Toca la portada para abrir tu librito</p>}

      {isOpen && (
        <>
          <nav className="lb-toolbar" aria-label="Herramientas">
            <Button ref={firstTool} variant="native" type="button" className="lb-tool" aria-pressed={textMode} title="Escribir" aria-label="Escribir" onClick={() => { setTextMode((v) => !v); setTray(null); setSelected(null); }}><Type size={20} /><span>Escribir</span></Button>
            <Button variant="native" type="button" className="lb-tool" aria-pressed={tray === "cards"} title="Photocards" aria-label="Photocards" onClick={() => toggleTray("cards")}><ImageIcon size={20} /><span>Photocards</span></Button>
            <Button variant="native" type="button" className="lb-tool" aria-pressed={tray === "sleeves"} title="Sobres transparentes" aria-label="Sobres transparentes" onClick={() => toggleTray("sleeves")}><Layers size={20} /><span>Sobres</span></Button>
            <Button variant="native" type="button" className="lb-tool" aria-pressed={tray === "stickers"} title="Stickers y emojis" aria-label="Stickers y emojis" onClick={() => toggleTray("stickers")}><Sticker size={20} /><span>Stickers</span></Button>
            <span className="lb-tool-sep" aria-hidden />
            <Button variant="native" type="button" className="lb-tool" title="Pasar página" aria-label="Pasar página" onClick={() => goTo((page + 1) % PAGES.length)}><StickyNote size={20} /><span>Pasar hoja</span></Button>
            <Button variant="native" type="button" className="lb-tool" title="Limpiar esta hoja" aria-label="Limpiar esta hoja" disabled={(pages[page] ?? []).length === 0} onClick={() => setConfirm(true)}><Eraser size={20} /><span>Limpiar</span></Button>
            <Button variant="native" type="button" className="lb-tool" title="Cerrar librito" aria-label="Cerrar librito" onClick={closeBook}><BookOpen size={20} /><span>Cerrar</span></Button>
          </nav>

          <div className="lb-context" role="toolbar" aria-label="Opciones">
            {(editing || (textMode && !active)) && inkChooser}
            {!editing && active && (
              <>
                <Button variant="native" type="button" className="lb-chip" aria-label="Girar a la izquierda" title="Girar a la izquierda" onClick={() => rotateBy(active, -15)}><RotateCcw size={16} /></Button>
                <Button variant="native" type="button" className="lb-chip" aria-label="Girar a la derecha" title="Girar a la derecha" onClick={() => rotateBy(active, 15)}><RotateCw size={16} /></Button>
                <Button variant="native" type="button" className="lb-chip" aria-label="Más pequeño" title="Más pequeño" onClick={() => resizeBy(active, 1 / 1.15)}><Minus size={16} /></Button>
                <Button variant="native" type="button" className="lb-chip" aria-label="Más grande" title="Más grande" onClick={() => resizeBy(active, 1.15)}><Plus size={16} /></Button>
                {active.kind === "card" && (
                  <>
                    <Button variant="native" type="button" className="lb-chip" onClick={() => flip(active)}><FlipHorizontal2 size={16} />{active.flipped ? "Ver frente" : "Voltear"}</Button>
                    <Button variant="native" type="button" className="lb-chip" onClick={() => toggleTray("sleeves")}><Layers size={16} />{SLEEVES.find((s) => s.id === active.sleeve)?.name}</Button>
                  </>
                )}
                {active.kind === "text" && (
                  <>
                    {inkChooser}
                    <Button variant="native" type="button" className="lb-chip" onClick={() => startEdit(active)}><Pencil size={16} />Editar</Button>
                  </>
                )}
                <Button variant="native" type="button" className="lb-chip" aria-label="Quitar" title="Quitar" onClick={() => remove(active.id)}><Trash2 size={16} /></Button>
                <Button variant="native" type="button" className="lb-chip lb-chip-primary" onClick={() => setSelected(null)}><Check size={16} />Listo</Button>
              </>
            )}
            {hint && <span className="lb-context-hint" aria-live="polite">{hint}</span>}
          </div>
        </>
      )}

      <aside className="lb-tray" data-open={isOpen && tray !== null} data-view={trayView} aria-hidden={!(isOpen && tray)} aria-label="Bandeja">
        <div className="lb-tray-head">
          <div>
            <h3>{trayView === "cards" ? "Photocards" : trayView === "sleeves" ? "Sobres transparentes" : "Stickers y emojis"}</h3>
            <p>
              {trayView === "cards" && "Toca para pegar o arrástrala a la hoja"}
              {trayView === "sleeves" && (activeCard ? `Guarda la photocard de ${activeCard.member} en un sobre` : "Elige el sobre de tus próximas photocards o toca una ya pegada")}
              {trayView === "stickers" && "Arrástralos, gíralos y cámbiales el tamaño"}
            </p>
          </div>
          <Button variant="native" type="button" className="lb-round lb-round-sm" aria-label="Cerrar bandeja" tabIndex={tray ? 0 : -1} onClick={() => setTray(null)}><X size={16} strokeWidth={2.6} /></Button>
        </div>
        <div className="lb-tray-body">
          {trayView === "cards" && (
            <div className="lb-tray-grid" data-kind="card">
              {CARDS.map((c) => (
                <Button key={c.id} variant="native" type="button" className="lb-pick" tabIndex={tray ? 0 : -1} aria-label={`Pegar photocard de ${c.member}, era ${c.era}`} {...pickProps("card", c.id)}>
                  <PhotocardView id={c.id} sleeve={sleeve} />
                  <span className="lb-pick-label">{c.member}</span>
                </Button>
              ))}
            </div>
          )}
          {trayView === "sleeves" && (
            <div className="lb-tray-grid" data-kind="sleeve">
              {SLEEVES.map((s) => (
                <Button key={s.id} variant="native" type="button" className="lb-pick" tabIndex={tray ? 0 : -1} aria-pressed={(active?.kind === "card" ? active.sleeve : sleeve) === s.id} onClick={() => chooseSleeve(s.id)}>
                  <SleeveSample sleeve={s.id} />
                  <span className="lb-pick-label">{s.name}</span>
                </Button>
              ))}
            </div>
          )}
          {trayView === "stickers" && (
            <>
              <p className="lb-tray-section">Stickers</p>
              <div className="lb-tray-grid" data-kind="sticker">
                {STICKERS.map((s) => (
                  <Button key={s.id} variant="native" type="button" className="lb-pick" tabIndex={tray ? 0 : -1} aria-label={`Pegar sticker ${s.name}`} title={s.name} {...pickProps("sticker", s.id)}>
                    <StickerArt id={s.id} />
                  </Button>
                ))}
              </div>
              <p className="lb-tray-section">Emojis</p>
              <div className="lb-tray-grid" data-kind="emoji">
                {EMOJIS.map((em) => (
                  <Button key={em} variant="native" type="button" className="lb-pick lb-pick-emoji" tabIndex={tray ? 0 : -1} aria-label={`Pegar emoji ${em}`} {...pickProps("emoji", em)}>{em}</Button>
                ))}
              </div>
            </>
          )}
        </div>
      </aside>

      {ghost && ghostItem && (
        <div className="lb-ghost" data-kind={ghost.kind} style={{ left: ghost.x, top: ghost.y }} aria-hidden>
          <ItemArt item={ghostItem} />
        </div>
      )}

      {confirm && (
        <div className="lb-confirm-backdrop" onClick={() => setConfirm(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="lb-confirm-title" className="lb-confirm" onClick={(e) => e.stopPropagation()}>
            <h3 id="lb-confirm-title">¿Limpiar la hoja {PAGES[page]?.name}?</h3>
            <p>Las demás hojas se quedan tal como están.</p>
            <div className="lb-confirm-actions">
              <Button variant="native" type="button" className="lb-chip" autoFocus onClick={() => setConfirm(false)}>Cancelar</Button>
              <Button variant="native" type="button" className="lb-chip lb-chip-primary" onClick={() => { updatePage(() => []); setSelected(null); setConfirm(false); }}><Eraser size={16} />Limpiar hoja</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
