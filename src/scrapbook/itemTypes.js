// Shared config for scrapbook item types.

export const FONTS = {
  hand: "'Caveat', cursive",
  type: "'Special Elite', 'Courier New', monospace",
  sans: "'Inter', sans-serif",
};

// Fields the editor's inspector shows for each type (beyond x/y/w/h/rotate/z).
export const CONTENT_FIELDS = {
  photo: [
    { key: "src", label: "Image path" },
    { key: "caption", label: "Caption" },
    { key: "frame", label: "Frame", options: ["polaroid", "plain"] },
    { key: "tape", label: "Tape", checkbox: true },
    { key: "href", label: "Link" },
  ],
  note: [
    { key: "text", label: "Text", textarea: true },
    { key: "color", label: "Color", color: true },
    { key: "href", label: "Link" },
  ],
  text: [
    { key: "text", label: "Text", textarea: true },
    { key: "size", label: "Size", number: true },
    { key: "font", label: "Font", options: Object.keys(FONTS) },
    { key: "color", label: "Color", color: true },
    { key: "href", label: "Link" },
  ],
};

export const NEW_ITEMS = {
  photo: { w: 320, src: "/projects/website-icon.png", caption: "caption", frame: "polaroid", tape: true },
  note: { w: 280, text: "new note", color: "#fff3a8" },
  text: { w: 360, text: "Heading", size: 56, font: "hand" },
};
