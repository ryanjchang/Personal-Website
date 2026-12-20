// Art direction for the scrapbook kit, as specified in Image-Generation-Guidelines.md.
// generate.mjs reads these; change a value here to restyle every asset that uses it.

// ---------------------------------------------------------------- shared
export const SHADOW_COLOR = "#2a1d10";
export const NAVY_INK = "#2c3c6b";
export const KIT_COLOR_NAMES = ["yellow", "pink", "blue", "mint"];

// Output folders inside public/scrapbook/, by type.
export const FOLDERS = {
  backgrounds: "backgrounds",
  paper: "paper",
  stickyNotes: "notes/sticky-note",
  tape: "connectors/tape",
  paperClips: "connectors/paper-clip",
  connectors: "connectors",
  notebooks: "notebooks",
  arrows: "arrows",
  dividers: "dividers",
  highlights: "highlights",
  borders: "borders",
};

// ---------------------------------------------------------------- sticky note (hybrid: paper + navy ink)
export const STICKY_NOTE = {
  size: 300,
  viewBox: [-25, -25, 360, 380], // room for the lifted cast shadow
  adhesiveBand: { height: 38, color: "#6b5000", opacity: 0.05 },
  colors: {
    yellow: { top: "#f3cf3e", bottom: "#f8de5e", seed: 51 },
    pink: { top: "#f19bb0", bottom: "#f6b3c3", seed: 52 },
    blue: { top: "#9cc3ea", bottom: "#b4d3f0", seed: 53 },
    mint: { top: "#b5dba0", bottom: "#c8e6b7", seed: 54 },
  },
  texture: { grain: 0.25, blotch: 0.08, relief: 0.08 },
  ink: { color: NAVY_INK, opacity: 0.7, strokeWidth: 1.5, wobbleScale: 4, wobbleFrequency: 0.018 },
  contactShadow: { near: 0.3, nearBlur: 0.8, nearDy: 0.8, far: 0.12, blur: 2, dx: 1.5, dy: 1.4 },
  // The note is stuck only along its adhesive band, so the bottom edge lifts off the surface.
  lift: { drop: 11, spread: 4, blur: 6, topOpacity: 0.04, middleOpacity: 0.12, bottomOpacity: 0.6 },
  liftShading: { start: 0.65, opacity: 0.08 }, // bottom 35% darkens as it tilts away from the light
};

// ---------------------------------------------------------------- tape (realistic, no outline)
export const TAPE = {
  height: 56,
  lengths: { short: 110, long: 300 },
  padding: 15,
  tornEnd: { amp: 1.5, jag: 1.8, step: 1.6 },
  fringe: { outset: 0.8, extraJag: 0.8, lighten: 0.3, opacity: 0.35 },
  washi: {
    colors: { yellow: "#f5d66e", pink: "#f2a7ab", blue: "#94b9e6", mint: "#a8d39e" },
    opacity: 0.92, grain: 0.22, fibers: 0.07,
  },
  masking: { color: "#e6d6aa", opacity: 0.97, grain: 0.3, fibers: 0.03 },
  prints: ["solid", "gingham"],
  gingham: { cell: 9, darken: 0.28, bandOpacity: 0.22, crossOpacity: 0.38, misregisterDegrees: 0.6 },
  wrinkle: { width: 46, highlightOpacity: 0.08, shadeOpacity: 0.035, minimumAngle: 62, angleRange: 22 },
  edges: { topHighlightOpacity: 0.3, bottomShadeOpacity: 0.1 },
  texture: { grainFrequency: "1.2 0.8", fiberFrequency: "0.02 0.45", blotchFrequency: 0.025, blotch: 0.12 },
  shadow: { near: 0.14, nearBlur: 0.4, nearDy: 0.4, far: 0.06, blur: 1.5, dx: 0, dy: 0.8 },
  firstSeed: 61,
};

