// Art direction for the scrapbook kit, as specified in Image-Generation-Guidelines.md.
// generate.mjs reads these; change a value here to restyle every asset that uses it.

// ---------------------------------------------------------------- shared
// The font for text drawn into assets (the cover title), relative to this folder: Rustyne,
// the notebook's title font (FONT_FAMILIES.title in src/notebook/constants/pageGeometry.js).
export const TITLE_FONT_FILE = "./fonts/rustyne/Rustyne.ttf";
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
  banners: "banners",
  arrowNotes: "notes/arrow-note",
  stripNotes: "notes/strip-note",
  doodles: "doodles",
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

// Muted colours made only as arrow notes and strip notes, on top of the sticky-note ones: the
// section tabs' colours (COLORS.tab* in src/notebook/constants/colors.js), each a touch lighter toward
// the bottom. New colours go at the end, so the notes already made keep their seeds.
export const NOTE_TAB_COLORS = {
  periwinkle: { top: "#9aafd6", bottom: "#b0c1e0" },
  blush: { top: "#e6c4b6", bottom: "#eed3c8" },
  sage: { top: "#93b39a", bottom: "#a8c3ae" },
  gray: { top: "#aab1bc", bottom: "#bcc2cb" }, // the slate tab (#8a94a3), lightened so navy writing reads on it
};

// ---------------------------------------------------------------- arrow sticky note (hybrid, same paper as the sticky note)
// Sticky-note paper cut into an arrow pointing right (flip it to point left). The adhesive
// strip runs along the flat tail end, so the pointed end is the part that lifts off the page.
export const ARROW_NOTE = {
  width: 300, // tail to tip: long and low, so a column of them can interlock
  height: 64,
  pointLength: 30, // from where the point starts to the tip
  padding: 22, // room around the note for the lifted cast shadow
  adhesiveBand: { width: 26, color: "#6b5000", opacity: 0.05 },
  // the same colours, texture, outline and contact shadow as STICKY_NOTE
  lift: { drop: 6, spread: 3, blur: 4, tailOpacity: 0.04, middleOpacity: 0.12, tipOpacity: 0.5 },
  liftShading: { start: 0.6, opacity: 0.08 }, // the part toward the tip darkens as it tilts away from the light
  // colours: the sticky-note ones, then NOTE_TAB_COLORS
  firstSeed: 450,
};

// ---------------------------------------------------------------- strip sticky note (hybrid, same paper as the sticky note)
// A plain rectangle of sticky-note paper, stuck along its left end; the right end lifts a little.
// Made at several lengths at one height (notes/strip-note/{color}-{length}.svg), so a strip of any
// proportions uses the closest file and is stretched only by the small remainder. Change the
// numbers together with STRIP_NOTE in src/notebook/constants/pageArt.js.
export const STRIP_NOTE = {
  lengths: [192, 256, 320, 384, 448, 512, 576], // 3 to 9 times the height
  height: 64,
  padding: 22, // room around the note for the cast shadow
  adhesiveBand: { width: 26, color: "#6b5000", opacity: 0.05 },
  // the same colours, texture, outline and contact shadow as the arrow note; a gentler lift
  lift: { drop: 4, spread: 2, blur: 4, tailOpacity: 0.03, middleOpacity: 0.08, tipOpacity: 0.3 },
  liftShading: { start: 0.7, opacity: 0.06 },
  firstSeed: 470,
};

