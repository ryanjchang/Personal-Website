// Turns the source fonts into small .woff2 web fonts for public/fonts: keeps
// only the characters in KEPT_CHARACTER_RANGES and compresses the result.
// Run with `npm run fonts:web` after adding or changing a font.

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";
import { SOURCE_FONT_DIRECTORY, OUTPUT_FONT_DIRECTORY, WEB_FONTS, KEPT_CHARACTER_RANGES } from "./constants.mjs";

const keptCharacters = KEPT_CHARACTER_RANGES
  .flatMap(([first, last]) => Array.from({ length: last - first + 1 }, (_, offset) => String.fromCodePoint(first + offset)))
  .join("");

const kilobytes = (byteCount) => `${(byteCount / 1024).toFixed(1)} KB`;

mkdirSync(OUTPUT_FONT_DIRECTORY, { recursive: true });

for (const { source, output } of WEB_FONTS) {
  const sourcePath = join(SOURCE_FONT_DIRECTORY, source);
  const outputPath = join(OUTPUT_FONT_DIRECTORY, output);
  const webFont = await subsetFont(readFileSync(sourcePath), keptCharacters, { targetFormat: "woff2" });
  writeFileSync(outputPath, webFont);
  console.log(`${source} (${kilobytes(statSync(sourcePath).size)}) → ${outputPath} (${kilobytes(webFont.length)})`);
}
