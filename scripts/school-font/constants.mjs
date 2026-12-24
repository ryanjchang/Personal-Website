// Settings for build.mjs, which traces the letters of the school's wordmark
// (northeastern-wordmark.png) into a small font for the Education banners.
// Paths are relative to the repository root.

export const SOURCE_IMAGE = "scripts/school-font/northeastern-wordmark.png";
export const OUTPUT_FONT = "scripts/scrapbook-assets/fonts/school/SchoolSerif.otf";
export const FONT_FAMILY_NAME = "School Serif"; // must match FONT_FAMILIES.school in src/notebook/constants/pageGeometry.js

// Where the wordmark is in the image. Ink left of wordmarkLeft (the red seal) is ignored,
// and each line of the wordmark is the band of rows between its top and bottom.
export const WORDMARK_LEFT = 280;
export const WORDMARK_LINES = [
  { text: "Northeastern", top: 100, bottom: 185 },
  { text: "University", top: 185, bottom: 280 },
];
// A pixel is wordmark ink when its red, green and blue are all below this (the seal is red, so it's left out).
export const INK_MAX_CHANNEL = 128;

// Tracing: each letter is cut out with a margin, everything but that letter (and its soft edge,
// this many pixels around it) is painted white, then it's enlarged so potrace can fit smooth curves.
export const LETTER_MARGIN_PIXELS = 4;
export const SOFT_EDGE_PIXELS = 2;
export const UPSCALE = 8;
export const TRACE_OPTIONS = {
  threshold: 128, // grey level splitting ink from paper, after enlarging
  turdSize: 60, // ignore specks smaller than this many (enlarged) pixels
  alphaMax: 1, // how readily corners become curves (potrace's default)
  optTolerance: 0.3, // how freely neighbouring curves are merged
};
// Curves are flattened into this many straight steps when working out which outlines are holes.
export const FLATTEN_STEPS_PER_CURVE = 8;

// Font size: the reference capital's height becomes capHeightUnits on a unitsPerEm grid.
export const UNITS_PER_EM = 1000;
export const CAP_HEIGHT_UNITS = 700;
export const CAP_REFERENCE_CHARACTER = "N";
export const SPACE_ADVANCE_UNITS = 260;
export const MISSING_GLYPH_ADVANCE_UNITS = 500;