// ---------------------------------------------------------------- paper clip (realistic, no outline)
export const PAPER_CLIP = {
  viewBox: [-20, -15, 100, 190],
  // One continuous gem-clip wire; the front path is the inner loop plus the top bend,
  // the part drawn over the paper it clips onto.
  wholePath: "M42 46 V119 A12 12 0 0 1 18 120 V26 A16 16 0 0 1 50 25 V131 A20 20 0 0 1 10 129 V42",
  frontPath: "M42 46 V119 A12 12 0 0 1 18 120 V26 A16 16 0 0 1 50 25 V40",
  wireWidth: 4.4,
  bodyWidthFraction: 0.9,
  highlightWidthFraction: 0.22,
  shadowSideOffset: 0.6, // the dark rim shows only on the side away from the top-left light
  highlightOffset: [-0.7, -0.6],
  bend: { scale: 1.5, frequency: 0.008, seed: 121 },
  reflectionGradient: [0, 10, 30, 140], // x1 y1 x2 y2 in clip units, for banded metal
  finishes: {
    steel: { edge: "#5d6168", body: ["#b9bdc3", "#8d9198", "#d7dadd", "#9a9ea5", "#c4c7cc"], highlight: "#ffffff", highlightOpacity: 0.85 },
    yellow: { edge: "#b8952a", body: ["#f2cf52"], highlight: "#fff8d8", highlightOpacity: 0.55 },
    pink: { edge: "#c0707e", body: ["#f0a3b0"], highlight: "#fff0f3", highlightOpacity: 0.55 },
    blue: { edge: "#5f88b8", body: ["#96bde8"], highlight: "#f2f8ff", highlightOpacity: 0.55 },
    mint: { edge: "#6f9a66", body: ["#a9d59e"], highlight: "#f3fbef", highlightOpacity: 0.55 },
  },
  shadow: { near: 0.35, nearBlur: 0.7, nearDx: 1, nearDy: 1.2, far: 0.14, blur: 2.2, dx: 2.5, dy: 3 },
};

// ---------------------------------------------------------------- arrows (hand-drawn pen and pencil)
// Every stroke is a filled outline whose width follows a pressure taper, so lines swell and thin like real ink.
export const ARROW_TOOLS = {
  pen: {
    color: "#24211f", opacity: 0.92, width: 3.2, jitter: 0.12, wobble: 1.2, grain: null, secondPass: null,
    hatch: { spacing: 7, width: 0.9, angle: 22, opacity: 0.85 },
  },
  pencil: {
    color: "#45423e", opacity: 0.95, width: 2.4, jitter: 0.18, wobble: 1.6,
    grain: { frequency: 1.3, coverage: 3.2, cutoff: -0.45 }, // graphite skipping over the paper's tooth
    secondPass: { offset: [0.9, -0.6], opacity: 0.5 }, // faint second sketch line
    hatch: { spacing: 4.5, width: 1, angle: 22, opacity: 0.75 },
  },
};

// How pressure changes along each kind of stroke (fractions of the tool width and of the stroke length).
export const ARROW_TAPERS = {
  shaft: { startWidth: 0.3, startLength: 0.3, endWidth: 0.9, endLength: 0.1 }, // light at the tail, full into the head
  barb: { startWidth: 1.15, startLength: 0.05, endWidth: 0.3, endLength: 0.85 }, // heaviest at the tip
  dash: { startWidth: 0.55, startLength: 0.4, endWidth: 0.5, endLength: 0.4 },
  outline: { startWidth: 0.7, startLength: 0.03, endWidth: 0.6, endLength: 0.03 },
};

// Arrowhead: two short barbs leaving the tip, slightly curved and never quite symmetric.
export const ARROW_HEAD = { length: 21, spreadDegrees: 32, curve: 0.05, lengthJitter: 0.15, spreadJitterDegrees: 4 };
export const ARROW_DASHES = { length: 7, lengthJitter: 1.5, gap: 5, gapJitter: 1, gapBeforeHead: 6 };
export const ARROW_BLOCK = { shaftHalfWidth: 11, headHalfWidth: 28, headLength: 34 };
export const ARROW_SAMPLES = { perCurve: 48, perLine: 12 };

// Centrelines: ["L", x,y] and ["C", x1,y1, x2,y2, x,y] segments from start.
const CURVED_SHAFT = { start: [10, 60], segments: [["C", 50, 12, 120, 8, 182, 38]] };
// The loop sits mid-arrow and is about as wide as it is tall: the line rises into it,
// goes around, and crosses itself on the way out, like one pen motion.
const LOOP_SHAFT = { start: [10, 64], segments: [
  ["C", 40, 64, 70, 60, 86, 48],
  ["C", 98, 39, 112, 36, 110, 26],
  ["C", 108, 14, 90, 10, 82, 18],
  ["C", 74, 27, 78, 40, 88, 50],
  ["C", 98, 60, 130, 58, 187, 29],
] };
const BLOCK_UP_SHAFT = { start: [40, 128], segments: [["L", 40, 52]] };
const BLOCK_CURVED_SHAFT = { start: [14, 118], segments: [["C", 50, 116, 84, 98, 102, 62]] };

