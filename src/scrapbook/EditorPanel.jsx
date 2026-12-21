import { CONTENT_FIELDS } from "./itemTypes";

const LAYOUT_FIELDS = ["x", "y", "w", "h", "rotate", "z"];

function Field({ field, value, onChange }) {
  const { key, label } = field;
  let input;
  if (field.options) {
    input = (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {field.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    );
  } else if (field.checkbox) {
    input = <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />;
  } else if (field.textarea) {
    input = <textarea rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  } else if (field.color) {
    input = <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} />;
  } else if (field.number) {
    input = (
      <input
        type="number"
        value={value ?? ""}
        placeholder="auto"
        onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
      />
    );
  } else {
    input = <input value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} />;
  }
  return (
    <label className="sb-field" key={key}>
      <span>{label}</span>
      {input}
    </label>
  );
}

export function EditorPanel({
  board, items, selected, dirty, showGrid, snap,
  onToggleGrid, onToggleSnap, onUpdateBoard, onUpdateItem, onRemove, onAdd, onSave,
}) {
  const copyJson = () =>
    navigator.clipboard.writeText(JSON.stringify({ board, items }, null, 2));

  return (
    <aside className="sb-editor" onPointerDown={(e) => e.stopPropagation()}>
      <div className="sb-editor-row">
        <strong>Scrapbook editor</strong>
        <button className="sb-primary" onClick={onSave} disabled={!dirty}>
          {dirty ? "Save layout" : "Saved"}
        </button>
      </div>

      <div className="sb-editor-row">
        <button onClick={() => onAdd("photo")}>+ Photo</button>
        <button onClick={() => onAdd("note")}>+ Note</button>
        <button onClick={() => onAdd("text")}>+ Text</button>
      </div>

      <div className="sb-editor-row">
        <label><input type="checkbox" checked={showGrid} onChange={onToggleGrid} /> Grid</label>
        <label><input type="checkbox" checked={snap} onChange={onToggleSnap} /> Snap</label>
        <label className="sb-inline">
          Board height
          <input
            type="number"
            step={board.grid * 5}
            value={board.height}
            onChange={(e) => onUpdateBoard({ height: Number(e.target.value) })}
          />
        </label>
      </div>

      {selected ? (
        <>
          <div className="sb-editor-row">
            <strong>{selected.type}</strong> <code>{selected.id}</code>
            <button className="sb-danger" onClick={() => onRemove(selected.id)}>Delete</button>
          </div>
          <div className="sb-grid-fields">
            {LAYOUT_FIELDS.map((key) => (
              <Field
                key={key}
                field={{ key, label: key, number: true }}
                value={selected[key]}
                onChange={(v) => onUpdateItem(selected.id, { [key]: v })}
              />
            ))}
          </div>
          {(CONTENT_FIELDS[selected.type] || []).map((field) => (
            <Field
              key={field.key}
              field={field}
              value={selected[field.key]}
              onChange={(v) => onUpdateItem(selected.id, { [field.key]: v })}
            />
          ))}
        </>
      ) : (
        <p className="sb-help">
          Click an item to select it. Drag to move · top dot rotates · corner resizes
          (Alt+drag also sets height) · Shift = no snapping · arrows nudge · [ ] layer ·
          Ctrl+D duplicate · Del removes.
        </p>
      )}

      <button className="sb-link" onClick={copyJson}>Copy layout JSON</button>
    </aside>
  );
}
