// Generates the scrapbook asset kit into public/scrapbook/.
//   npm run assets:scrapbook
// Every asset is built from the same texture / shadow / ink filters below, so
// tweaking one of those (or the palette) restyles the whole kit consistently.

import { mkdirSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import {
  ARROW_BLOCK, ARROW_DASHES, ARROW_FIRST_SEED, ARROW_HEAD, ARROW_SAMPLES, ARROW_SHAPES, ARROW_TAPERS, ARROW_TOOLS,
  DIVIDER_FIRST_SEED, DIVIDER_MARGIN, DIVIDER_SAMPLES, DIVIDER_SHAPES, DIVIDER_TAPERS, BORDER, BORDER_MOTIFS, FOLDERS, HIGHLIGHTER, KIT_COLOR_NAMES, NAVY_INK, PAPER_CLIP, SHADOW_COLOR, STICKY_NOTE, TAPE,
} from "./constants.mjs";

// Permanent Marker (Apache 2.0, see fonts/LICENSE.txt). Text is converted to
// outlines so it looks identical everywhere, with no font needed at view time.
const MARKER = opentype.loadSync(fileURLToPath(new URL("./fonts/PermanentMarker-Regular.ttf", import.meta.url)));

/** Handwritten text as SVG paths: each letter gets a tiny random tilt and baseline shift. */
function handwriting(text, { x, y, size, anchor = "start", seed = 1, font = MARKER, tilt = 4, bounce = 1.2 }) {
  const r = rng(seed);
  const width = font.getAdvanceWidth(text, size);
  const x0 = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
  return font.getPaths(text, x0, y, size).map((p) => {
    const d = p.toPathData(1);
    if (!d) return "";
    const b = p.getBoundingBox();
    const cx = f((b.x1 + b.x2) / 2), cy = f((b.y1 + b.y2) / 2);
    return `<path d="${d}" transform="translate(0 ${f((r() - 0.5) * 2 * bounce)}) rotate(${f((r() - 0.5) * 2 * tilt)} ${cx} ${cy})"/>`;
  }).join("");
}

// SCRAPBOOK_OUT builds the kit somewhere else (e.g. a scratch folder to preview changes) instead of public/scrapbook/.
const OUT = process.env.SCRAPBOOK_OUT
  ? resolve(process.env.SCRAPBOOK_OUT)
  : fileURLToPath(new URL("../../public/scrapbook/", import.meta.url));
mkdirSync(OUT, { recursive: true });
// The folder is fully generated: clear old SVGs and type folders so removed assets disappear.
for (const entry of readdirSync(OUT, { withFileTypes: true })) {
  const entryPath = join(OUT, entry.name);
  if (entry.isDirectory()) rmSync(entryPath, { recursive: true });
  else if (entry.name.endsWith(".svg")) unlinkSync(entryPath);
}

// ---------------------------------------------------------------- palette
const PAL = {
  paper: "#f7f2e5",
  paperWhite: "#fcfaf3",
  fiber: "#fffef9",
  rule: "#8eaed4",
  margin: "#d97b7d",
  grid: "#9fbde0",
  ink: NAVY_INK,
  coverBlue: "#2f5ea8",
  leather: "#3d2b21",
  spine: "#b44a30",
  gold: "#c8964f",
  shadow: SHADOW_COLOR,
};

// ---------------------------------------------------------------- helpers
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => +n.toFixed(1);
const poly = (pts) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L") + " Z";

const manifest = [];
let GROUP = "";

/** name is the path inside public/scrapbook/ without ".svg", e.g. "connectors/tape/masking-long". */
function write(name, [x, y, w, h], defs, body, { stretch = false } = {}) {
  // stretch: the image may be scaled to any box (e.g. a highlight sized to the text behind it).
  const aspectRatio = stretch ? ` preserveAspectRatio="none"` : "";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"${aspectRatio}>\n` +
    `<defs>\n${defs}\n</defs>\n${body}\n</svg>\n`;
  const filePath = join(OUT, `${name}.svg`);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, svg);
  manifest.push({ name, file: `${name}.svg`, width: w, height: h, group: GROUP });
}