// kind: "line" (shaft + drawn head), "dashed" (dashed shaft + drawn head), "block" (outline, optionally hatched).
export const ARROW_SHAPES = {
  curved: { viewBox: [-5, -5, 205, 80], kind: "line", shaft: CURVED_SHAFT },
  "curved-dashed": { viewBox: [-5, -5, 205, 80], kind: "dashed", shaft: CURVED_SHAFT },
  loop: { viewBox: [-5, -5, 210, 85], kind: "line", shaft: LOOP_SHAFT },
  "loop-dashed": { viewBox: [-5, -5, 210, 85], kind: "dashed", shaft: LOOP_SHAFT },
  "block-up-empty": { viewBox: [-2, -3, 84, 140], kind: "block", shaft: BLOCK_UP_SHAFT },
  "block-up-full": { viewBox: [-2, -3, 84, 140], kind: "block", shaft: BLOCK_UP_SHAFT, hatched: true },
  "block-curved-empty": { viewBox: [0, 0, 150, 140], kind: "block", shaft: BLOCK_CURVED_SHAFT },
  "block-curved-full": { viewBox: [0, 0, 150, 140], kind: "block", shaft: BLOCK_CURVED_SHAFT, hatched: true },
};
export const ARROW_FIRST_SEED = 87;

// ---------------------------------------------------------------- dividers (hand-drawn pen and pencil, same tools as arrows)
// A line drawn across the page to separate sections. Drawn with ARROW_TOOLS, so the ink, wobble and pencil grain match the arrows.
export const DIVIDER_TAPERS = {
  line: { startWidth: 0.35, startLength: 0.12, endWidth: 0.35, endLength: 0.12 }, // light touch-down and lift-off at both ends
  outline: ARROW_TAPERS.outline, // closed shapes: leaves and flags
  vein: { startWidth: 0.8, startLength: 0.05, endWidth: 0.2, endLength: 0.7 }, // leaf midrib, fading toward the tip
};
export const DIVIDER_SAMPLES = 260; // points along a full-width line
export const DIVIDER_MARGIN = 12; // gap between the line ends and the viewBox edge

// kind picks the drawing routine in generate.mjs; the other values are its settings, in SVG units.
export const DIVIDER_SHAPES = {
  // A single loose wave whose height drifts a little from crest to crest.
  wave: { viewBox: [0, 0, 320, 40], kind: "wave", baseline: 20, amplitude: 6, waves: 5, amplitudeJitter: 0.25 },
  // Cursive coil: one stroke of small loops that cross over themselves at the top.
  loops: { viewBox: [0, 0, 320, 40], kind: "loops", baseline: 20, loopCount: 10, loopWidth: 8, loopHeight: 8 },
  // Sharp points of slightly uneven height and spacing.
  zigzag: { viewBox: [0, 0, 320, 40], kind: "zigzag", baseline: 20, points: 22, amplitude: 7, heightJitter: 0.2, spacingJitter: 0.15 },
  // A wavy stem with leaves alternating above and below, each leaning toward the end of the stem.
  vine: {
    viewBox: [0, 0, 320, 50], kind: "vine", baseline: 25, amplitude: 4, waves: 2.5,
    leafCount: 12, leaf: { length: 14, width: 5, angleDegrees: 42, veinLength: 0.7, lengthJitter: 0.15, angleJitterDegrees: 8 },
  },
  // Line curling into a spiral at each end, with one small loop in the middle. Mirror-symmetric.
  flourish: {
    viewBox: [0, 0, 320, 40], kind: "flourish", baseline: 20,
    spiral: { centre: [34, 18], radius: 10, turns: 1.25, startFraction: 0.15 },
    centreLoop: { width: 4, reach: 9, height: 7 },
  },
  // Pennant bunting: a sagging string with downward triangle flags; every other flag is hatched (never solid-filled).
  bunting: {
    viewBox: [0, 0, 320, 50], kind: "bunting", top: 8, sag: 6, flagCount: 7, flagGap: 6, flagDepth: 26,
    depthJitter: 0.1, tipLeanJitter: 3, hatchEvery: 2,
  },
};
export const DIVIDER_FIRST_SEED = 141;

