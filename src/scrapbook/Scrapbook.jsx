import { useCallback, useEffect, useRef, useState } from "react";
import { ScrapContent } from "./ScrapItem";
import { NEW_ITEMS } from "./itemTypes";
import { FONT_FAMILIES } from "../notebook/constants";
import { EditorPanel } from "./EditorPanel";
import "../notebook/fonts.css";
import "./scrapbook.css";

// Editing is only possible on the dev server, with ?edit in the URL.
const EDIT_MODE =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has("edit");

/**
 * A free-form board. Every item is placed in "board units": the board is
 * `board.width` units wide and is scaled to fit the screen, so a layout looks
 * identical at any desktop width. Below 700px the items stack into a column
 * (see scrapbook.css).
 */
export function Scrapbook({ layout }) {
  const [board, setBoard] = useState(layout.board);
  const [items, setItems] = useState(layout.items);
  const [selectedId, setSelectedId] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [snap, setSnap] = useState(true);
  const [dirty, setDirty] = useState(false);
  const boardRef = useRef(null);

  const snapTo = useCallback(
    (v, free) => (snap && !free ? Math.round(v / board.grid) * board.grid : Math.round(v)),
    [snap, board.grid]
  );

  const updateItem = useCallback((id, patch) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    setDirty(true);
  }, []);

  const updateBoard = (patch) => {
    setBoard((b) => ({ ...b, ...patch }));
    setDirty(true);
  };

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setSelectedId(null);
    setDirty(true);
  }, []);

  const addItem = useCallback(
    (type, base = NEW_ITEMS[type]) => {
      const rect = boardRef.current.getBoundingClientRect();
      const scale = rect.width / board.width;
      // Drop it in the middle of what's currently on screen.
      const centerY = (window.innerHeight / 2 - rect.top) / scale;
      const item = {
        rotate: 0,
        ...base,
        type,
        id: `${type}-${Date.now().toString(36)}`,
        x: snapTo(board.width / 2 - base.w / 2),
        y: snapTo(Math.max(0, centerY - 100)),
        z: Math.max(1, ...items.map((i) => i.z || 1)) + 1,
      };
      setItems((prev) => [...prev, item]);
      setSelectedId(item.id);
      setDirty(true);
    },
    [board.width, items, snapTo]
  );

  // ---- Pointer interactions: move / rotate / resize -----------------------
  const startGesture = (e, item, mode) => {
    if (!EDIT_MODE || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(item.id);

    const scale = boardRef.current.getBoundingClientRect().width / board.width;
    const el = e.currentTarget.closest(".sb-item");
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const start = { px: e.clientX, py: e.clientY, ...item, h0: item.h ?? el.offsetHeight / scale };

    const onMove = (ev) => {
      const dx = (ev.clientX - start.px) / scale;
      const dy = (ev.clientY - start.py) / scale;
      const free = ev.shiftKey; // hold Shift to ignore snapping

      if (mode === "move") {
        updateItem(item.id, { x: snapTo(start.x + dx, free), y: snapTo(start.y + dy, free) });
      } else if (mode === "rotate") {
        // Handle sits above the item, so "straight up" = 0deg.
        let deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
        if (deg > 180) deg -= 360;
        deg = free ? Math.round(deg * 2) / 2 : Math.round(deg / 5) * 5;
        updateItem(item.id, { rotate: deg });
      } else if (mode === "resize") {
        // Project the drag onto the item's own (rotated) axes.
        const rad = ((start.rotate || 0) * Math.PI) / 180;
        const along = dx * Math.cos(rad) + dy * Math.sin(rad);
        const patch = { w: Math.max(board.grid * 2, snapTo(start.w + along, free)) };
        if (start.h != null || ev.altKey) {
          const across = -dx * Math.sin(rad) + dy * Math.cos(rad);
          patch.h = Math.max(board.grid * 2, snapTo(start.h0 + across, free));
        }
        updateItem(item.id, patch);
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // ---- Keyboard shortcuts --------------------------------------------------
  useEffect(() => {
    if (!EDIT_MODE) return;
    const onKey = (e) => {
      if (e.target.closest("input, textarea, select")) return;
      const item = items.find((i) => i.id === selectedId);
      if (!item) return;
      const step = e.shiftKey ? 1 : board.grid;
      const nudge = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];

      if (nudge) {
        updateItem(item.id, { x: item.x + nudge[0], y: item.y + nudge[1] });
      } else if (e.key === "]") {
        updateItem(item.id, { z: (item.z || 1) + 1 });
      } else if (e.key === "[") {
        updateItem(item.id, { z: Math.max(0, (item.z || 1) - 1) });
      } else if (e.key === "Delete" || e.key === "Backspace") {
        removeItem(item.id);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "d" && (e.ctrlKey || e.metaKey)) {
        const { id: _id, type, x, y, ...rest } = item;
        addItem(type, { ...rest, x: x + board.grid, y: y + board.grid });
      } else {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, selectedId, board.grid, updateItem, removeItem, addItem]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async () => {
    const res = await fetch("/__scrapbook/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ board, items }),
    });
    if (res.ok) setDirty(false);
    else alert(`Save failed: ${await res.text()}`);
  };

  // ---- Render --------------------------------------------------------------
  return (
    <div className={`sb-viewport ${EDIT_MODE ? "sb-editing" : ""}`}>
      <div
        ref={boardRef}
        className={`sb-board ${EDIT_MODE && showGrid ? "sb-show-grid" : ""}`}
        style={{ "--board-w": board.width, "--board-h": board.height, "--grid": board.grid, "--font-scribble": FONT_FAMILIES.scribble }}
        onPointerDown={() => EDIT_MODE && setSelectedId(null)}
      >
        {items.map((item) => {
          const selected = EDIT_MODE && item.id === selectedId;
          const Wrapper = item.href && !EDIT_MODE ? "a" : "div";
          return (
            <Wrapper
              key={item.id}
              className={`sb-item sb-type-${item.type} ${selected ? "sb-selected" : ""}`}
              data-h={item.h != null ? "" : undefined}
              style={{
                "--x": item.x,
                "--y": item.y,
                "--w": item.w,
                "--h": item.h,
                "--r": item.rotate || 0,
                zIndex: item.z ?? 1,
                order: Math.round(item.y * 10000 + item.x), // mobile stacking order
              }}
              {...(Wrapper === "a" && { href: item.href, target: "_blank", rel: "noreferrer" })}
              onPointerDown={(e) => startGesture(e, item, "move")}
            >
              <ScrapContent item={item} />
              {selected && (
                <>
                  <span className="sb-handle sb-rotate" onPointerDown={(e) => startGesture(e, item, "rotate")} />
                  <span className="sb-handle sb-resize" onPointerDown={(e) => startGesture(e, item, "resize")} />
                </>
              )}
            </Wrapper>
          );
        })}
      </div>

      {EDIT_MODE && (
        <EditorPanel
          board={board}
          items={items}
          selected={items.find((i) => i.id === selectedId)}
          dirty={dirty}
          showGrid={showGrid}
          snap={snap}
          onToggleGrid={() => setShowGrid((v) => !v)}
          onToggleSnap={() => setSnap((v) => !v)}
          onUpdateBoard={updateBoard}
          onUpdateItem={updateItem}
          onRemove={removeItem}
          onAdd={addItem}
          onSave={save}
        />
      )}
    </div>
  );
}
