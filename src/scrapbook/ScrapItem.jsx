// Renders the *content* of one scrapbook item. Positioning/rotation is handled
// by the wrapper in Scrapbook.jsx, so new item types only need a case here
// (plus an entry in itemTypes.js if they should be editable / addable).
import { FONTS } from "./itemTypes";


export function ScrapContent({ item }) {
  switch (item.type) {
    case "photo":
      return (
        <figure className={`sb-photo sb-frame-${item.frame || "plain"}`}>
          {item.tape && <span className="sb-tape" aria-hidden="true" />}
          <img src={item.src} alt={item.alt || item.caption || ""} draggable={false} />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      );

    case "note":
      return (
        <div className="sb-note" style={{ background: item.color || "#fff3a8" }}>
          {item.text}
        </div>
      );

    case "text":
      return (
        <div
          className="sb-text"
          style={{
            fontSize: `calc(${item.size || 48} * var(--u))`,
            fontFamily: FONTS[item.font] || FONTS.scribble,
            color: item.color || undefined,
          }}
        >
          {item.text}
        </div>
      );

    default:
      return <div className="sb-note">Unknown item type: {item.type}</div>;
  }
}
