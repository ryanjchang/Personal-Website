// Traces the letters of the school's wordmark image into a small font
// (OUTPUT_FONT), so the Education banners can write "Northeastern" and
// "University" in the same serif. Only the letters in those words exist in
// the font; anything else falls back to the next font in the stack.
// Run with `npm run fonts:school`, then `npm run fonts:web` for the .woff2.
//
// 1. Find the ink: black pixels right of the seal, grouped into connected shapes.
// 2. Per line, merge shapes that share columns (an i and its dot) and match them to its text.
// 3. Trace each letter's first appearance: cut out, enlarge, potrace → curves.
// 4. Turn the curves into font units on a common baseline, with spacing taken from the image.
// 5. Write the font with opentype.js.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import Jimp from "jimp";
import potrace from "potrace";
import opentype from "opentype.js";
import {
  SOURCE_IMAGE, OUTPUT_FONT, FONT_FAMILY_NAME, WORDMARK_LEFT, WORDMARK_LINES, INK_MAX_CHANNEL,
  LETTER_MARGIN_PIXELS, SOFT_EDGE_PIXELS, UPSCALE, TRACE_OPTIONS, FLATTEN_STEPS_PER_CURVE,
  UNITS_PER_EM, CAP_HEIGHT_UNITS, CAP_REFERENCE_CHARACTER, SPACE_ADVANCE_UNITS, MISSING_GLYPH_ADVANCE_UNITS,
} from "./constants.mjs";

const median = (values) => {
  const sorted = [...values].sort((first, second) => first - second);
  return sorted[Math.floor(sorted.length / 2)];
};
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

// ---------------------------------------------------------------- 1. find the ink
const image = await Jimp.read(SOURCE_IMAGE);
const { width: imageWidth, height: imageHeight, data: pixels } = image.bitmap;
const pixelOffset = (x, y) => (y * imageWidth + x) * 4;
const isInk = (x, y) => {
  if (x < WORDMARK_LEFT) return false;
  const offset = pixelOffset(x, y);
  return pixels[offset] < INK_MAX_CHANNEL && pixels[offset + 1] < INK_MAX_CHANNEL && pixels[offset + 2] < INK_MAX_CHANNEL;
};

// Connected shapes (touching sideways or diagonally), each as its pixels and bounding box.
const shapeIdAt = new Int32Array(imageWidth * imageHeight).fill(-1);
const shapes = [];
for (let startY = 0; startY < imageHeight; startY++) {
  for (let startX = 0; startX < imageWidth; startX++) {
    if (!isInk(startX, startY) || shapeIdAt[startY * imageWidth + startX] !== -1) continue;
    const shape = { id: shapes.length, pixels: [], left: startX, right: startX + 1, top: startY, bottom: startY + 1 };
    const queue = [[startX, startY]];
    shapeIdAt[startY * imageWidth + startX] = shape.id;
    while (queue.length) {
      const [x, y] = queue.pop();
      shape.pixels.push([x, y]);
      shape.left = Math.min(shape.left, x); shape.right = Math.max(shape.right, x + 1);
      shape.top = Math.min(shape.top, y); shape.bottom = Math.max(shape.bottom, y + 1);
      for (let offsetY = -1; offsetY <= 1; offsetY++) {
        for (let offsetX = -1; offsetX <= 1; offsetX++) {
          const neighbourX = x + offsetX, neighbourY = y + offsetY;
          if (neighbourX < 0 || neighbourY < 0 || neighbourX >= imageWidth || neighbourY >= imageHeight) continue;
          if (!isInk(neighbourX, neighbourY) || shapeIdAt[neighbourY * imageWidth + neighbourX] !== -1) continue;
          shapeIdAt[neighbourY * imageWidth + neighbourX] = shape.id;
          queue.push([neighbourX, neighbourY]);
        }
      }
    }
    shapes.push(shape);
  }
}

// ---------------------------------------------------------------- 2. letters per line
const letters = []; // { character, shapeIds, left, right, top, bottom, baseline, leftGap, rightGap }
for (const line of WORDMARK_LINES) {
  const lineShapes = shapes
    .filter((shape) => (shape.top + shape.bottom) / 2 >= line.top && (shape.top + shape.bottom) / 2 < line.bottom)
    .sort((first, second) => first.left - second.left);
  // shapes that share columns are one letter (an i's dot sits over its stem)
  const lineLetters = [];
  for (const shape of lineShapes) {
    const previous = lineLetters.at(-1);
    if (previous && shape.left < previous.right && shape.right > previous.left) {
      previous.shapeIds.push(shape.id);
      previous.left = Math.min(previous.left, shape.left); previous.right = Math.max(previous.right, shape.right);
      previous.top = Math.min(previous.top, shape.top); previous.bottom = Math.max(previous.bottom, shape.bottom);
    } else {
      lineLetters.push({ shapeIds: [shape.id], left: shape.left, right: shape.right, top: shape.top, bottom: shape.bottom });
    }
  }
  const characters = [...line.text.replace(/\s/g, "")];
  if (lineLetters.length !== characters.length) {
    throw new Error(`"${line.text}": found ${lineLetters.length} letters in the image, expected ${characters.length}. Check WORDMARK_LINES and INK_MAX_CHANNEL.`);
  }
  // the baseline is where most letters stop (descenders like y's tail go below it)
  const baseline = median(lineLetters.map((letter) => letter.bottom));
  const gaps = lineLetters.slice(1).map((letter, index) => letter.left - lineLetters[index].right);
  const typicalGap = median(gaps);
  lineLetters.forEach((letter, index) => {
    letters.push({
      ...letter,
      character: characters[index],
      baseline,
      leftGap: index > 0 ? gaps[index - 1] : typicalGap,
      rightGap: index < gaps.length ? gaps[index] : typicalGap,
    });
  });
}

