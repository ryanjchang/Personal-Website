// Settings for build.mjs: which source fonts become which web fonts, and
// which characters each web font keeps.

// The source fonts live with the asset generator; paths are relative to the
// repository root.
export const SOURCE_FONT_DIRECTORY = "scripts/scrapbook-assets/fonts";
export const OUTPUT_FONT_DIRECTORY = "public/fonts";

// Each source font → the .woff2 file fonts.css loads.
export const WEB_FONTS = [
  { source: "rustyne/Rustyne.ttf", output: "rustyne.woff2" },
  { source: "corethan/Corethan.otf", output: "corethan-regular.woff2" },
  { source: "corethan/Corethan Bold.otf", output: "corethan-bold.woff2" },
  { source: "corethan/Corethan Extra Bold.otf", output: "corethan-extra-bold.woff2" },
  { source: "runethia/Runethia.otf", output: "runethia.woff2" },
  { source: "school/SchoolSerif.otf", output: "school-serif.woff2" }, // made by npm run fonts:school
];

// The characters kept in every web font: printable ASCII, Latin-1 letters
// and symbols (accents, ©, °, ·), and common typography (dashes, curly
// quotes, bullet, ellipsis, €). Anything else falls back to the next font in
// the stack, so add a range here if the site starts using more characters.
export const KEPT_CHARACTER_RANGES = [
  [0x0020, 0x007e], // printable ASCII
  [0x00a0, 0x00ff], // Latin-1 supplement
  [0x2010, 0x2027], // dashes, quotes, bullet, ellipsis
  [0x2030, 0x203a], // per mille, primes, single angle quotes
  [0x20ac, 0x20ac], // euro sign
  [0x2122, 0x2122], // trade mark
];