// ---------------------------------------------------------------- banners (hybrid: printed paper, pen outline)
// Paper strips laid flat across the page for headings. Long enough to run off a page edge.
export const BANNER = {
  // The kit colours reuse the sticky-note gradients; red and black are for the school banners.
  // Red is exactly Northeastern red (#c8102e); black is a warm near-black, never pure black.
  colors: {
    red: { top: "#c8102e", bottom: "#c8102e" }, // Northeastern red, flat: the paper grain gives it its variation
    black: { top: "#25211e", bottom: "#34302b" },
    yellow: { top: STICKY_NOTE.colors.yellow.top, bottom: STICKY_NOTE.colors.yellow.bottom },
    pink: { top: STICKY_NOTE.colors.pink.top, bottom: STICKY_NOTE.colors.pink.bottom },
    blue: { top: STICKY_NOTE.colors.blue.top, bottom: STICKY_NOTE.colors.blue.bottom },
    mint: { top: STICKY_NOTE.colors.mint.top, bottom: STICKY_NOTE.colors.mint.bottom },
    citron: { top: "#d9d74a", bottom: "#d0ce41" }, // a yellow-green, a touch darker toward the bottom like the others
  },
  padding: 16, // room for the shadow
  texture: { grain: 0.3, blotch: 0.1, relief: 0.1 },
  scissorCut: { wander: 0.25, step: 14 }, // edges are cut by hand: nearly straight, barely uneven
  outline: { color: "#24211f", opacity: 0.55, strokeWidth: 1.2, wobbleScale: 1.2, wobbleFrequency: 0.02 }, // the arrow pen, thinner, lighter and steadier
  sheen: { opacity: 0.22, width: 1.4 }, // a light line along the top edge, so dark banners don't read flat
  shadow: { near: 0.3, nearBlur: 0.8, nearDy: 0.8, far: 0.14, blur: 3, dx: 1.2, dy: 2 }, // glued flat: no lift
  shapes: {
    // A long straight strip with both ends cut at an angle.
    strip: { length: 520, height: 64, endSlant: 16 },
    // A gently waving ribbon with notched (swallowtail) ends, shaded where it bends away from the light.
    ribbon: { length: 360, height: 56, waveAmplitude: 6, waves: 1, notchDepth: 16, bendShadeOpacity: 0.14 },
    // A heading ribbon: a front band with a tail folded behind each end, hanging lower, cut with a notch.
    // tailInset: how far each tail runs back under the band; foldShadeOpacity darkens the turned-under paper.
    folded: { length: 300, height: 56, tailLength: 62, tailDrop: 16, tailInset: 20, notchDepth: 16, tailShadeOpacity: 0.16, foldShadeOpacity: 0.42 },
    // A vertical flag that hangs from an arrow (arrows/*-fletched.svg), with a V cut out of its bottom.
    // Its top is folded over into a sleeve the arrow's shaft runs through; the sleeve is a little darker.
    pennant: { width: 100, height: 96, notchDepth: 18, sleeveHeight: 10, sleeveShadeOpacity: 0.14 },
    // A band hanging in a U between the two page edges. Its ends are cut straight up and down, so
    // they sit flush with the page sides; length matches the page width (PAGE_WIDTH_UNITS in the site).
    // sag: how far the middle hangs below the ends; steepness > 2 flattens the bottom and steepens the sides.
    drape: { length: 400, height: 56, sag: 28, steepness: 2 },
    // A tall, narrow flag hanging down a drawn pole (DRAWN_FLAG_POLE), with a V cut out of its bottom.
    // Its left side is folded round the pole into a sleeve, sleeveWidth wide and a little darker.
    "pole-flag": { width: 70, height: 280, notchDepth: 30, sleeveWidth: 10, sleeveShadeOpacity: 0.14 },
    // A wide flag flying to the right from a drawn pole (DRAWN_FLAG_POLE) on its left, with a V cut
    // out of its right end. Its left side is folded round the pole into a sleeve, sleeveWidth wide.
    // Keep new shapes last: each shape's seeds come from its place in this list.
    "side-flag": { width: 140, height: 72, notchDepth: 26, sleeveWidth: 10, sleeveShadeOpacity: 0.14 },
    // A tall flag hung over the top edge of a page, with a V cut out of its bottom. Its top
    // sleeveHeight is the paper folded over the page's edge, a little darker. Built like the pennant.
    "hanging-flag": { width: 70, height: 280, notchDepth: 30, sleeveHeight: 7, sleeveShadeOpacity: 0.2 },
  },
  firstSeed: 400,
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

// A long, nearly straight shaft for a pennant to hang from, running most of a page's width.
const FLETCHED_SHAFT = { start: [10, 22], segments: [["C", 130, 24, 260, 19, 385, 22]] };

// kind: "line" (shaft + drawn head), "dashed" (dashed shaft + drawn head), "block" (outline, optionally hatched),
// "fletched" (shaft + drawn head + groups of chevrons along the shaft, each drawn like a small head).
export const ARROW_SHAPES = {
  curved: { viewBox: [-5, -5, 205, 80], kind: "line", shaft: CURVED_SHAFT },
  "curved-dashed": { viewBox: [-5, -5, 205, 80], kind: "dashed", shaft: CURVED_SHAFT },
  loop: { viewBox: [-5, -5, 210, 85], kind: "line", shaft: LOOP_SHAFT },
  "loop-dashed": { viewBox: [-5, -5, 210, 85], kind: "dashed", shaft: LOOP_SHAFT },
  "block-up-empty": { viewBox: [-2, -3, 84, 140], kind: "block", shaft: BLOCK_UP_SHAFT },
  "block-up-full": { viewBox: [-2, -3, 84, 140], kind: "block", shaft: BLOCK_UP_SHAFT, hatched: true },
  "block-curved-empty": { viewBox: [0, 0, 150, 140], kind: "block", shaft: BLOCK_CURVED_SHAFT },
  "block-curved-full": { viewBox: [0, 0, 150, 140], kind: "block", shaft: BLOCK_CURVED_SHAFT, hatched: true },
  fletched: { viewBox: [0, 0, 400, 44], kind: "fletched", shaft: FLETCHED_SHAFT },
};
// Chevrons on a fletched arrow: groups centred at these shares of the shaft's length, each
// chevronCount chevrons chevronGap apart, with barbs a little shorter and wider than the head's.
export const ARROW_FLETCHING = { groupCentres: [0.06, 0.72], chevronCount: 2, chevronGap: 9, lengthScale: 0.6, spreadDegrees: 42 };
export const ARROW_FIRST_SEED = 87;

// ---------------------------------------------------------------- drawn banners (hand-drawn pen and pencil, same tools as arrows)
// The folded ribbon (BANNER.shapes.folded) drawn straight onto the page as an outline, with no paper:
// only the lines you'd see, so the tails disappear behind the band. Drawn with ARROW_TOOLS.
export const DRAWN_BANNER = {
  margin: 8, // around the drawing, for the stroke and its wobble
  cornerJitter: 1.2, // each corner lands up to this far from where it should, like a freehand drawing
  firstSeed: 470,
};

// The Education page's heading: one ribbon folded into a Z, drawn in pen as an outline with no
// paper, like DRAWN_BANNER. The top band holds "Northeastern"; at its right end it turns down
// through a slanted fold into the bottom band, which holds "University". Only the lines you'd see
// are drawn: both bands, the fold's two edges between them, and a small flap of the ribbon's end
// above the top band's left corner and below the bottom band's right corner.
// The top band's top-left corner is (0, 0). The bottom band starts topLength − foldWidth − foldShift
// in from the top band's left. foldWidth and foldShift are picked so the fold is about 90% as thick
// as the bands, measured square to its slant: foldWidth × gap ÷ hypot(gap, foldShift) ≈ 0.9 × height.
// flapApexShare: how far along a flap's base its point sits. The site places it
// (EDUCATION_DOUBLE_BANNER in src/notebook/constants/pageArt.js), so change both together.
export const DRAWN_DOUBLE_BANNER = {
  name: "education-double-drawn",
  tool: "pen",
  // Drawn in the pen's stroke but a warm muted gray instead of its near-black ink, so the heading
  // sits softly on the cream paper. Close to captionGray (#8a8278), a touch darker to stay readable.
  inkColor: "#857e75",
  topLength: 210, bottomLength: 200, height: 48, gap: 20, foldWidth: 73, foldShift: 27,
  flapWidth: 24, flapHeight: 16, flapApexShare: 0.8,
  margin: 8, // around the drawing, for the stroke and its wobble
  seed: 480,
};

// A scroll banner drawn in one pen or pencil line: the top edge runs between two ends that roll
// down and inward into spirals, rising in the middle to a small pointed peak, with a separate
// curved swoosh under the name. The top edge sits at y = 0 and the outer spirals span x = 0…length;
// the peak rises above it to -peakHeight. Every size below is varied by up to shapeJitter of itself.
export const DRAWN_SCROLL = {
  length: 320,
  curlRadius: 21, // each end's outer spiral radius; its centre is curlRadius below the top edge
  curlTurns: 1.4, // how far each end rolls in, in full turns
  curlInnerRadiusShare: 0.3, // the spiral's inner end, as a share of curlRadius
  edgeDip: 3, // the top edge sags this far between each curl and the peak
  peakHeight: 22,
  peakHalfWidth: 44, // from the peak's foot to its tip, along the edge
  peakSharpness: 2.2, // the rise follows share^peakSharpness: higher is a thinner, sharper point
  underline: {
    y: 52, // the swoosh's lowest point, below the top edge
    startShare: 0.27, endShare: 0.74, // where it starts and ends, as shares of length
    startLift: 4, endLift: 7, // how far each end rises above the lowest point
  },
  edgeTaper: { startWidth: 0.45, startLength: 0.05, endWidth: 0.45, endLength: 0.05 }, // light inside each spiral
  underlineTaper: { startWidth: 0.35, startLength: 0.2, endWidth: 0.25, endLength: 0.35 },
  shapeJitter: 0.08,
  sampleSpacing: 1, // points this far apart along each line
  margin: 8,
  firstSeed: 500,
};

// The waving ribbon (BANNER.shapes.ribbon) drawn in pen, its inside washed with a translucent
// highlighter colour (HIGHLIGHTER.colors) so the page shows through.
export const DRAWN_RIBBON = { tool: "pen", fillOpacity: 0.45, edgeSamples: 60, margin: 8, firstSeed: 475 };

// The pole a pole flag (BANNER.shapes["pole-flag"]) hangs from: one long, slightly swaying vertical
// stroke down x = 0 to y = length, capped with a small inked knob centred on (0, 0). Drawn with
// ARROW_TOOLS, widthScale times the tool's usual width. sway: how far the line drifts sideways.
export const DRAWN_FLAG_POLE = { length: 320, sway: 2.5, widthScale: 1.25, knobRadius: 4.5, knobFillOpacity: 0.85, margin: 8, firstSeed: 510 };

// A box drawn around a name in pen or pencil: each side its own quick stroke, so the strokes run
// a little past each other at the corners. width × height is the box between its corners. Every
// stroke end lands up to cornerJitter from its corner, runs on past it by overshoot (± overshootJitter),
// and bows outward or inward by up to sideBow at its middle, smoothly, never bumpy.
export const DRAWN_BOX = { width: 150, height: 80, cornerJitter: 3, overshoot: 5, overshootJitter: 3.5, sideBow: 1.8, margin: 12, firstSeed: 520 };

// A cloud drawn around a name in one closed pen or pencil line: an oval of scallops meeting in
// small inward points. width × height is the whole cloud, bumps included. Each bump's height
// and length vary by up to bumpJitter of their size; the line runs closingOverlap of the way
// round again past its start, the way a hand-drawn loop closes.
export const DRAWN_CLOUD = { width: 160, height: 90, bumpCount: 11, bumpHeight: 10, bumpJitter: 0.25, closingOverlap: 0.03, margin: 8, firstSeed: 480 };

// Playing cards (diamonds), drawn in pen or pencil on a white card: width × height is the card from
// (0, 0), its corners rounded by cornerRadius, each corner nudged by up to cornerJitter so the
// outline looks hand-drawn. The corner index (the rank over a small diamond) sits at indexCenterX from
// the left, the letter's baseline at indexLetterBaseline, the small diamond centred at
// indexDiamondCenterY; the bottom-right index is the same turned half round. Each face lists its
// own diamonds below. Diamonds are half-width × half-height; their sides
// curve in by sideCurve of that.
export const DRAWN_PLAYING_CARD = {
  width: 100, height: 140, cornerRadius: 9, cornerJitter: 1.2,
  cardColor: "#fcfaf3", suitColor: "#c0392b", suitFillOpacity: 0.85,
  indexCenterX: 13, indexLetterBaseline: 24, indexFontSize: 18, indexDiamondCenterY: 33, indexDiamond: { halfWidth: 5, halfHeight: 7 },
  sideCurve: 0.18,
  margin: 8,
  // One file per face and tool, named playing-card-{face}-{tool}: the corner index text, the
  // diamonds in the middle (centre and size each), and its first seed (one more per tool).
  faces: {
    "ace-of-diamonds": { indexText: "A", pips: [{ centerX: 50, centerY: 58, size: { halfWidth: 17, halfHeight: 24 } }], firstSeed: 540 },
    // four diamonds near the corners and one in the middle, clear of the corner indices
    "five-of-diamonds": {
      indexText: "5",
      pips: [[34, 42], [66, 42], [50, 70], [34, 98], [66, 98]].map(([centerX, centerY]) => ({ centerX, centerY, size: { halfWidth: 9, halfHeight: 13 } })),
      firstSeed: 542,
    },
  },
};

// A quarter note drawn in pen or pencil: a filled oval head (headRadiusX × headRadiusY, tilted by
// headTilt degrees) centred at (headRadiusX, height - headRadiusY), with a stem rising from the
// head's right side to the top (y = 0).
export const DRAWN_QUARTER_NOTE = { headRadiusX: 8, headRadiusY: 5.5, headTilt: -22, height: 48, stemInset: 0.8, margin: 6, firstSeed: 560 };
// Small circles drawn round single letters, joined by short pen lines: (N)—(A)—(M)—(E).
export const DRAWN_LETTER_CIRCLE = {
  diameter: 44, // the circle's size in the file; the page scales it (bigger here = a finer line on the page)
  margin: 7, // around the drawing, for the stroke and its wobble
  variantCount: 4, // circles per tool, so neighbouring letters don't get identical circles
  roundness: 0.12, // up to this much squashed into an oval, at a random tilt
  radiusWobble: 0.035, // slow bulges in the radius as the hand goes round
  closingOverlap: 0.14, // the line runs this share of a turn past its start, like a quick freehand circle
  closingDrift: 0.14, // over the last stretch the radius drifts this share, so the end passes beside the start
  closingDriftStart: 0.8, // where (in turns) that drift begins
  taper: { startWidth: 0.45, startLength: 0.06, endWidth: 0.2, endLength: 0.1 }, // light where the pen lands and lifts
  samples: 80,
  // The joining lines, one per length (in the circle file's units): the page picks the closest, so the
  // stroke stays about as thick as the circles' whatever the gap. Each about a quarter longer than the last.
  linkLengths: [12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320],
  linkSag: 1.5, // the line bows up or down by up to this much at its middle
  linkMargin: 5, // above and below the line (room for the stroke, its bow and wobble) and past each end
  linkSamples: 40,
  firstSeed: 490, // circles take one seed each (490–497), then one per tool for the lines (498, 499)
};
// A page title on bunting: one sagging pen line across the page with a triangle flag hanging from
// it per letter, washed in a kit colour (one flag file per colour, each its own shape, so neighbours
// differ). The line and the flags are separate files so the page can hang any word.
export const DRAWN_LETTER_BUNTING = {
  // The line runs from (0, startY) to (stringLength, endY), dipping sag at its middle on top of
  // that slope, with stringMargin all round in the file.
  stringLength: 700, // drawn long so the page scales it down to about the flags' line weight
  startY: 24,
  endY: 7, // a touch higher at the right, as if pinned a little unevenly
  sag: 38,
  stringMargin: 8,
  stringSamples: 300,
  // One flag: its open top runs from (0, 0) to (flagWidth, 0) and its two sides meet at a tip
  // flagDepth below, leaning sideways by up to tipLeanJitter; flagMargin all round in the file.
  flagWidth: 44,
  flagDepth: 88,
  flagMargin: 6,
  tipLeanJitter: 2.6,
  depthJitter: 0.06, // share of flagDepth each flag's tip may land higher or lower
  flagFillOpacity: 0.55, // the HIGHLIGHTER colour inside the flag, under the pen lines
  firstSeed: 600, // the line takes one seed per tool (600, 601), the flags one each from 610
};
// An L drawn at the corner of a block of text: the corner at (0, 0), one arm running armLength
// right along y = 0 and the other armLength down along x = 0. Each arm bows a little and the line
// overshoots the corner a touch, the way a quick hand stroke does.
export const DRAWN_CORNER_BRACKET = {
  armLength: 44,
  armJitter: 0.12, // share of armLength each arm may run shorter or longer
  bow: 1.2, // each arm bows in or out by up to this much at its middle
  overshoot: 2.5, // the stroke runs this far past the corner before turning
  margin: 7,
  samplesPerArm: 30,
  variantCount: 2, // one for the top-left corner, one (turned round) for the bottom-right
  firstSeed: 640,
};
// Small bubbles drawn in rows above and below a title, empty and filled in turn: ○●○●○.
// Each is one quick freehand circle like DRAWN_LETTER_CIRCLE's; a filled one is also inked in.
export const DRAWN_BUBBLE = {
  diameter: 16, // small in the file, so the page scales it up little and the line stays bold
  margin: 4,
  variantCount: 4, // per tool and fill, so neighbouring bubbles differ
  roundness: 0.1,
  radiusWobble: 0.04,
  closingOverlap: 0.12,
  closingDrift: 0.1,
  closingDriftStart: 0.85,
  taper: { startWidth: 0.5, startLength: 0.08, endWidth: 0.3, endLength: 0.1 },
  samples: 40,
  fillInset: 0.85, // a filled bubble's ink reaches this share of the way to its line
  firstSeed: 660, // one seed per bubble: pen empty, pen filled, pencil empty, pencil filled (660–675)
};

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
  // A row of small inked dots, each a little lumpy and a little off from where a ruler would put it.
  dots: { viewBox: [0, 0, 320, 40], kind: "dots", baseline: 20, dotCount: 21, radius: 2.4, radiusJitter: 0.15, spacingJitter: 0.12, heightJitter: 0.8 },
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