const capReference = letters.find((letter) => letter.character === CAP_REFERENCE_CHARACTER);
const unitsPerPixel = CAP_HEIGHT_UNITS / (capReference.baseline - capReference.top);

// ---------------------------------------------------------------- 3. trace
/** The letter alone on white (other ink painted out, its own soft edge kept), enlarged, as a PNG. */
async function letterImage(letter) {
  const cropLeft = Math.max(0, letter.left - LETTER_MARGIN_PIXELS), cropTop = Math.max(0, letter.top - LETTER_MARGIN_PIXELS);
  const cropRight = Math.min(imageWidth, letter.right + LETTER_MARGIN_PIXELS), cropBottom = Math.min(imageHeight, letter.bottom + LETTER_MARGIN_PIXELS);
  const isOwnPixel = (x, y) => {
    for (let offsetY = -SOFT_EDGE_PIXELS; offsetY <= SOFT_EDGE_PIXELS; offsetY++) {
      for (let offsetX = -SOFT_EDGE_PIXELS; offsetX <= SOFT_EDGE_PIXELS; offsetX++) {
        const neighbourX = x + offsetX, neighbourY = y + offsetY;
        if (neighbourX < 0 || neighbourY < 0 || neighbourX >= imageWidth || neighbourY >= imageHeight) continue;
        if (letter.shapeIds.includes(shapeIdAt[neighbourY * imageWidth + neighbourX])) return true;
      }
    }
    return false;
  };
  const crop = new Jimp(cropRight - cropLeft, cropBottom - cropTop, 0xffffffff);
  for (let y = cropTop; y < cropBottom; y++) {
    for (let x = cropLeft; x < cropRight; x++) {
      if (!isOwnPixel(x, y)) continue;
      const offset = pixelOffset(x, y);
      const grey = Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]); // darkest channel: ink stays ink
      crop.setPixelColor(Jimp.rgbaToInt(grey, grey, grey, 255), x - cropLeft, y - cropTop);
    }
  }
  crop.resize(crop.bitmap.width * UPSCALE, crop.bitmap.height * UPSCALE, Jimp.RESIZE_BICUBIC);
  return { buffer: await crop.getBufferAsync(Jimp.MIME_PNG), cropLeft, cropTop };
}

/** potrace's path text → contours: [{ start, segments: [{ type: "L", end } | { type: "C", control1, control2, end }] }] */
function parseTrace(pathData) {
  const tokens = pathData.match(/[MLC]|-?\d+(?:\.\d+)?/g);
  const contours = [];
  let index = 0, command = null;
  const nextPoint = () => ({ x: Number(tokens[index++]), y: Number(tokens[index++]) });
  while (index < tokens.length) {
    if (/[MLC]/.test(tokens[index])) command = tokens[index++];
    if (command === "M") contours.push({ start: nextPoint(), segments: [] });
    else if (command === "L") contours.at(-1).segments.push({ type: "L", end: nextPoint() });
    else if (command === "C") contours.at(-1).segments.push({ type: "C", control1: nextPoint(), control2: nextPoint(), end: nextPoint() });
  }
  return contours;
}

const traceLetter = (buffer) => new Promise((resolve, reject) => {
  potrace.trace(buffer, TRACE_OPTIONS, (error, svg) => {
    if (error) return reject(error);
    resolve(svg.match(/ d="([^"]*)"/)[1]);
  });
});