// ---------------------------------------------------------------- filters
const R_ONLY = "1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1";
const lin = (s, i) =>
  ["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="${s}" intercept="${i}"/>`).join("");

/** Paper/cardboard/leather surface: fine grain × blotchy ageing × embossed relief. */
function texture(id, o = {}) {
  const {
    grain = 0.3, grainFreq = 0.85, blotch = 0.1, blotchFreq = 0.012,
    relief = 0, reliefFreq = 0.06, reliefScale = 2, seed = 1, stitch = false,
  } = o;
  const st = stitch ? ' stitchTiles="stitch"' : "";
  const p = [
    `<feTurbulence type="fractalNoise" baseFrequency="${grainFreq}" numOctaves="3" seed="${seed}"${st} result="t1"/>`,
    `<feColorMatrix in="t1" type="matrix" values="${R_ONLY}" result="g1"/>`,
    `<feComponentTransfer in="g1" result="n1">${lin(grain, 1 - grain * 0.6)}</feComponentTransfer>`,
  ];
  const layers = ["n1"];
  if (blotch) {
    p.push(
      `<feTurbulence type="fractalNoise" baseFrequency="${blotchFreq}" numOctaves="4" seed="${seed + 3}"${st} result="t2"/>`,
      `<feColorMatrix in="t2" type="matrix" values="${R_ONLY}" result="g2"/>`,
      // warm-tinted: blue drops faster than red, so stains yellow instead of graying
      `<feComponentTransfer in="g2" result="n2"><feFuncR type="linear" slope="${blotch * 1.2}" intercept="${1 - blotch * 0.8}"/><feFuncG type="linear" slope="${blotch * 1.6}" intercept="${1 - blotch * 1.1}"/><feFuncB type="linear" slope="${blotch * 2.2}" intercept="${1 - blotch * 1.6}"/></feComponentTransfer>`
    );
    layers.push("n2");
  }
  if (relief) {
    p.push(
      `<feTurbulence type="fractalNoise" baseFrequency="${reliefFreq}" numOctaves="4" seed="${seed + 5}"${st} result="t3"/>`,
      `<feDiffuseLighting in="t3" surfaceScale="${reliefScale}" diffuseConstant="1" lighting-color="#fff" result="l3"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>`,
      `<feComponentTransfer in="l3" result="n3">${lin(relief, 1 - relief * 0.85)}</feComponentTransfer>`
    );
    layers.push("n3");
  }
  let prev = "SourceGraphic";
  layers.forEach((l, i) => {
    p.push(`<feBlend in="${prev}" in2="${l}" mode="multiply" result="m${i}"/>`);
    prev = `m${i}`;
  });
  p.push(`<feComposite in="${prev}" in2="SourceGraphic" operator="in"/>`);
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${p.join("")}</filter>`;
}

/** Two-layer drop shadow: tight contact shadow + soft ambient one, warm-tinted. */
function shadow(id, o = {}) {
  const { near = 0.3, far = 0.18, blur = 7, dx = 1.5, dy = 6, nearBlur = 0.8, nearDx = 0, nearDy = 0.8 } = o;
  return `<filter id="${id}" x="-40%" y="-40%" width="180%" height="190%" color-interpolation-filters="sRGB">
<feFlood flood-color="${PAL.shadow}" result="c"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="${nearBlur}" result="b1"/><feOffset in="b1" dx="${nearDx}" dy="${nearDy}" result="o1"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b2"/><feOffset in="b2" dx="${dx}" dy="${dy}" result="o2"/>
<feComponentTransfer in="o1" result="a1"><feFuncA type="linear" slope="${near}"/></feComponentTransfer>
<feComponentTransfer in="o2" result="a2"><feFuncA type="linear" slope="${far}"/></feComponentTransfer>
<feComposite in="c" in2="a1" operator="in" result="s1"/><feComposite in="c" in2="a2" operator="in" result="s2"/>
<feMerge><feMergeNode in="s2"/><feMergeNode in="s1"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

/** Hand-drawn pen / pencil: slight wobble plus grainy, skipping coverage. */
function ink(id, { wobble = 3, seed = 1, speckle = [2.6, -0.3] } = {}) {
  return `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed}" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${seed + 9}" result="t"/>
<feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${speckle[0]} 0 0 0 ${speckle[1]}" result="m"/>
<feComposite in="d" in2="m" operator="in"/></filter>`;
}

const FUZZ = `<filter id="fuzz" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>`;
const AGE = `<radialGradient id="age" cx="50%" cy="45%" r="75%"><stop offset="0.55" stop-color="#8a6a3a" stop-opacity="0"/><stop offset="1" stop-color="#8a6a3a" stop-opacity="0.14"/></radialGradient>`;
const blur = (id, s) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const grad = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;

// ---------------------------------------------------------------- torn edges
// Points walked clockwise; (dy, -dx) is then the outward normal.
function tornEdge(ax, ay, bx, by, { amp = 5, jag = 2, step = 4, seed = 1, jitterSeed, outset = 0 } = {}) {
  const wander = rng(seed);
  const jit = rng(jitterSeed ?? seed * 31 + 7);
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
  const nx = dy / len, ny = -dx / len;
  const [p1, p2, p3] = [wander(), wander(), wander()].map((v) => v * 6.283);
  const [f1, f2, f3] = [0.8 + wander() * 1.5, 3 + wander() * 3, 9 + wander() * 6];
  const n = Math.max(2, Math.round(len / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const fade = Math.min(1, t * 10, (1 - t) * 10);
    const w = amp * (0.55 * Math.sin(t * f1 * 6.283 + p1) + 0.3 * Math.sin(t * f2 * 6.283 + p2) + 0.15 * Math.sin(t * f3 * 6.283 + p3));
    const off = (w + (jit() * 2 - 1) * jag) * fade + outset * Math.min(1, t * 20, (1 - t) * 20);
    const along = i > 0 && i < n ? (jit() - 0.5) * step * 0.6 : 0;
    pts.push([ax + dx * t + (dx / len) * along + nx * off, ay + dy * t + (dy / len) * along + ny * off]);
  }
  return pts;
}

function paperPath(w, h, sides, seed, { outset = 0, extraJag = 0, salt = 0 } = {}) {
  const c = [[0, 0], [w, 0], [w, h], [0, h]];
  const pts = [];
  ["top", "right", "bottom", "left"].forEach((side, i) => {
    const [ax, ay] = c[i], [bx, by] = c[(i + 1) % 4];
    const o = sides[side];
    if (!o) return pts.push([ax, ay]);
    const s = seed + i * 101;
    pts.push(...tornEdge(ax, ay, bx, by, { ...o, jag: (o.jag ?? 2) + extraJag, seed: s, jitterSeed: s * 7 + 3 + salt, outset }).slice(0, -1));
  });
  return poly(pts);
}

const rules = (x1, x2, y0, y1, gap, color, sw = 1, op = 0.75) => {
  let s = "";
  for (let y = y0; y <= y1; y += gap)
    s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-opacity="${op}"/>`;
  return s;
};

/** Generic sheet of paper: optional torn sides (with white fibre fringe) and punched holes. */
function paperSheet({ name, w, h, sides = {}, seed, color, content = "", holes = [], tex = {}, sh = {}, pad = 30 }) {
  const shape = paperPath(w, h, sides, seed);
  const fiber = paperPath(w, h, sides, seed, { outset: 2.2, extraJag: 1.6, salt: 1 });
  const torn = Object.values(sides).some(Boolean);
  const defs = [texture("tex", { seed, ...tex }), shadow("sh", sh), FUZZ, AGE, `<clipPath id="clip"><path d="${shape}"/></clipPath>`];
  let open = "", close = "";
  if (holes.length) {
    defs.push(
      `<mask id="holes" maskUnits="userSpaceOnUse" x="-200" y="-200" width="${w + 400}" height="${h + 400}">` +
        `<rect x="-200" y="-200" width="${w + 400}" height="${h + 400}" fill="#fff"/>` +
        holes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join("") +
        `</mask>`
    );
    open = '<g mask="url(#holes)">';
    close = "</g>";
  }
  const body = `${open}<g filter="url(#sh)">
${torn ? `<path d="${fiber}" fill="${PAL.fiber}" filter="url(#fuzz)"/>` : ""}
<g clip-path="url(#clip)"><g filter="url(#tex)">
<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${color}"/>
${content}
<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="url(#age)"/>
</g></g>
${holes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 0.6}" fill="none" stroke="#6b5a40" stroke-opacity="0.35" stroke-width="1.4"/>`).join("")}
</g>${close}`;
  write(name, [-pad, -pad, w + 2 * pad, h + 2 * pad], defs.join("\n"), body);
}

// ================================================================ PAPER
GROUP = "Paper";

paperSheet({
  name: `${FOLDERS.paper}/notebook-torn`, w: 560, h: 300, seed: 11, color: PAL.paper,
  sides: { bottom: { amp: 6, jag: 2.4 } },
  holes: [40, 95, 150, 205, 260].map((y) => [26, y, 8.5]),
  content: rules(-20, 580, 48, 320, 26, PAL.rule, 1.1) +
    `<line x1="70" y1="-20" x2="70" y2="320" stroke="${PAL.margin}" stroke-width="1.3" stroke-opacity="0.8"/>`,
  tex: { grain: 0.28, blotch: 0.12, relief: 0.12, reliefFreq: 0.05 },
});

paperSheet({
  name: `${FOLDERS.paper}/spiral-torn`, w: 420, h: 270, seed: 23, color: PAL.paper,
  sides: { top: { amp: 1.5, jag: 1.6, step: 2.5 }, bottom: { amp: 6, jag: 2.4 } },
  holes: Array.from({ length: 10 }, (_, i) => [30 + i * 40, 16, 6.5]),
  content: rules(-20, 440, 48, 290, 25, PAL.rule, 1.1) +
    `<line x1="46" y1="30" x2="46" y2="300" stroke="${PAL.margin}" stroke-width="1.2" stroke-opacity="0.7"/>`,
  tex: { grain: 0.28, blotch: 0.12, relief: 0.12 },
});

{
  let grid = "";
  for (let v = 0; v <= 460; v += 22) {
    grid += `<line x1="${v}" y1="-20" x2="${v}" y2="300" stroke="${PAL.grid}" stroke-width="0.8" stroke-opacity="0.7"/>`;
    if (v <= 300) grid += `<line x1="-20" y1="${v}" x2="460" y2="${v}" stroke="${PAL.grid}" stroke-width="0.8" stroke-opacity="0.7"/>`;
  }
  paperSheet({
    name: `${FOLDERS.paper}/graph-torn`, w: 440, h: 280, seed: 37, color: PAL.paperWhite,
    sides: { right: { amp: 5, jag: 2.2 }, bottom: { amp: 7, jag: 2.4 } },
    content: grid, tex: { grain: 0.25, blotch: 0.1, relief: 0.1 },
  });
}

paperSheet({
  name: `${FOLDERS.paper}/index-card`, w: 500, h: 300, seed: 41, color: PAL.paperWhite,
  content: `<line x1="-20" y1="56" x2="520" y2="56" stroke="${PAL.margin}" stroke-width="1.4" stroke-opacity="0.85"/>` +
    rules(-20, 520, 84, 300, 27, PAL.rule, 1),
  tex: { grain: 0.22, blotch: 0.08, relief: 0.08 },
  sh: { near: 0.3, far: 0.16 },
});

// ================================================================ NOTES
GROUP = "Notes";

/** Hybrid sticky note: real paper texture, a navy ink outline, and a bottom edge lifting off the surface. */
function stickyNote(colorName) {
  const { size, viewBox, adhesiveBand, texture: textureOptions, ink: inkOutline, contactShadow, lift, liftShading } = STICKY_NOTE;
  const { top, bottom, seed } = STICKY_NOTE.colors[colorName];
  const body = `M0 0 H${size} V${size} H0 Z`;
  // Cast shadow hugs the stuck top edge, then drops and spreads toward the lifted bottom edge.
  const castShadow = `M2 3 L${size - 2} 3 L${size + lift.spread} ${size + lift.drop} L${-lift.spread} ${size + lift.drop} Z`;
  const liftShadingTop = size * liftShading.start;
  const defs = [
    texture("tex", { ...textureOptions, seed }),
    shadow("sh", contactShadow),
    blur("liftBlur", lift.blur),
    `<filter id="wobble" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${inkOutline.wobbleFrequency}" numOctaves="2" seed="${seed + 7}" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="${inkOutline.wobbleScale}" xChannelSelector="R" yChannelSelector="G"/></filter>`,
    grad("noteGrad", [[0, top], [1, bottom]]),
    grad("liftShadowGrad", [[0, PAL.shadow, lift.topOpacity], [0.6, PAL.shadow, lift.middleOpacity], [1, PAL.shadow, lift.bottomOpacity]]),
    grad("liftShadingGrad", [[0, PAL.shadow, 0], [1, PAL.shadow, liftShading.opacity]]),
  ].join("\n");
  const out = `<path d="${castShadow}" fill="url(#liftShadowGrad)" filter="url(#liftBlur)"/>
<g filter="url(#sh)">
<g filter="url(#tex)">
  <path d="${body}" fill="url(#noteGrad)"/>
  <rect width="${size}" height="${adhesiveBand.height}" fill="${adhesiveBand.color}" opacity="${adhesiveBand.opacity}"/>
  <rect y="${liftShadingTop}" width="${size}" height="${size - liftShadingTop}" fill="url(#liftShadingGrad)"/>
</g>
<path d="${body}" fill="none" stroke="${inkOutline.color}" stroke-opacity="${inkOutline.opacity}" stroke-width="${inkOutline.strokeWidth}" stroke-linejoin="round" filter="url(#wobble)"/>
</g>`;
  write(`${FOLDERS.stickyNotes}/${colorName}`, viewBox, defs, out);
}
KIT_COLOR_NAMES.forEach(stickyNote);

// ================================================================ CONNECTORS
GROUP = "Connectors";

/** Mix a hex colour toward white (amount > 0) or black (amount < 0). */
function shadeColor(hex, amount) {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const target = amount > 0 ? 255 : 0;
  return "#" + channels.map((channel) => Math.round(channel + (target - channel) * Math.abs(amount)).toString(16).padStart(2, "0")).join("");
}

/** Tape surface: fine grain × long fibres running along the tape × soft uneven colour. */
function tapeTexture(seed, { grain, fibers }) {
  const { grainFrequency, fiberFrequency, blotchFrequency, blotch } = TAPE.texture;
  const layer = (name, frequency, octaves, layerSeed, strength) =>
    `<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${layerSeed}" result="${name}Noise"/>` +
    `<feColorMatrix in="${name}Noise" type="matrix" values="${R_ONLY}" result="${name}Gray"/>` +
    `<feComponentTransfer in="${name}Gray" result="${name}Layer">${lin(strength, 1 - strength * 0.6)}</feComponentTransfer>`;
  return `<filter id="tex" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    layer("grain", grainFrequency, 2, seed, grain) +
    layer("fiber", fiberFrequency, 3, seed + 2, fibers * 2) +
    layer("blotch", blotchFrequency, 3, seed + 4, blotch) +
    `<feBlend in="SourceGraphic" in2="grainLayer" mode="multiply" result="withGrain"/>` +
    `<feBlend in="withGrain" in2="fiberLayer" mode="multiply" result="withFibers"/>` +
    `<feBlend in="withFibers" in2="blotchLayer" mode="multiply" result="withBlotch"/>` +
    `<feComposite in="withBlotch" in2="SourceGraphic" operator="in"/></filter>`;
}

/** Tape outline: clean machine-cut long edges, hand-torn left and right ends. */
function tapePath(length, seed, { outset = 0, extraJag = 0 } = {}) {
  const end = { ...TAPE.tornEnd, jag: TAPE.tornEnd.jag + extraJag, outset };
  const rightEnd = tornEdge(length, 0, length, TAPE.height, { ...end, seed: seed + 101 });
  const leftEnd = tornEdge(0, TAPE.height, 0, 0, { ...end, seed: seed + 303 });
  return poly([...rightEnd, ...leftEnd]);
}

/** Printed gingham: a darker tone of the tape colour, low contrast, slightly off-register. */
function ginghamPattern(color) {
  const { cell, darken, bandOpacity, crossOpacity, misregisterDegrees } = TAPE.gingham;
  const printColor = shadeColor(color, -darken);
  return `<pattern id="print" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(${misregisterDegrees})">` +
    `<rect width="${cell}" height="${cell * 2}" fill="${printColor}" opacity="${bandOpacity}"/>` +
    `<rect width="${cell * 2}" height="${cell}" fill="${printColor}" opacity="${bandOpacity}"/>` +
    `<rect width="${cell}" height="${cell}" fill="${printColor}" opacity="${f(crossOpacity - bandOpacity * 2)}"/></pattern>`;
}

/** One piece of realistic tape: no outline, frayed ends, one faint wrinkle. */
function tape({ name, color, opacity, grain, fibers, length, print, seed }) {
  const { height, padding, fringe, wrinkle, edges } = TAPE;
  const width = TAPE.lengths[length];
  const shape = tapePath(width, seed);
  const fringeShape = tapePath(width, seed, { outset: fringe.outset, extraJag: fringe.extraJag });
  const random = rng(seed + 55);
  const wrinkleCenter = width * (0.25 + random() * 0.5);
  const wrinkleAngle = wrinkle.minimumAngle + random() * wrinkle.angleRange;
  const defs = [
    tapeTexture(seed, { grain, fibers }),
    shadow("sh", TAPE.shadow),
    `<clipPath id="tapeClip"><path d="${shape}"/></clipPath>`,
    print === "gingham" ? ginghamPattern(color) : "",
    grad("wrinkleGrad", [[0, "#fff", 0], [0.45, "#fff", wrinkle.highlightOpacity], [0.55, "#000", wrinkle.shadeOpacity], [1, "#000", 0]], [0, 0, 1, 0]),
  ].join("\n");
  const out = `<g opacity="${opacity}">
<path d="${fringeShape}" fill="${shadeColor(color, fringe.lighten)}" opacity="${fringe.opacity}"/>
<g filter="url(#sh)"><g filter="url(#tex)"><path d="${shape}" fill="${color}"/>${print === "gingham" ? `<path d="${shape}" fill="url(#print)"/>` : ""}</g></g>
<g clip-path="url(#tapeClip)">
<rect x="${f(wrinkleCenter - wrinkle.width / 2)}" y="-40" width="${wrinkle.width}" height="${height + 80}" fill="url(#wrinkleGrad)" transform="rotate(${f(wrinkleAngle - 90)} ${f(wrinkleCenter)} ${height / 2})"/>
<line x1="0" y1="0.8" x2="${width}" y2="0.8" stroke="#fff" stroke-opacity="${edges.topHighlightOpacity}"/>
<line x1="0" y1="${height - 0.6}" x2="${width}" y2="${height - 0.6}" stroke="${PAL.shadow}" stroke-opacity="${edges.bottomShadeOpacity}"/>
</g>
</g>`;
  write(`${FOLDERS.tape}/${name}`, [-padding, -padding, width + padding * 2, height + padding * 2], defs, out);
}

{
  let tapeSeed = TAPE.firstSeed;
  const lengthNames = Object.keys(TAPE.lengths);
  const { opacity, grain, fibers } = TAPE.washi;
  for (const colorName of KIT_COLOR_NAMES)
    for (const print of TAPE.prints)
      for (const length of lengthNames)
        tape({ name: `washi-${colorName}-${print}-${length}`, color: TAPE.washi.colors[colorName], opacity, grain, fibers, length, print, seed: tapeSeed++ });
  for (const length of lengthNames)
    tape({ name: `masking-${length}`, ...TAPE.masking, length, print: "solid", seed: tapeSeed++ });
}

/** Realistic gem clip. part "front" is only the loop that lies on top of the paper it clips. */
function paperClip(finishName, part) {
  const { wireWidth, bodyWidthFraction, highlightWidthFraction, shadowSideOffset, highlightOffset, bend, reflectionGradient } = PAPER_CLIP;
  const finish = PAPER_CLIP.finishes[finishName];
  const path = part === "front" ? PAPER_CLIP.frontPath : PAPER_CLIP.wholePath;
  const banded = finish.body.length > 1;
  const [x1, y1, x2, y2] = reflectionGradient;
  const defs = [
    shadow("sh", PAPER_CLIP.shadow),
    `<filter id="bend" x="-20%" y="-10%" width="140%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${bend.frequency}" numOctaves="1" seed="${bend.seed}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${bend.scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`,
    banded
      ? `<linearGradient id="body" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${finish.body.map((tone, index) => `<stop offset="${f(index / (finish.body.length - 1))}" stop-color="${tone}"/>`).join("")}</linearGradient>`
      : "",
  ].join("\n");
  const stroke = (color, width, extra = "") =>
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  // Dark rim on the shadow side only, the body, then a glint toward the top-left light.
  const out = `<g filter="url(#sh)"><g filter="url(#bend)">
${stroke(finish.edge, wireWidth, `transform="translate(${shadowSideOffset} ${shadowSideOffset})"`)}
${stroke(banded ? "url(#body)" : finish.body[0], wireWidth * bodyWidthFraction)}
${stroke(finish.highlight, wireWidth * highlightWidthFraction, `stroke-opacity="${finish.highlightOpacity}" transform="translate(${highlightOffset.join(" ")})"`)}
</g></g>`;
  write(`${FOLDERS.paperClips}/${part === "front" ? `${finishName}-front` : finishName}`, PAPER_CLIP.viewBox, defs, out);
}
for (const finishName of Object.keys(PAPER_CLIP.finishes)) {
  paperClip(finishName, "whole");
  paperClip(finishName, "front");
}

// ================================================================ NOTEBOOKS
GROUP = "Notebooks";

const COVER_TITLE = "Ryan Chang"; // written in marker on the closed notebook's cover band

// Twin-loop wire binding: matte dark steel with only a faint highlight.
const WIRE = "#2a2b2e";
const wire = (d, w = 2.2) =>
  `<path d="${d}" fill="none" stroke="${WIRE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="#9a9da2" stroke-width="${f(w * 0.35)}" stroke-linecap="round" stroke-opacity="0.45" transform="translate(-0.3 -0.5)"/>`;

{
  // Closed notebook with a printed, matte "painting" cover.
  const w = 360, h = 480, band = 76;
  const pitch = 18, ys = [];
  for (let y = 18; y <= h - 14; y += pitch) ys.push(y);
  const skyEnd = Math.round(h * 0.71), ochreEnd = Math.round(h * 0.765);
  const defs = [
    texture("print", { grain: 0.3, blotch: 0.07, relief: 0.18, reliefFreq: 0.45, reliefScale: 1.2, seed: 102 }),
    texture("pg", { grain: 0.2, seed: 103 }),
    shadow("sh", { near: 0.3, far: 0.2, blur: 8, dy: 6 }),
    ink("marker", { wobble: 1.2, seed: 105, speckle: [4, -0.6] }),
    shadow("wireSh", { near: 0.35, far: 0.15, blur: 1.5, dx: 1.5, dy: 1.5, nearBlur: 0.6 }),
    `<filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.015 0.12" numOctaves="3" seed="104" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0.7"/></filter>`,
    grad("sky", [[0, "#a3adae"], [1, "#98a3a4"]]),
    grad("field", [[0, "#879b87"], [1, "#6e8371"]]),
    `<clipPath id="art"><rect x="0" y="${band}" width="${w}" height="${h - band}"/></clipPath>`,
  ].join("\n");
  const out = `<g filter="url(#sh)">
${ys.map((y) => [y - 2, y + 2].map((yy) => `<path d="M -11 ${yy + 2} C -9 ${yy + 5}, -3 ${yy + 5}, 3 ${yy + 4}" fill="none" stroke="#1d1e20" stroke-width="2.2" stroke-linecap="round"/>`).join("")).join("")}
<g filter="url(#pg)">${[3.5, 2.3, 1.2].map((o) => `<rect x="${o}" y="${o}" width="${w}" height="${h}" fill="#f5f2ea" stroke="#d9d3c5" stroke-width="0.6"/>`).join("")}</g>
<g filter="url(#print)">
  <rect width="${w}" height="${h}" fill="#eee8d9"/>
  <g clip-path="url(#art)"><g filter="url(#paint)">
    <rect x="-30" y="${band - 20}" width="${w + 60}" height="${skyEnd - band + 20}" fill="url(#sky)"/>
    <rect x="-30" y="${skyEnd}" width="${w + 60}" height="${ochreEnd - skyEnd + 6}" fill="#c6b37c"/>
    <rect x="-30" y="${ochreEnd}" width="${w + 60}" height="${h - ochreEnd + 30}" fill="url(#field)"/>
  </g></g>
</g>
<g filter="url(#marker)" fill="#1c1c1f" opacity="0.92" transform="rotate(-2.5 ${w - 100} ${band - 30})">${handwriting(COVER_TITLE, { x: w - 22, y: band - 22, size: 34, anchor: "end", seed: 106 })}</g>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="#000" stroke-opacity="0.12"/>
${ys.map((y) => `<rect x="7.5" y="${y - 4}" width="7" height="8" rx="1.2" fill="#2b2822"/>`).join("")}
<g filter="url(#wireSh)">${ys.map((y) => [y - 2, y + 2].map((yy) => wire(`M 11 ${yy} C 4 ${yy - 1.5}, -9 ${yy - 1.5}, -11 ${yy + 2}`)).join("")).join("")}</g>
</g>`;
  write(`${FOLDERS.notebooks}/closed`, [-30, -25, w + 65, h + 60], defs, out);
}

{
  // Open notebook seen from straight above, like reading it on a desk.
  const W = 620, H = 420;
  const L = { x: 8, w: 294 }, R = { x: 318, w: 294 };
  const top = 6, bot = 414, gut = 310;
  const ys = [];
  for (let y = 22; y <= 400; y += 20) ys.push(y);
  const defs = [
    texture("kraft", { grain: 0.45, grainFreq: 0.8, blotch: 0.15, relief: 0.2, reliefFreq: 0.08, seed: 111 }),
    texture("pg", { grain: 0.2, blotch: 0.06, relief: 0.06, seed: 112 }),
    shadow("sh", { near: 0.3, far: 0.18, blur: 9, dy: 6 }),
    blur("wb", 1.6),
    grad("curveL", [[0, "#fff", 0.12], [0.12, "#fff", 0], [0.78, "#4a3418", 0], [0.93, "#4a3418", 0.12], [1, "#4a3418", 0.3]], [0, 0, 1, 0]),
    grad("curveR", [[0, "#4a3418", 0.3], [0.07, "#4a3418", 0.12], [0.22, "#4a3418", 0], [0.88, "#fff", 0], [1, "#fff", 0.12]], [0, 0, 1, 0]),
    grad("gutter", [[0, "#2a1d10", 0.5], [0.5, "#120b05", 0.85], [1, "#2a1d10", 0.5]], [0, 0, 1, 0]),
  ].join("\n");
  // Page outline whose gutter-side corners dip slightly, as pages curving into the spine do.
  const leftPage = (dx = 0, dy = 0) => `M${L.x + dx} ${top + dy} L${L.x + L.w - 14 + dx} ${top + dy} Q${L.x + L.w + dx} ${top + 1 + dy} ${L.x + L.w + dx} ${top + 5 + dy} L${L.x + L.w + dx} ${bot - 5 + dy} Q${L.x + L.w + dx} ${bot - 1 + dy} ${L.x + L.w - 14 + dx} ${bot + dy} L${L.x + dx} ${bot + dy} Z`;
  const rightPage = (dx = 0, dy = 0) => `M${R.x + 14 + dx} ${top + dy} L${R.x + R.w + dx} ${top + dy} L${R.x + R.w + dx} ${bot + dy} L${R.x + 14 + dx} ${bot + dy} Q${R.x + dx} ${bot - 1 + dy} ${R.x + dx} ${bot - 5 + dy} L${R.x + dx} ${top + 5 + dy} Q${R.x + dx} ${top + 1 + dy} ${R.x + 14 + dx} ${top + dy} Z`;
  const stack = (fn, sx) => [6, 5, 4, 3, 2, 1].map((i) =>
    `<path d="${fn(sx * i * 0.75, i * 0.65)}" fill="${i % 2 ? "#ebe5d7" : "#f2eee3"}" stroke="#cfc6b3" stroke-width="0.5"/>`).join("");
  const pageRules = (x1, x2) => rules(x1, x2, 52, 396, 19, "#b4b0a6", 0.8, 0.75);
  const pills = ys.map((y) => `<rect x="${gut - 17}" y="${y - 3}" width="34" height="6" rx="3"/>`).join("");
  const out = `<g filter="url(#sh)">
<g filter="url(#kraft)"><rect width="${W}" height="${H}" rx="3" fill="#a9875c"/></g>
<rect x="${gut - 10}" y="2" width="20" height="${H - 4}" fill="url(#gutter)"/>
<g filter="url(#pg)">${stack(leftPage, -1)}${stack(rightPage, 1)}</g>
<g filter="url(#pg)">
  <path d="${leftPage()}" fill="#f7f3e9"/>${pageRules(L.x + 16, L.x + L.w - 10)}
  <path d="${rightPage()}" fill="#f7f3e9"/>${pageRules(R.x + 12, R.x + R.w - 16)}
  <line x1="${R.x + R.w - 60}" y1="36" x2="${R.x + R.w - 16}" y2="36" stroke="#b4b0a6" stroke-width="0.8"/>
  <path d="M${R.x + R.w - 46} 32 l-2 6 M${R.x + R.w - 31} 32 l-2 6" stroke="#b4b0a6" stroke-width="0.8"/>
</g>
<path d="${leftPage()}" fill="url(#curveL)"/><path d="${rightPage()}" fill="url(#curveR)"/>
${ys.map((y) => `<rect x="${gut - 17}" y="${y - 2.5}" width="4" height="5" rx="1" fill="#2a251d"/><rect x="${gut + 13}" y="${y - 2.5}" width="4" height="5" rx="1" fill="#2a251d"/>`).join("")}
<g fill="none" stroke="#1a1208" stroke-opacity="0.45" stroke-width="2.4" transform="translate(2.5 3)" filter="url(#wb)">${pills}</g>
<g fill="none" stroke="${WIRE}" stroke-width="2.2">${pills}</g>
<g fill="none" stroke="#a7aaaf" stroke-width="0.8" stroke-opacity="0.5" transform="translate(0 -0.8)">${ys.map((y) => `<path d="M${gut - 12} ${y - 3} H${gut + 12}"/>`).join("")}</g>
</g>`;
  write(`${FOLDERS.notebooks}/open`, [-25, -20, W + 55, H + 55], defs, out);
}

// ================================================================ PINS
GROUP = "Connectors";

{
  // Matte plastic push pin stuck into the page, leaning ~10° from vertical and seen
  // from above: the cap faces the viewer, with the body, flange and a short bit of
  // needle showing below it. Drawn along a local vertical axis (origin = where the
  // needle enters the paper). lean = 0 means the cap sits straight above the needle,
  // as seen by someone looking at the page from its bottom edge.
  const E = [62, 100], lean = 0;
  const defs = [
    grad("body", [[0, "#6a1a17"], [0.3, "#a3332d"], [0.5, "#ad3d36"], [0.75, "#8e2722"], [1, "#5c1512"]], [0, 0, 1, 0]),
    `<radialGradient id="capTop" cx="0.42" cy="0.4" r="0.65"><stop offset="0" stop-color="#b5443b"/><stop offset="0.75" stop-color="#a0302a"/><stop offset="1" stop-color="#8a2621"/></radialGradient>`,
    grad("steel", [[0, "#6f747b"], [0.5, "#b3b7bc"], [1, "#80858c"]], [0, 0, 1, 0]),
    texture("plastic", { grain: 0.2, grainFreq: 1.2, blotch: 0.08, blotchFreq: 0.08, seed: 131 }),
    blur("castBlur", 4), blur("needleBlur", 1.6), blur("dimple", 0.9), blur("soft", 2),
  ].join("\n");
  const [ex, ey] = E;
  const out = `<g fill="${PAL.shadow}">
<path d="M${ex} ${ey} L${ex + 11} ${ey + 9}" stroke="${PAL.shadow}" stroke-width="3" stroke-opacity="0.35" filter="url(#needleBlur)"/>
<ellipse cx="${ex + 16}" cy="${ey + 10}" rx="22" ry="20" opacity="0.26" filter="url(#castBlur)"/>
<ellipse cx="${ex}" cy="${ey}" rx="3" ry="2" opacity="0.45" filter="url(#dimple)"/>
</g>
<g transform="translate(${ex} ${ey}) rotate(${lean})">
<path d="M-1 0 L1 0 L1.3 -9 L-1.3 -9 Z" fill="url(#steel)"/>
<g filter="url(#plastic)">
<ellipse cx="0" cy="-9" rx="17" ry="15" fill="url(#body)"/>
<path d="M-11 -9 C -9 -13 -8 -16 -10 -21 L10 -21 C 8 -16 9 -13 11 -9 Z" fill="url(#body)"/>
<ellipse cx="0" cy="-21.5" rx="24" ry="22.5" fill="url(#body)"/>
<ellipse cx="0" cy="-24.5" rx="24" ry="22.5" fill="url(#capTop)"/>
</g>
<ellipse cx="0" cy="-24.5" rx="20" ry="18.7" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="1.1"/>
<ellipse cx="-8" cy="-33" rx="8" ry="6" fill="#fff" opacity="0.12" filter="url(#soft)"/>
</g>`;
  write(`${FOLDERS.connectors}/pushpin`, [24, 38, 100, 100], defs, out);
}

// ================================================================ ARROWS
GROUP = "Arrows";

const roundToHundredths = (number) => +number.toFixed(2);
const smoothstep = (edge0, edge1, value) => {
  const clamped = Math.min(1, Math.max(0, (value - edge0) / Math.max(1e-6, edge1 - edge0)));
  return clamped * clamped * (3 - 2 * clamped);
};
const closedPath = (points) => "M" + points.map(([x, y]) => `${roundToHundredths(x)} ${roundToHundredths(y)}`).join(" L") + " Z";

/** Points along a centreline made of ["L", x,y] and ["C", x1,y1, x2,y2, x,y] segments. */
function sampleCentreline(start, segments) {
  const points = [start];
  let [currentX, currentY] = start;
  for (const [kind, ...values] of segments) {
    if (kind === "L") {
      const [endX, endY] = values;
      for (let index = 1; index <= ARROW_SAMPLES.perLine; index++) {
        const progress = index / ARROW_SAMPLES.perLine;
        points.push([currentX + (endX - currentX) * progress, currentY + (endY - currentY) * progress]);
      }
      [currentX, currentY] = [endX, endY];
    } else {
      const [x1, y1, x2, y2, endX, endY] = values;
      for (let index = 1; index <= ARROW_SAMPLES.perCurve; index++) {
        const t = index / ARROW_SAMPLES.perCurve, inverse = 1 - t;
        points.push([
          inverse ** 3 * currentX + 3 * inverse ** 2 * t * x1 + 3 * inverse * t ** 2 * x2 + t ** 3 * endX,
          inverse ** 3 * currentY + 3 * inverse ** 2 * t * y1 + 3 * inverse * t ** 2 * y2 + t ** 3 * endY,
        ]);
      }
      [currentX, currentY] = [endX, endY];
    }
  }
  return points;
}

function cumulativeDistances(points) {
  const distances = [0];
  for (let index = 1; index < points.length; index++)
    distances.push(distances[index - 1] + Math.hypot(points[index][0] - points[index - 1][0], points[index][1] - points[index - 1][1]));
  return distances;
}

const unitNormal = (points, index) => {
  const previous = points[Math.max(0, index - 1)], next = points[Math.min(points.length - 1, index + 1)];
  const directionX = next[0] - previous[0], directionY = next[1] - previous[1];
  const directionLength = Math.hypot(directionX, directionY) || 1;
  return [-directionY / directionLength, directionX / directionLength];
};

/** A stroke as a filled outline whose width follows a pressure taper. */
function taperedOutline(points, tool, taper, seed) {
  const random = rng(seed);
  const distances = cumulativeDistances(points);
  const totalLength = distances.at(-1) || 1;
  let pressureDrift = 0;
  const leftSide = [], rightSide = [];
  points.forEach(([x, y], index) => {
    const progress = distances[index] / totalLength;
    const [normalX, normalY] = unitNormal(points, index);
    pressureDrift = pressureDrift * 0.85 + (random() - 0.5) * tool.jitter;
    const touchDown = taper.startWidth + (1 - taper.startWidth) * smoothstep(0, taper.startLength, progress);
    const liftOff = 1 - (1 - taper.endWidth) * smoothstep(1 - taper.endLength, 1, progress);
    const halfWidth = (tool.width / 2) * touchDown * liftOff * (1 + pressureDrift);
    leftSide.push([x + normalX * halfWidth, y + normalY * halfWidth]);
    rightSide.push([x - normalX * halfWidth, y - normalY * halfWidth]);
  });
  return closedPath([...leftSide, ...rightSide.reverse()]);
}

/** Barbs leave the tip against the direction of travel, each slightly curved and a little different. */
function arrowheadBarbs(shaftPoints, seed) {
  const random = rng(seed);
  const tip = shaftPoints.at(-1);
  const behind = shaftPoints[Math.max(0, shaftPoints.length - 6)];
  const travelAngle = Math.atan2(tip[1] - behind[1], tip[0] - behind[0]);
  return [1, -1].map((side) => {
    const length = ARROW_HEAD.length * (1 + (random() - 0.5) * 2 * ARROW_HEAD.lengthJitter);
    const spread = (ARROW_HEAD.spreadDegrees + (random() - 0.5) * 2 * ARROW_HEAD.spreadJitterDegrees) * Math.PI / 180;
    const angle = travelAngle + Math.PI + side * spread;
    const end = [tip[0] + Math.cos(angle) * length, tip[1] + Math.sin(angle) * length];
    const bow = ARROW_HEAD.curve * length * side;
    const control = [(tip[0] + end[0]) / 2 - Math.sin(angle) * bow, (tip[1] + end[1]) / 2 + Math.cos(angle) * bow];
    return sampleCentreline(tip, [["C", ...control, ...control, ...end]]);
  });
}

/** The centreline between two distances along it, with exact interpolated end points. */
function centrelineBetween(points, distances, fromDistance, toDistance) {
  const pointAt = (distance) => {
    const index = Math.max(1, distances.findIndex((value) => value >= distance));
    const [startX, startY] = points[index - 1], [endX, endY] = points[index];
    const progress = (distance - distances[index - 1]) / (distances[index] - distances[index - 1] || 1);
    return [startX + (endX - startX) * progress, startY + (endY - startY) * progress];
  };
  const inside = points.filter((_, index) => distances[index] > fromDistance && distances[index] < toDistance);
  return [pointAt(fromDistance), ...inside, pointAt(toDistance)];
}

/** Short dashes of slightly varying length and spacing, stopping a little before the head. */
function dashCentrelines(points, seed) {
  const distances = cumulativeDistances(points);
  const usableLength = distances.at(-1) - ARROW_DASHES.gapBeforeHead;
  const random = rng(seed);
  const vary = (base, jitter) => base + (random() - 0.5) * 2 * jitter;
  const dashes = [];
  let dashStart = 0;
  while (true) {
    const dashEnd = dashStart + vary(ARROW_DASHES.length, ARROW_DASHES.lengthJitter);
    if (dashEnd > usableLength) break;
    dashes.push(centrelineBetween(points, distances, dashStart, dashEnd));
    dashStart = dashEnd + vary(ARROW_DASHES.gap, ARROW_DASHES.gapJitter);
  }
  return dashes;
}

/** Block arrow outline: a band around the centreline ending in a wide head, as closed outline points. */
function blockArrowOutline({ start, segments }) {
  const centre = sampleCentreline(start, segments);
  const normals = centre.map((_, index) => unitNormal(centre, index));
  const end = centre.at(-1), endNormal = normals.at(-1);
  const forward = [endNormal[1], -endNormal[0]];
  const offset = ([x, y], [normalX, normalY], distance) => [x + normalX * distance, y + normalY * distance];
  const leftSide = centre.map((point, index) => offset(point, normals[index], ARROW_BLOCK.shaftHalfWidth));
  const rightSide = centre.map((point, index) => offset(point, normals[index], -ARROW_BLOCK.shaftHalfWidth));
  const tip = [end[0] + forward[0] * ARROW_BLOCK.headLength, end[1] + forward[1] * ARROW_BLOCK.headLength];
  return [...leftSide, offset(end, endNormal, ARROW_BLOCK.headHalfWidth), tip, offset(end, endNormal, -ARROW_BLOCK.headHalfWidth), ...rightSide.reverse(), leftSide[0]];
}

/** Every filled path in one pass of an arrow, plus the fill area for hatching. */
function arrowStrokePaths(shape, tool, seed) {
  if (shape.kind === "block") {
    const outline = blockArrowOutline(shape.shaft);
    return { strokes: [taperedOutline(outline, tool, ARROW_TAPERS.outline, seed)], fillArea: closedPath(outline) };
  }
  const shaftPoints = sampleCentreline(shape.shaft.start, shape.shaft.segments);
  const shaft = shape.kind === "dashed"
    ? dashCentrelines(shaftPoints, seed + 23).map((dash, index) => taperedOutline(dash, tool, ARROW_TAPERS.dash, seed + index * 7))
    : [taperedOutline(shaftPoints, tool, ARROW_TAPERS.shaft, seed)];
  const barbs = arrowheadBarbs(shaftPoints, seed + 41).map((barb, index) => taperedOutline(barb, tool, ARROW_TAPERS.barb, seed + 60 + index));
  return { strokes: [...shaft, ...barbs], fillArea: null };
}

/** Pen: a slight hand wobble. Pencil: the same wobble plus graphite skipping over the paper's tooth. */
function drawingToolFilter(tool, seed) {
  const wobble = `<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${seed}" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="${tool.wobble}" xChannelSelector="R" yChannelSelector="G" result="moved"/>`;
  if (!tool.grain) return `<filter id="tool" x="-10%" y="-10%" width="120%" height="120%">${wobble}</filter>`;
  const { frequency, coverage, cutoff } = tool.grain;
  return `<filter id="tool" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">${wobble}` +
    `<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="2" seed="${seed + 9}" result="tooth"/>` +
    `<feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${coverage} 0 0 0 ${cutoff}" result="toothMask"/>` +
    `<feComposite in="moved" in2="toothMask" operator="in"/></filter>`;
}

function hatching(fillArea, tool, [x, y, width, height]) {
  const { spacing, width: lineWidth, angle, opacity } = tool.hatch;
  const reach = width + height;
  const lines = [];
  for (let offsetX = x - reach; offsetX <= x + width + reach; offsetX += spacing)
    lines.push(`M${roundToHundredths(offsetX)} ${y - reach} L${roundToHundredths(offsetX)} ${y + height + reach}`);
  return `<clipPath id="fillClip"><path d="${fillArea}"/></clipPath>` +
    `<g clip-path="url(#fillClip)"><path d="${lines.join(" ")}" stroke="${tool.color}" stroke-width="${lineWidth}" stroke-linecap="round" opacity="${opacity}" transform="rotate(${angle} ${x + width / 2} ${y + height / 2})"/></g>`;
}

function arrow(toolName, shapeName, seed) {
  const tool = ARROW_TOOLS[toolName];
  const shape = ARROW_SHAPES[shapeName];
  const firstPass = arrowStrokePaths(shape, tool, seed);
  const toPaths = (strokes) => strokes.map((path) => `<path d="${path}"/>`).join("");
  const secondPass = tool.secondPass
    ? `<g transform="translate(${tool.secondPass.offset.join(" ")})" opacity="${tool.secondPass.opacity}">${toPaths(arrowStrokePaths(shape, tool, seed + 500).strokes)}</g>`
    : "";
  const out = `<g filter="url(#tool)" fill="${tool.color}" opacity="${tool.opacity}">
${shape.hatched ? hatching(firstPass.fillArea, tool, shape.viewBox) : ""}
${toPaths(firstPass.strokes)}
${secondPass}
</g>`;
  write(`${FOLDERS.arrows}/${toolName}-${shapeName}`, shape.viewBox, drawingToolFilter(tool, seed), out);
}

for (const toolName of Object.keys(ARROW_TOOLS))
  Object.keys(ARROW_SHAPES).forEach((shapeName, index) => arrow(toolName, shapeName, ARROW_FIRST_SEED + index));

// ================================================================ DIVIDERS
GROUP = "Dividers";
// Each drawer takes (shape, tool, shapeSeed, strokeSeed): shapeSeed fixes the geometry, strokeSeed only the
// pen pressure, so the pencil's second sketch pass retraces the same shape instead of drawing a new one.

/** Points of y = lineY(x, progress) evenly spaced across the divider, inside the margin. */
function horizontalLine(viewBox, lineY, sampleCount = DIVIDER_SAMPLES) {
  const [x, , width] = viewBox;
  const startX = x + DIVIDER_MARGIN, endX = x + width - DIVIDER_MARGIN;
  return Array.from({ length: sampleCount + 1 }, (_, index) => {
    const progress = index / sampleCount;
    const pointX = startX + (endX - startX) * progress;
    return [pointX, lineY(pointX, progress)];
  });
}

/** Straight segments through the corners, sampled so the taper and wobble stay smooth along each one. */
function polylinePoints(corners, samplesPerSegment = 10) {
  const points = [corners[0]];
  for (let index = 1; index < corners.length; index++) {
    const [startX, startY] = corners[index - 1], [endX, endY] = corners[index];
    for (let step = 1; step <= samplesPerSegment; step++)
      points.push([startX + (endX - startX) * step / samplesPerSegment, startY + (endY - startY) * step / samplesPerSegment]);
  }
  return points;
}

function waveDivider(shape, tool, shapeSeed, strokeSeed) {
  const phase = rng(shapeSeed)() * Math.PI * 2;
  const points = horizontalLine(shape.viewBox, (_, progress) => {
    const amplitude = shape.amplitude * (1 + shape.amplitudeJitter * Math.sin(progress * Math.PI * 2 * 1.3 + phase));
    return shape.baseline + amplitude * Math.sin(progress * Math.PI * 2 * shape.waves);
  });
  return { strokes: [taperedOutline(points, tool, DIVIDER_TAPERS.line, strokeSeed)], hatchArea: null };
}

/** A prolate cycloid: the pen moves forward while circling, so it runs backward (and loops) near the top. */
function loopsDivider(shape, tool, shapeSeed, strokeSeed) {
  const [x, , width] = shape.viewBox;
  const startX = x + DIVIDER_MARGIN + shape.loopWidth;
  const turnsTotal = Math.PI * 2 * shape.loopCount;
  const forwardPerRadian = (width - 2 * (DIVIDER_MARGIN + shape.loopWidth)) / turnsTotal;
  const sampleCount = shape.loopCount * 40;
  const points = Array.from({ length: sampleCount + 1 }, (_, index) => {
    const angle = Math.PI + turnsTotal * index / sampleCount; // start and end at the bottom of a loop
    return [startX + forwardPerRadian * (angle - Math.PI) - shape.loopWidth * Math.sin(angle), shape.baseline - shape.loopHeight * Math.cos(angle)];
  });
  return { strokes: [taperedOutline(points, tool, DIVIDER_TAPERS.line, strokeSeed)], hatchArea: null };
}

function zigzagDivider(shape, tool, shapeSeed, strokeSeed) {
  const random = rng(shapeSeed);
  const vary = (jitter) => 1 + (random() - 0.5) * 2 * jitter;
  const [x, , width] = shape.viewBox;
  const spacings = Array.from({ length: shape.points - 1 }, () => vary(shape.spacingJitter));
  const spacingScale = (width - 2 * DIVIDER_MARGIN) / spacings.reduce((sum, spacing) => sum + spacing, 0);
  let cornerX = x + DIVIDER_MARGIN;
  const corners = Array.from({ length: shape.points }, (_, index) => {
    if (index > 0) cornerX += spacings[index - 1] * spacingScale;
    const side = index % 2 === 0 ? 1 : -1;
    return [cornerX, shape.baseline + side * shape.amplitude * vary(shape.heightJitter)];
  });
  return { strokes: [taperedOutline(polylinePoints(corners), tool, DIVIDER_TAPERS.line, strokeSeed)], hatchArea: null };
}

/** Leaf outline: two bowed sides from base to tip, closed back at the base. */
function leafOutline(base, angle, length, width) {
  const forward = [Math.cos(angle), Math.sin(angle)], across = [-Math.sin(angle), Math.cos(angle)];
  const sampleCount = 16;
  const sidePoint = (progress, side) => {
    const bulge = width * Math.sin(Math.PI * progress) ** 0.9 * side;
    return [base[0] + forward[0] * length * progress + across[0] * bulge, base[1] + forward[1] * length * progress + across[1] * bulge];
  };
  const upper = Array.from({ length: sampleCount + 1 }, (_, index) => sidePoint(index / sampleCount, 1));
  const lower = Array.from({ length: sampleCount + 1 }, (_, index) => sidePoint(1 - index / sampleCount, -1));
  return [...upper, ...lower.slice(1)];
}

function vineDivider(shape, tool, shapeSeed, strokeSeed) {
  const random = rng(shapeSeed);
  const vary = (jitter) => (random() - 0.5) * 2 * jitter;
  const stem = horizontalLine(shape.viewBox, (_, progress) => shape.baseline + shape.amplitude * Math.sin(progress * Math.PI * 2 * shape.waves));
  const { leaf } = shape;
  const strokes = [taperedOutline(stem, tool, DIVIDER_TAPERS.line, strokeSeed)];
  for (let leafIndex = 0; leafIndex < shape.leafCount; leafIndex++) {
    const stemIndex = Math.round((leafIndex + 0.5) / shape.leafCount * (stem.length - 1));
    const previous = stem[Math.max(0, stemIndex - 2)], next = stem[Math.min(stem.length - 1, stemIndex + 2)];
    const stemAngle = Math.atan2(next[1] - previous[1], next[0] - previous[0]);
    const side = leafIndex % 2 === 0 ? -1 : 1; // -1 above the stem (SVG y points down), 1 below
    const angle = stemAngle + side * (leaf.angleDegrees + vary(leaf.angleJitterDegrees)) * Math.PI / 180;
    const length = leaf.length * (1 + vary(leaf.lengthJitter));
    const base = stem[stemIndex];
    strokes.push(taperedOutline(leafOutline(base, angle, length, leaf.width), tool, DIVIDER_TAPERS.outline, strokeSeed + 10 + leafIndex));
    const veinEnd = [base[0] + Math.cos(angle) * length * leaf.veinLength, base[1] + Math.sin(angle) * length * leaf.veinLength];
    strokes.push(taperedOutline(polylinePoints([base, veinEnd], 12), tool, DIVIDER_TAPERS.vein, strokeSeed + 40 + leafIndex));
  }
  return { strokes, hatchArea: null };
}

/** Left half (spiral → swoop → half of the centre loop), then the same half mirrored, as one stroke. */
function flourishDivider(shape, tool, shapeSeed, strokeSeed) {
  const [x, , width] = shape.viewBox;
  const middleX = x + width / 2;
  const { spiral, centreLoop } = shape;
  const spiralSamples = 60;
  const spiralPoints = Array.from({ length: spiralSamples + 1 }, (_, index) => {
    const progress = spiral.startFraction + (1 - spiral.startFraction) * index / spiralSamples;
    const angle = Math.PI / 2 + spiral.turns * Math.PI * 2 * (1 - progress); // unwinds to the bottom, heading right
    const radius = spiral.radius * progress;
    return [spiral.centre[0] + radius * Math.cos(angle), spiral.centre[1] + radius * Math.sin(angle)];
  });
  const loopPoint = (angle) => [middleX + centreLoop.width * angle - centreLoop.reach * Math.sin(angle), shape.baseline - centreLoop.height * Math.cos(angle)];
  const loopSamples = 30;
  const halfLoop = Array.from({ length: loopSamples + 1 }, (_, index) => loopPoint(-Math.PI + Math.PI * index / loopSamples));
  const spiralEnd = spiralPoints.at(-1), loopStart = halfLoop[0];
  const swoop = sampleCentreline(spiralEnd, [["C", spiralEnd[0] + 45, shape.baseline - 10, loopStart[0] - 45, loopStart[1], ...loopStart]]);
  const leftHalf = [...spiralPoints, ...swoop.slice(1), ...halfLoop.slice(1)];
  const rightHalf = leftHalf.slice(0, -1).reverse().map(([pointX, pointY]) => [2 * middleX - pointX, pointY]);
  return { strokes: [taperedOutline([...leftHalf, ...rightHalf], tool, DIVIDER_TAPERS.line, strokeSeed)], hatchArea: null };
}

function buntingDivider(shape, tool, shapeSeed, strokeSeed) {
  const random = rng(shapeSeed);
  const vary = (jitter) => (random() - 0.5) * 2 * jitter;
  const [x, , width] = shape.viewBox;
  const startX = x + DIVIDER_MARGIN, usableWidth = width - 2 * DIVIDER_MARGIN;
  const stringY = (pointX) => {
    const progress = (pointX - startX) / usableWidth;
    return shape.top + shape.sag * 4 * progress * (1 - progress);
  };
  const strokes = [taperedOutline(horizontalLine(shape.viewBox, stringY), tool, DIVIDER_TAPERS.line, strokeSeed)];
  const flagWidth = (usableWidth - shape.flagGap * (shape.flagCount + 1)) / shape.flagCount;
  const hatchedFlags = [];
  for (let flagIndex = 0; flagIndex < shape.flagCount; flagIndex++) {
    const leftX = startX + shape.flagGap + flagIndex * (flagWidth + shape.flagGap), rightX = leftX + flagWidth;
    const tipX = (leftX + rightX) / 2 + vary(shape.tipLeanJitter);
    const corners = [[leftX, stringY(leftX)], [tipX, stringY(tipX) + shape.flagDepth * (1 + vary(shape.depthJitter))], [rightX, stringY(rightX)]];
    // Only the two hanging sides are drawn; the top edge is the string itself.
    strokes.push(taperedOutline(polylinePoints(corners, 14), tool, DIVIDER_TAPERS.outline, strokeSeed + 10 + flagIndex));
    if (flagIndex % shape.hatchEvery === 0) hatchedFlags.push(closedPath(corners));
  }
  return { strokes, hatchArea: hatchedFlags.join(" ") || null };
}

const DIVIDER_DRAWERS = {
  wave: waveDivider, loops: loopsDivider, zigzag: zigzagDivider, vine: vineDivider, flourish: flourishDivider, bunting: buntingDivider,
};

function divider(toolName, shapeName, seed) {
  const tool = ARROW_TOOLS[toolName];
  const shape = DIVIDER_SHAPES[shapeName];
  const draw = DIVIDER_DRAWERS[shape.kind];
  const firstPass = draw(shape, tool, seed, seed);
  const toPaths = (strokes) => strokes.map((path) => `<path d="${path}"/>`).join("");
  const secondPass = tool.secondPass
    ? `<g transform="translate(${tool.secondPass.offset.join(" ")})" opacity="${tool.secondPass.opacity}">${toPaths(draw(shape, tool, seed, seed + 500).strokes)}</g>`
    : "";
  const out = `<g filter="url(#tool)" fill="${tool.color}" opacity="${tool.opacity}">
${firstPass.hatchArea ? hatching(firstPass.hatchArea, tool, shape.viewBox) : ""}
${toPaths(firstPass.strokes)}
${secondPass}
</g>`;
  write(`${FOLDERS.dividers}/${toolName}-${shapeName}`, shape.viewBox, drawingToolFilter(tool, seed), out);
}

for (const toolName of Object.keys(ARROW_TOOLS))
  Object.keys(DIVIDER_SHAPES).forEach((shapeName, index) => divider(toolName, shapeName, DIVIDER_FIRST_SEED + index));

// ================================================================ HIGHLIGHTS
GROUP = "Highlights";

/** A smooth wandering offset: a few low-frequency waves with random phases. */
function wander(random, amplitude) {
  const waves = [0, 1, 2].map((index) => ({ frequency: [0.7, 1.9, 4.3][index] + random(), phase: random() * 6.283, weight: [0.55, 0.3, 0.15][index] }));
  return (progress) => amplitude * waves.reduce((sum, wave) => sum + wave.weight * Math.sin(progress * wave.frequency * 6.283 + wave.phase), 0);
}

/** Outline of one chisel-tip stroke from x = startX, length long. Returns { path, topEdge, bottomEdge }. */
function highlightStrokeOutline(startX, length, startY, seed) {
  const random = rng(seed);
  const topWander = wander(random, HIGHLIGHTER.edgeWander), bottomWander = wander(random, HIGHLIGHTER.edgeWander);
  const bowDirection = random() < 0.5 ? -1 : 1, tiltDirection = random() < 0.5 ? -1 : 1;
  const centreline = (progress) => startY + bowDirection * HIGHLIGHTER.bow * Math.sin(progress * Math.PI) + tiltDirection * HIGHLIGHTER.tilt * (progress - 0.5);
  const count = Math.max(4, Math.round(length / HIGHLIGHTER.edgeStep));
  const top = [], bottom = [];
  for (let index = 0; index <= count; index++) {
    const progress = index / count;
    const x = startX + progress * length;
    // The chisel cut: the top edge starts and ends a little further right than the bottom edge.
    top.push([x + HIGHLIGHTER.chiselSlant, centreline(progress) - HIGHLIGHTER.bandHeight / 2 + topWander(progress)]);
    bottom.push([x, centreline(progress) + HIGHLIGHTER.bandHeight / 2 + bottomWander(progress)]);
  }
  const line = (points) => "M" + points.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join(" L");
  return { path: line([...top, ...[...bottom].reverse()]) + " Z", topEdge: line(top), bottomEdge: line(bottom) };
}

/** One highlighter stroke (or a stroke plus a second pass over its start). */
function highlight(colorName, lengthName, seed, doublePass = false) {
  const width = HIGHLIGHTER.lengths[lengthName];
  const ink = HIGHLIGHTER.colors[colorName];
  const { padding, bandHeight, streaks, pooling, edgeInk } = HIGHLIGHTER;
  const centreY = bandHeight / 2 + 2;
  const passes = [highlightStrokeOutline(0, width, centreY, seed)];
  if (doublePass) {
    const { startFraction, lengthFraction, offsetY, seedOffset } = HIGHLIGHTER.doublePass;
    passes.push(highlightStrokeOutline(width * startFraction, width * lengthFraction, centreY + offsetY, seed + seedOffset));
  }
  const streakIntercept = 1 - streaks.strength * 0.6;
  const streakChannel = (channel) => `<feFunc${channel} type="linear" slope="${streaks.strength}" intercept="${streakIntercept}"/>`;
  const defs = `<filter id="felt" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${streaks.frequency}" numOctaves="2" seed="${seed}" result="streakNoise"/>
<feColorMatrix in="streakNoise" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="streakGray"/>
<feComponentTransfer in="streakGray" result="streakLayer">${["R", "G", "B"].map(streakChannel).join("")}</feComponentTransfer>
<feBlend in="SourceGraphic" in2="streakLayer" mode="multiply" result="streaked"/>
<feComposite in="streaked" in2="SourceGraphic" operator="in"/>
</filter>
<linearGradient id="pooling" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${ink}" stop-opacity="${pooling.startOpacity}"/><stop offset="${pooling.shoulderOffset}" stop-color="${ink}" stop-opacity="${pooling.shoulderOpacity}"/><stop offset="1" stop-color="${ink}" stop-opacity="${pooling.endOpacity}"/></linearGradient>`;
  const edgeColor = shadeColor(ink, -edgeInk.darken);
  const edgeStroke = (path) => `<path d="${path}" fill="none" stroke="${edgeColor}" stroke-width="${edgeInk.width}" stroke-opacity="${edgeInk.opacity}" stroke-linecap="round"/>`;
  // Passes are separate translucent layers, so where they overlap the ink is darker.
  const out = passes.map(({ path, topEdge, bottomEdge }) => `<g opacity="${HIGHLIGHTER.opacity}">
<g filter="url(#felt)"><path d="${path}" fill="url(#pooling)"/></g>
${edgeStroke(topEdge)}
${edgeStroke(bottomEdge)}
</g>`).join("\n");
  const viewBox = [-padding, -padding, width + HIGHLIGHTER.chiselSlant + padding * 2, bandHeight + padding * 2 + 4];
  const name = doublePass ? `${colorName}-double-pass` : `${colorName}-${lengthName}`;
  write(`${FOLDERS.highlights}/${name}`, viewBox, defs, out, { stretch: true });
}

Object.keys(HIGHLIGHTER.colors).forEach((colorName, colorIndex) => {
  const colorSeed = HIGHLIGHTER.firstSeed + colorIndex * 10;
  Object.keys(HIGHLIGHTER.lengths).forEach((lengthName, lengthIndex) => highlight(colorName, lengthName, colorSeed + lengthIndex));
  highlight(colorName, HIGHLIGHTER.doublePass.length, colorSeed + 5, true);
});

// ================================================================ BORDERS
GROUP = "Borders";

const borderTool = { ...ARROW_TOOLS[BORDER.tool], width: BORDER.lineWidth };

/** Resample a polyline so points are about BORDER.sampleSpacing apart (straight lines need inner points to taper). */
function resamplePolyline(points) {
  const result = [points[0]];
  for (let index = 1; index < points.length; index++) {
    const [startX, startY] = points[index - 1], [endX, endY] = points[index];
    const steps = Math.max(1, Math.round(Math.hypot(endX - startX, endY - startY) / BORDER.sampleSpacing));
    for (let step = 1; step <= steps; step++) result.push([startX + (endX - startX) * step / steps, startY + (endY - startY) * step / steps]);
  }
  return result;
}

// Motif shapes are in side coordinates: x along the side, y toward the inside of the frame, the border line at y = 0.
/** A half-ellipse hanging from y = 0, from x to x + width, depth deep (negative depth points back toward the line). */
function hangingArc(x, width, depth) {
  return Array.from({ length: 25 }, (_, step) => {
    const angle = Math.PI - (step / 24) * Math.PI;
    return [x + width / 2 + (width / 2) * Math.cos(angle), depth * Math.sin(angle)];
  });
}

/** A pointed leaf leaning forward from the line on one side (1 inside, -1 outside): its outline and a short centre vein. */
function leafStrokes(x, side, length, width, leafShape) {
  const angle = side * leafShape.angleDegrees * Math.PI / 180;
  const axis = [Math.cos(angle), Math.sin(angle)], across = [-axis[1], axis[0]];
  const pointAt = (progress, bulge) => [x + axis[0] * length * progress + across[0] * bulge, axis[1] * length * progress + across[1] * bulge];
  const half = (direction) => Array.from({ length: 13 }, (_, step) => {
    const progress = direction > 0 ? step / 12 : 1 - step / 12;
    return pointAt(progress, direction * (width / 2) * Math.sin(progress * Math.PI) ** leafShape.fullness);
  });
  return [[...half(1), ...half(-1).slice(1)], [pointAt(0, 0), pointAt(leafShape.veinLength, 0)]];
}

/** Each motif returns { strokes, dots } for one repeat starting at x; size is its small random scale. */
const MOTIF_DRAWINGS = {
  bunting: ({ pitch, edgeGap, depth }, x, size) => ({ strokes: [[[x + edgeGap, 0], [x + pitch / 2, depth * size], [x + pitch - edgeGap, 0]]] }),
  "double-scallop": ({ pitch, depth, inner }, x, size) => ({ strokes: [hangingArc(x, pitch, depth * size), hangingArc(x + inner.offset, inner.width, inner.depth * size)] }),
  vine: ({ leaf }, x, size, index) => ({ strokes: leafStrokes(x, index % 2 === 0 ? 1 : -1, leaf.length * size, leaf.width * size, leaf) }),
  "dotted-arches": ({ pitch, depth, dotDepth, dotRadius }, x, size) => ({ strokes: [hangingArc(x, pitch, depth * size)], dots: [[x + pitch / 2, dotDepth * size, dotRadius]] }),
  "dotted-wave": ({ pitch, gap, height, dotPosition, dotRadius }, x, size) => ({
    strokes: [hangingArc(x, pitch, -height * size).map(([pointX, pointY]) => [pointX, pointY + gap + height])],
    dots: [[x + pitch / 2, gap + height * dotPosition, dotRadius]],
  }),
};

/** A filled dot, slightly lumpy, as outline points. */
function dotOutline([centreX, centreY, radius], random) {
  const lumps = wander(random, BORDER.hand.dotRoundness);
  return Array.from({ length: 16 }, (_, step) => {
    const angle = (step / 16) * 2 * Math.PI;
    const lumpyRadius = radius * (1 + lumps(step / 16));
    return [centreX + Math.cos(angle) * lumpyRadius, centreY + Math.sin(angle) * lumpyRadius];
  });
}

/** A line around the frame with the motif repeated along the inside of each side. */
function motifBorderPaths(motifName, seed, frameWidth, frameHeight) {
  const motif = BORDER_MOTIFS[motifName], drawMotif = MOTIF_DRAWINGS[motifName], hand = BORDER.hand;
  const random = rng(seed);
  const nudge = () => (random() - 0.5) * 2 * hand.cornerJitter;
  const corners = [[0, 0], [frameWidth, 0], [frameWidth, frameHeight], [0, frameHeight]].map(([x, y]) => [x + nudge(), y + nudge()]);
  const strokes = [], dots = [];
  corners.forEach((from, sideIndex) => {
    const to = corners[(sideIndex + 1) % 4];
    const sideLength = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const along = [(to[0] - from[0]) / sideLength, (to[1] - from[1]) / sideLength];
    const inward = [-along[1], along[0]];
    const drift = wander(random, hand.baselineWander);
    const toFrame = ([x, y]) => {
      const sideways = y + drift(x / sideLength);
      return [from[0] + along[0] * x + inward[0] * sideways, from[1] + along[1] * x + inward[1] * sideways];
    };
    const borderLine = resamplePolyline([[-hand.cornerOvershoot, 0], [sideLength + hand.cornerOvershoot, 0]]).map(toFrame);
    strokes.push(taperedOutline(borderLine, borderTool, BORDER.baselineTaper, seed + sideIndex * 17));
    // Motifs are centred on the side and stop short of the corners.
    const count = Math.floor((sideLength - hand.motifInset * 2) / motif.pitch);
    const firstX = (sideLength - count * motif.pitch) / 2;
    for (let index = 0; index < count; index++) {
      const size = 1 + (random() - 0.5) * 2 * hand.sizeJitter;
      const x = firstX + index * motif.pitch + (random() - 0.5) * 2 * hand.placementJitter;
      const drawn = drawMotif(motif, x, size, index);
      (drawn.strokes || []).forEach((stroke, strokeIndex) =>
        strokes.push(taperedOutline(resamplePolyline(stroke).map(toFrame), borderTool, BORDER.motifTaper, seed + sideIndex * 500 + index * 7 + strokeIndex)));
      (drawn.dots || []).forEach((dot) => dots.push(closedPath(dotOutline(dot, random).map(toFrame))));
    }
  });
  return [...strokes, ...dots];
}

/** Points around a rounded rectangle, clockwise from the top-left. */
function roundedRectangle(left, top, right, bottom, radius) {
  const corner = (centreX, centreY, startAngle) => Array.from({ length: 13 }, (_, step) => {
    const angle = startAngle + (step / 12) * (Math.PI / 2);
    return [centreX + Math.cos(angle) * radius, centreY + Math.sin(angle) * radius];
  });
  return resamplePolyline([
    ...corner(left + radius, top + radius, Math.PI), ...corner(right - radius, top + radius, -Math.PI / 2),
    ...corner(right - radius, bottom - radius, 0), ...corner(left + radius, bottom - radius, Math.PI / 2),
    [left, top + radius],
  ]);
}

/** Cloud: puffs bulging outward from a rounded rectangle, one stroke that overlaps where it closes. */
function cloudBorderPaths(seed, frameWidth, frameHeight) {
  const cloud = BORDER_MOTIFS.cloud;
  const random = rng(seed);
  const outline = roundedRectangle(cloud.inset, cloud.inset, frameWidth - cloud.inset, frameHeight - cloud.inset, cloud.cornerRadius);
  // Start partway along the top edge, so the pen closes the shape on a straight stretch, not a corner.
  const startIndex = Math.round(outline.length * cloud.startFraction);
  const base = [...outline.slice(startIndex), ...outline.slice(1, startIndex + 1)];
  const distances = cumulativeDistances(base);
  const perimeter = distances.at(-1);
  // Split the perimeter into puffs of random length, then stretch them to fit exactly.
  const puffLengths = [];
  for (let total = 0; total < perimeter - cloud.puffMinimum;) {
    const length = cloud.puffMinimum + random() * (cloud.puffMaximum - cloud.puffMinimum);
    puffLengths.push(length);
    total += length;
  }
  const stretch = perimeter / puffLengths.reduce((sum, length) => sum + length, 0);
  const puffStarts = [0];
  puffLengths.forEach((length) => puffStarts.push(puffStarts.at(-1) + length * stretch));
  const points = base.map((point, index) => {
    const distance = distances[index];
    const nextPuff = puffStarts.findIndex((start) => start > distance);
    const puffIndex = nextPuff === -1 ? puffLengths.length - 1 : Math.max(0, Math.min(puffLengths.length - 1, nextPuff - 1));
    const puffStart = puffStarts[puffIndex], puffLength = puffStarts[puffIndex + 1] - puffStart;
    const progress = Math.min(1, Math.max(0, (distance - puffStart) / puffLength));
    const height = puffLength * cloud.puffHeight * Math.max(0, Math.sin(progress * Math.PI)) ** cloud.puffFullness;
    const [normalX, normalY] = unitNormal(base, index);
    return [point[0] - normalX * height, point[1] - normalY * height]; // the normal points inward, so subtract
  });
  const closingCount = Math.round(cloud.closingOverlap / BORDER.sampleSpacing);
  const stroke = [...points, ...points.slice(1, closingCount).map(([x, y]) => [x + 0.7, y + 0.8])];
  return [taperedOutline(stroke, borderTool, BORDER.motifTaper, seed)];
}

function border(motifName, sizeName, seed) {
  const [frameWidth, frameHeight] = BORDER.sizes[sizeName];
  const isCloud = motifName === "cloud";
  const paths = isCloud ? cloudBorderPaths(seed, frameWidth, frameHeight) : motifBorderPaths(motifName, seed, frameWidth, frameHeight);
  // The cloud is one closed loop, so even-odd keeps its middle empty.
  const out = `<g filter="url(#tool)" fill="${borderTool.color}" opacity="${borderTool.opacity}"${isCloud ? ' fill-rule="evenodd"' : ""}>
${paths.map((path) => `<path d="${path}"/>`).join("\n")}
</g>`;
  const { padding } = BORDER;
  write(`${FOLDERS.borders}/${motifName}-${sizeName}`, [-padding, -padding, frameWidth + padding * 2, frameHeight + padding * 2], drawingToolFilter(borderTool, seed), out);
}

Object.keys(BORDER_MOTIFS).forEach((motifName, motifIndex) =>
  Object.keys(BORDER.sizes).forEach((sizeName, sizeIndex) => border(motifName, sizeName, BORDER.firstSeed + motifIndex * 10 + sizeIndex)));

// ================================================================ BACKGROUNDS
GROUP = "Backgrounds";
write(`${FOLDERS.backgrounds}/paper`, [0, 0, 600, 600],
  texture("tex", { grain: 0.22, blotch: 0.06, blotchFreq: 0.01, relief: 0.1, reliefFreq: 0.05, seed: 91, stitch: true }),
  `<g filter="url(#tex)"><rect width="600" height="600" fill="#f6f0e3"/></g>`);

// ================================================================ manifest + preview
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const groups = [...new Set(manifest.map((m) => m.group))];
const preview = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scrapbook Kit</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Inter:wght@400;600&display=swap">
<style>
  :root { --bg: url(${FOLDERS.backgrounds}/paper.svg); --label: #4a3f33; }
  body { margin: 0; font: 14px/1.4 Inter, system-ui, sans-serif; color: var(--label); background: #f6f0e3 var(--bg); }
  body[data-bg="dark"] { --bg: none; --label: #ddd; background-color: #1d1d20; }
  body[data-bg="check"] { --bg: repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 20px 20px; }
  header { display: flex; flex-wrap: wrap; gap: 12px; align-items: baseline; justify-content: space-between; padding: 24px 16px 8px; max-width: 1280px; margin: 0 auto; }
  h1 { font: 600 44px/1 Caveat, cursive; margin: 0; }
  h2 { font: 600 30px/1 Caveat, cursive; margin: 32px 0 12px; }
  .bgs button { font: inherit; padding: 6px 12px; border-radius: 6px; border: 1px solid #0003; background: #fff8; cursor: pointer; }
  .bgs button[aria-pressed="true"] { background: #4a3f33; color: #fff; }
  main { max-width: 1280px; margin: 0 auto; padding: 0 16px 64px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; }
  figure { margin: 0; display: flex; flex-direction: column; gap: 6px; }
  figure.wide { grid-column: span 2; }
  .stage { display: grid; place-items: center; min-height: 220px; padding: 8px; }
  .stage img { max-width: 100%; max-height: 300px; }
  figcaption { font-size: 12px; opacity: 0.8; }
  figcaption code { font-weight: 600; }
  @media (max-width: 560px) { figure.wide { grid-column: auto; } }
</style></head>
<body>
<header><h1>Scrapbook kit</h1>
<div class="bgs" role="group" aria-label="Preview background">
  <button data-bg="paper" aria-pressed="true">Paper</button><button data-bg="dark">Dark</button><button data-bg="check">Transparency</button>
</div></header>
<main>
${groups.map((g) => `<h2>${g}</h2><div class="grid">${manifest.filter((m) => m.group === g).map((m) => `
<figure class="${m.width > 700 ? "wide" : ""}"><div class="stage"><img src="${m.file}" alt="${m.name}" loading="lazy"></div>
<figcaption><code>/scrapbook/${m.file}</code> · ${m.width}×${m.height}</figcaption></figure>`).join("")}</div>`).join("\n")}
</main>
<script>
  document.querySelectorAll('.bgs button').forEach((b) => b.addEventListener('click', () => {
    document.body.dataset.bg = b.dataset.bg;
    document.querySelectorAll('.bgs button').forEach((o) => o.setAttribute('aria-pressed', o === b));
  }));
</script>
</body></html>
`;
writeFileSync(join(OUT, "preview.html"), preview);
console.log(`Wrote ${manifest.length} assets + preview.html to ${OUT}`);
