// Page geometry: the page-unit coordinate system every page is laid out in,
// the fonts and font sizes, tape sizes and the paper texture.

// ---------------------------------------------------------------- page coordinates
// Every page is PAGE_WIDTH_UNITS × PAGE_HEIGHT_UNITS page units, scaled to
// whatever size it's shown at (one unit = var(--page-unit) in CSS).
export const PAGE_WIDTH_UNITS = 400;
// The front cover is page 0: counted, but no number is printed on it.
export const FRONT_COVER_PAGE_NUMBER = 0;
export const PAGE_HEIGHT_UNITS = 520;
// Hard covers are this much bigger than the paper on the top, bottom and outer
// edge (the spine edge is flush), so a closed book shows only its cover and an
// open one shows a thin board border around its pages.
export const COVER_OVERHANG_UNITS = 8;

// The notebook's font stacks: Rustyne for titles,
// Fishes Friends (400 regular; 700 and 800 both use its bold) for all other text, and Inter
// (sans) for the section tabs. Loaded by
// fonts.css and index.css; reach CSS as --font-title etc.
export const FONT_FAMILIES = {
  title: "'Rustyne', cursive",
  text: "'Fishes Friends', system-ui, sans-serif",
  sans: "'Inter', system-ui, sans-serif",
  school: "'School Serif', Georgia, serif", // traced from the school's wordmark: only the letters of "Northeastern University"
};
export const FONT_WEIGHTS = {
  regular: 400,
  bold: 700,
  extraBold: 800,
};

export const PAGE_FONTS = {
  title: `{size}px ${FONT_FAMILIES.title}`,
  text: `${FONT_WEIGHTS.regular} {size}px ${FONT_FAMILIES.text}`,
  textExtraBold: `${FONT_WEIGHTS.extraBold} {size}px ${FONT_FAMILIES.text}`, // easier to read than regular
};
export const DEFAULT_FONT_SIZE_UNITS = 28;
export const DEFAULT_BOX_FONT_SIZE_UNITS = 15;
export const DEFAULT_PATH_STROKE_WIDTH_UNITS = 1.5;
export const TEXT_LINE_HEIGHT = 1.15;
export const TAPE_HEIGHT_UNITS = 22;
export const TAPE_WIDTH_UNITS = 70;
// A wider strip of tape with a word written on it (Magic's heading): its height and lettering.
export const TAPE_LABEL = { height: 36, font: "title", fontSize: 26 };

// Warm paper grain drawn once into a canvas tile (see paperNoise.js).
export const PAPER_NOISE = {
  tileSizePx: 256,
  seed: 7,
  minimumBrightness: 90,
  brightnessRange: 80,
  greenTint: 0.92, // green and blue scaled down so the grain reads warm
  blueTint: 0.8,
  maximumAlpha: 22,
  // Drawn this many page units wide (the page is PAGE_WIDTH_UNITS wide), so the
  // grain scales with the page instead of staying a fixed size in CSS pixels.
  tileSizePageUnits: 256,
};