// ---------------------------------------------------------------- 4. font units and hole direction
/** The contour as a closed polygon (curves cut into straight steps), for areas and inside tests. */
function flatten(contour) {
  const points = [contour.start];
  let current = contour.start;
  for (const segment of contour.segments) {
    if (segment.type === "L") points.push(segment.end);
    else {
      for (let step = 1; step <= FLATTEN_STEPS_PER_CURVE; step++) {
        const t = step / FLATTEN_STEPS_PER_CURVE, u = 1 - t;
        const along = (axis) => u * u * u * current[axis] + 3 * u * u * t * segment.control1[axis] + 3 * u * t * t * segment.control2[axis] + t * t * t * segment.end[axis];
        points.push({ x: along("x"), y: along("y") });
      }
    }
    current = segment.end;
  }
  return points;
}
const signedArea = (polygon) => polygon.reduce((sum, point, index) => {
  const next = polygon[(index + 1) % polygon.length];
  return sum + point.x * next.y - next.x * point.y;
}, 0) / 2;
const isInside = (point, polygon) => {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const a = polygon[index], b = polygon[previous];
    if ((a.y > point.y) !== (b.y > point.y) && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
};
/** The same contour drawn the other way round. */
function reverse(contour) {
  const ends = [contour.start, ...contour.segments.map((segment) => segment.end)];
  const segments = contour.segments.map((segment, index) => ({ segment, from: ends[index] })).reverse().map(({ segment, from }) =>
    segment.type === "L" ? { type: "L", end: from } : { type: "C", control1: segment.control2, control2: segment.control1, end: from });
  return { start: ends.at(-1), segments };
}

/** Contours (already in font units, y up) → an opentype path where outlines alternate direction with nesting depth. */
function toFontPath(contours) {
  const polygons = contours.map(flatten);
  const path = new opentype.Path();
  contours.forEach((contour, index) => {
    const depth = polygons.filter((polygon, other) => other !== index && isInside(polygons[index][0], polygon)).length;
    const isCounterClockwise = signedArea(polygons[index]) > 0;
    const shouldBeCounterClockwise = depth % 2 === 0; // outer outlines one way, holes the other
    const drawn = isCounterClockwise === shouldBeCounterClockwise ? contour : reverse(contour);
    path.moveTo(drawn.start.x, drawn.start.y);
    for (const segment of drawn.segments) {
      if (segment.type === "L") path.lineTo(segment.end.x, segment.end.y);
      else path.curveTo(segment.control1.x, segment.control1.y, segment.control2.x, segment.control2.y, segment.end.x, segment.end.y);
    }
    path.close();
  });
  return path;
}

// ---------------------------------------------------------------- 5. glyphs and font
const round = (value) => Math.round(value);
const glyphs = [
  new opentype.Glyph({ name: ".notdef", advanceWidth: MISSING_GLYPH_ADVANCE_UNITS, path: new opentype.Path() }),
  new opentype.Glyph({ name: "space", unicode: 32, advanceWidth: SPACE_ADVANCE_UNITS, path: new opentype.Path() }),
];
let ascender = 0, descender = 0;
for (const character of [...new Set(letters.map((letter) => letter.character))]) {
  const appearances = letters.filter((letter) => letter.character === character);
  const letter = appearances[0]; // its shape comes from the first appearance
  // spacing: half the gap to each neighbour, averaged over every appearance, so pairs keep the image's spacing
  const leftBearing = (average(appearances.map((appearance) => appearance.leftGap)) / 2) * unitsPerPixel;
  const rightBearing = (average(appearances.map((appearance) => appearance.rightGap)) / 2) * unitsPerPixel;

  const { buffer, cropLeft, cropTop } = await letterImage(letter);
  const toFontPoint = ({ x, y }) => ({
    x: round((cropLeft + x / UPSCALE - letter.left) * unitsPerPixel + leftBearing),
    y: round((letter.baseline - (cropTop + y / UPSCALE)) * unitsPerPixel),
  });
  const contours = parseTrace(await traceLetter(buffer)).map((contour) => ({
    start: toFontPoint(contour.start),
    segments: contour.segments.map((segment) => segment.type === "L"
      ? { type: "L", end: toFontPoint(segment.end) }
      : { type: "C", control1: toFontPoint(segment.control1), control2: toFontPoint(segment.control2), end: toFontPoint(segment.end) }),
  }));

  ascender = Math.max(ascender, round((letter.baseline - letter.top) * unitsPerPixel));
  descender = Math.min(descender, round((letter.baseline - letter.bottom) * unitsPerPixel));
  glyphs.push(new opentype.Glyph({
    name: character,
    unicode: character.codePointAt(0),
    advanceWidth: round((letter.right - letter.left) * unitsPerPixel + leftBearing + rightBearing),
    path: toFontPath(contours),
  }));
  console.log(`${character}: ${contours.length} outline(s), from ${appearances.length} appearance(s)`);
}

const font = new opentype.Font({ familyName: FONT_FAMILY_NAME, styleName: "Regular", unitsPerEm: UNITS_PER_EM, ascender, descender, glyphs });
mkdirSync(dirname(OUTPUT_FONT), { recursive: true });
writeFileSync(OUTPUT_FONT, Buffer.from(font.toArrayBuffer()));
console.log(`Wrote ${glyphs.length - 2} letters to ${OUTPUT_FONT} (ascender ${ascender}, descender ${descender})`);