// ---------------------------------------------------------------- highlighter (translucent felt-tip ink, no outline)
export const HIGHLIGHTER = {
  bandHeight: 26,
  lengths: { short: 120, medium: 220, long: 340 },
  padding: 6,
  edgeStep: 4, // spacing of points along the top and bottom edges
  // Kit hues, brighter and more saturated than tape or notes, like real highlighter ink.
  colors: { yellow: "#f6dc4a", pink: "#f39bbb", blue: "#8fc8ee", mint: "#a6dd94" },
  opacity: 0.62, // the band itself; in use it also multiplies with what is under it
  chiselSlant: 5, // how far the cut ends lean (the felt tip is angled)
  edgeWander: 0.9, // unsteady hand: how much the top and bottom edges drift
  bow: 1.6, // the whole stroke bends slightly
  tilt: 1.2, // and drifts up or down from start to end
  streaks: { frequency: "0.006 0.42", strength: 0.22 }, // felt-tip lines along the stroke
  pooling: { startOpacity: 1, shoulderOffset: 0.15, shoulderOpacity: 0.92, endOpacity: 0.78 }, // ink is heaviest where the tip touches down
  edgeInk: { width: 1.4, opacity: 0.35, darken: 0.18 }, // ink collects along the edges
  doublePass: { length: "medium", startFraction: 0.04, offsetY: -3.5, lengthFraction: 0.6, seedOffset: 31 }, // going back over part of the stroke
  firstSeed: 11,
};

// ---------------------------------------------------------------- borders (fine-liner pen doodle frames)
export const BORDER = {
  tool: "pen", // drawn with ARROW_TOOLS.pen, but thinner
  lineWidth: 1.6, // a fine-liner, about half the arrow pen
  padding: 16, // room around the frame for crossing corners and outer leaves
  sizes: { square: [200, 200], "3x2": [300, 200], "3x1": [360, 120], "5x4": [150, 120] }, // 5x4 fits the Work timeline cards
  sampleSpacing: 0.6,
  baselineTaper: { startWidth: 0.5, startLength: 0.04, endWidth: 0.4, endLength: 0.05 },
  motifTaper: { startWidth: 0.6, startLength: 0.12, endWidth: 0.5, endLength: 0.12 },
  hand: {
    cornerOvershoot: 6, // border lines run past each corner, so they cross
    cornerJitter: 1.8, // corners land a little off a true rectangle
    baselineWander: 0.7, // lines drift instead of running ruler-straight
    motifInset: 9, // motifs stop this far before a corner
    sizeJitter: 0.1, // each motif is up to 10% bigger or smaller
    placementJitter: 0.5,
    dotRoundness: 0.12, // dots are a little lumpy
  },
  firstSeed: 300,
};

// Motifs repeat along the inside of the border line. Units: along the side (pitch, widths) and toward the inside (depths).
export const BORDER_MOTIFS = {
  bunting: { pitch: 17, edgeGap: 1.5, depth: 12 }, // open triangles hanging from the line
  "double-scallop": { pitch: 18, depth: 10, inner: { offset: 4, width: 10, depth: 5.5 } }, // arcs with a smaller arc inside
  vine: { pitch: 12, leaf: { length: 10, width: 4.6, angleDegrees: 40, fullness: 0.75, veinLength: 0.65 } }, // leaves alternating on both sides
  "dotted-arches": { pitch: 20, depth: 9, dotDepth: 4.2, dotRadius: 1.5 }, // arcs hanging from the line, a dot in each
  "dotted-wave": { pitch: 18, gap: 3, height: 7, dotPosition: 0.6, dotRadius: 1.5 }, // a separate wave inside the line, bumps toward it, a dot under each
  // No border line: one stroke of outward puffs of varying size around a rounded rectangle.
  cloud: { cornerRadius: 22, inset: 8, puffMinimum: 16, puffMaximum: 34, puffHeight: 0.3, puffFullness: 0.7, startFraction: 0.12, closingOverlap: 10 },
};
