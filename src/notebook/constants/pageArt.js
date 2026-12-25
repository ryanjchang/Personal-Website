// Everything drawn on the pages: the contact letter, banners, flags, labels, tickets,
// connectors, sticky notes, photos, captions and the notebook's own page text.

import { OWNER_NAME, HOME_PICTURE_FOLDER, EDUCATION_PICTURE_FOLDER } from "../../content/siteContent";
import { COVER_OVERHANG_UNITS, FONT_WEIGHTS, PAGE_WIDTH_UNITS } from "./pageGeometry";

// ---------------------------------------------------------------- contact letter
// A sheet of ruled paper that opens over the facing page (over the page itself on
// a phone), written as a letter: greeting, message, then "From, (name) at (email)".
export const CONTACT_LETTER = {
  greeting: "Dear Ryan,",
  signOff: "From,",
  nameEmailJoinWord: "at",
  messagePlaceholder: "Your message...",
  namePlaceholder: "your name",
  emailPlaceholder: "your email",
  sendLabel: "Send",
  sendingLabel: "Sending...",
  sentNote: "Sent! Thanks for writing.",
  errorNote: "Couldn't send, please try again.",
  // Shown in red after Send is pressed with something missing; each clears once its field is filled in.
  messageMissingNote: "make sure you write a message", // on the "From," line, under the message
  nameMissingNote: "don't forget your name", // these on the line under "(name) at (email)"
  emailMissingNote: "don't forget your email",
  nameAndEmailMissingNote: "don't forget your name and email",
  emailInvalidNote: "that email doesn't look quite right",
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // something@something.something
  sendArrowSource: "/scrapbook/arrows/pen-block-up-full.svg", // drawn pointing up; turned to point right after "Send"
  sendArrowWidthToLength: 84 / 140, // the arrow file's viewBox: 84 wide, 140 tall
  closeLabel: "Close letter",
  messageRowCount: 12, // ruled lines the message box spans
};

// ---------------------------------------------------------------- heading banner
// A folded ribbon drawn straight onto the page in pen or pencil (public/scrapbook/banners/
// folded-drawn-*.svg) with a heading written on it in the title font. The word is page text, so one
// banner works for any heading. The numbers below come from the file (BANNER.shapes.folded and
// DRAWN_BANNER in scripts/scrapbook-assets/constants.mjs): its viewBox, and the front band
// inside it, which runs from (0, 0).
export const HEADING_BANNER = {
  source: (toolName) => `/scrapbook/banners/folded-drawn-${toolName}.svg`, // "pen" or "pencil"
  fileViewBox: { left: -70, top: -8, width: 440, height: 88 },
  fileBandLength: 300,
  fileBandHeight: 56,
  fontSizeToBandHeight: 0.7, // the heading's font size ÷ the band's height on the page
};

// ---------------------------------------------------------------- scroll banner
// A scroll drawn in pen or pencil (public/scrapbook/banners/scroll-drawn-*.svg): a top edge with
// a small peak in the middle, both ends rolled into spirals, and a swoosh underneath, with the
// name written between them in the title font. The numbers come from the file (DRAWN_SCROLL in
// scripts/scrapbook-assets/constants.mjs): its top edge runs along y = 0 and the swoosh sits
// about 50 below it; the name's box spans between the two spirals.
export const SCROLL_BANNER = {
  source: (toolName) => `/scrapbook/banners/scroll-drawn-${toolName}.svg`, // "pen" or "pencil"
  fileViewBox: { left: -8, top: -31.76, width: 336, height: 97.92 },
  fileLabel: { left: 42, width: 236, centerY: 27 }, // the name's box in file units, between the spirals
  fileFontSize: 28, // the name's font size in file units, scaled with the banner
};

// ---------------------------------------------------------------- flag arrow
// A hand-drawn arrow across the page (public/scrapbook/arrows/*-fletched.svg) with a paper
// pennant hanging from it (public/scrapbook/banners/pennant-*.svg) and a name written on the
// flag in the title font. The numbers below come from those files (ARROW_SHAPES.fletched and
// BANNER.shapes.pennant in scripts/scrapbook-assets/constants.mjs).
// ---------------------------------------------------------------- box label
// A box drawn around a name in pen or pencil (public/scrapbook/banners/box-drawn-*.svg), its four
// sides quick strokes that cross at the corners, the name handwritten inside. The file is
// DRAWN_BOX's width × height (in scripts/scrapbook-assets/constants.mjs) with a margin all round.
export const BOX_LABEL = {
  source: (toolName) => `/scrapbook/banners/box-drawn-${toolName}.svg`, // "pen" or "pencil"
  fileViewBox: { left: -12, top: -12, width: 174, height: 104 },
  fileBoxWidth: 150,
  fileBoxHeight: 80,
  font: "text",
  fontSizeToBoxHeight: 0.38, // the name's font size ÷ the box's height on the page
  textCharacterWidthEm: 0.5, // a letter's average width in the box's font, mixed case, for fitting long names
  nameSidePaddingShare: 0.08, // of the box's width, kept clear between the name and each side
};

// ---------------------------------------------------------------- cloud label
// A cloud drawn around a name in pen or pencil (public/scrapbook/banners/cloud-drawn-*.svg), the
// name written inside in the title font. The file is DRAWN_CLOUD's width × height (in
// scripts/scrapbook-assets/constants.mjs) with a margin all round.
export const CLOUD_LABEL = {
  source: (toolName) => `/scrapbook/banners/cloud-drawn-${toolName}.svg`, // "pen" or "pencil"
  fileViewBox: { left: -8, top: -8, width: 176, height: 106 },
  fileCloudWidth: 160,
  fileCloudHeight: 90,
  fontSizeToCloudHeight: 0.36, // the name's font size ÷ the cloud's height on the page
};

// Diamonds cards drawn on white cards (doodles/playing-card-{face}-*.svg), fanned out on Magic's
// page. The numbers come from the file (DRAWN_PLAYING_CARD in
// scripts/scrapbook-assets/constants.mjs): the card runs from (0, 0).
export const PLAYING_CARD = {
  faces: { aceOfDiamonds: "ace-of-diamonds", fiveOfDiamonds: "five-of-diamonds" },
  source: (faceName, toolName) =>
    `/scrapbook/doodles/playing-card-${faceName}-${toolName}.svg`, // toolName: "pen" or "pencil"
  fileViewBox: { left: -8, top: -8, width: 116, height: 156 },
  fileCardWidth: 100,
};

// A pen-drawn quarter note (doodles/quarter-note-*.svg), beside Violin's flag. From DRAWN_QUARTER_NOTE:
// the note is fileNoteHeight tall from (0, 0), the stem's top at y = 0.
export const QUARTER_NOTE = {
  source: (toolName) => `/scrapbook/doodles/quarter-note-${toolName}.svg`, // "pen" or "pencil"
  fileViewBox: { left: -6, top: -6, width: 30, height: 60 },
  fileNoteHeight: 48,
};

// ---------------------------------------------------------------- letter circles
// A word spelled out one letter per small pen-drawn circle, neighbours joined by short lines:
// (N)—(A)—(M)—(E). Circles: public/scrapbook/banners/letter-circle-{tool}-{variant}.svg, a circle
// DRAWN_LETTER_CIRCLE.diameter across with a margin all round. Lines:
// letter-link-{tool}-{length}.svg, drawn from (0, 0) to (length, 0) with linkMargin all round. The
// numbers below come from DRAWN_LETTER_CIRCLE in scripts/scrapbook-assets/constants.mjs.
export const LETTER_CIRCLES = {
  circleSource: (toolName, variant) =>
    `/scrapbook/banners/letter-circle-${toolName}-${variant}.svg`, // "pen" or "pencil"
  linkSource: (toolName, fileLength) =>
    `/scrapbook/banners/letter-link-${toolName}-${fileLength}.svg`,
  fileCircleDiameter: 44,
  fileCircleMargin: 7,
  circleVariantCount: 4,
  fileLinkLengths: [
    12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320,
  ], // the line picked is the one closest to the gap, so its stroke matches the circles'
  fileLinkMargin: 5,
  fontSizeToDiameter: 0.58, // the letter's font size ÷ the circle's diameter on the page
  linkGapUnits: 1.5, // kept clear between each end of a line and its circle
};

// ---------------------------------------------------------------- letter bunting
// A title spelled one capital per coloured triangle flag, hanging from a sagging drawn line across
// the page (a space leaves a gap with no flag). Line: public/scrapbook/banners/bunting-string-{tool}.svg,
// drawn from (0, startY) to (length, endY), dipping sag at its middle, with margin all round.
// Flags: bunting-flag-{tool}-{color}.svg, washed in that kit colour, the top from (0, 0) to (width, 0) and the tip
// about depth below, with margin all round. The numbers come from DRAWN_LETTER_BUNTING in
// scripts/scrapbook-assets/constants.mjs.
export const LETTER_BUNTING = {
  stringSource: (toolName) =>
    `/scrapbook/banners/bunting-string-${toolName}.svg`, // "pen" or "pencil"
  flagSource: (toolName, colorName) =>
    `/scrapbook/banners/bunting-flag-${toolName}-${colorName}.svg`,
  fileString: { length: 700, startY: 24, endY: 7, sag: 38, margin: 8 },
  fileFlag: { width: 44, depth: 88, margin: 6, depthJitter: 0.06 },
  flagColors: ["pink", "yellow", "blue", "mint"], // in turn along the line, carrying on past a space
  endInsetUnits: 5, // line left bare at each end before the first and after the last flag
  flagGapUnits: 1.5, // between neighbouring flags
  fontSizeToFlagWidth: 0.68, // the letter's font size ÷ the flag's width on the page
  letterDepthShare: 0.22, // the letter's centre sits this share of the way down the flag, where it's still wide
  letterFont: "textExtraBold", // a PAGE_FONTS key: plain print so the title reads easily
};

// ---------------------------------------------------------------- project tickets
// Each project on a cream ticket with its stub torn off: the stub (the project's name) sits a gap
// apart from the ticket (its screenshot), both with matching ragged edges where they tore, the stub
// tilted a little as if stuck down by hand. Both pieces have a dotted border in one kit colour.
// Drawn by TicketItem (PageDom.jsx) from ticketShape.js; laid out by TICKET_LAYOUT (notebookPages.js).
export const TICKET = {
  gapUnits: 6, // between the torn edges of the stub and the ticket
  tearDepthUnits: 3, // how far a torn edge wanders in from a straight line
  tearStepUnits: 0.9, // between the points along a torn edge
  tearRoughness: 0.9, // how much the tear may change direction at each point (share of tearDepthUnits)
  stubTiltDegrees: 4, // the stub's tilt, left and right in turn down the page
  stubNudgeUnits: 3, // the stub sits this much further from the ticket than the gap
  borderInsetUnits: 5, // the dotted border, in from each piece's edge
  borderStrokeUnits: 1.4,
  borderDash: "2 2",
  photoInsetUnits: 10, // the screenshot, in from the ticket's edges (inside the dotted border)
  grainOpacity: 0.45, // the paper's speckle
  shadow: { offsetXUnits: 1.2, offsetYUnits: 2, blurUnits: 1.6, opacity: 0.28 },
  stubPaddingUnits: 10, // around the stub's writing
  nameFontSizeUnits: 22, // the project's name on the stub, in the plain text font
  // COLORS keys per kit colour: the dotted border, and the darker small print
  colors: {
    pink: { border: "ticketBorderPink", print: "ticketPrintPink" },
    yellow: { border: "ticketBorderYellow", print: "ticketPrintYellow" },
    blue: { border: "ticketBorderBlue", print: "ticketPrintBlue" },
    mint: { border: "ticketBorderMint", print: "ticketPrintMint" },
  },
  colorOrder: ["pink", "yellow", "blue", "mint"], // the tickets take these in turn through the section
};

// ---------------------------------------------------------------- bubble title
// A title in bold print between two rows of small pen bubbles, empty and filled in turn:
//   ○●○●○●○
//   TITLE
//   ○●○●○●○
// Bubbles: public/scrapbook/banners/bubble-{tool}-{empty|filled}-{variant}.svg, a circle
// fileBubbleDiameter across with fileBubbleMargin all round (DRAWN_BUBBLE in
// scripts/scrapbook-assets/constants.mjs: change both together).
export const BUBBLE_TITLE = {
  bubbleSource: (toolName, fillName, variant) =>
    `/scrapbook/banners/bubble-${toolName}-${fillName}-${variant}.svg`, // "pen" or "pencil"; "empty" or "filled"
  fileBubbleDiameter: 16,
  fileBubbleMargin: 4,
  bubbleVariantCount: 4,
  bubbleDiameterUnits: 11, // each bubble's size on the page
  bubbleGapUnits: 5, // between neighbouring bubbles in a row
  rowGapUnits: 6, // between a row of bubbles and the title's letters
  emptyBelowCapitalsShare: 0.13, // of the font size: the line's space under the capitals, left out so both rows sit equally close
  font: "textExtraBold", // a PAGE_FONTS key: bold block capitals
};

// ---------------------------------------------------------------- line title
// A title in bold print between two hand-drawn lines, each as wide as the title:
//   ───────
//   TITLE
//   ───────
// The lines are LETTER_CIRCLES' drawn links (letter-link-{tool}-{length}.svg), so their ink matches.
export const LINE_TITLE = {
  fileLineLength: 320, // one of LETTER_CIRCLES.fileLinkLengths: the longest, scaled down to the title's width
  rowGapUnits: 8, // between each line and the title's letters
  emptyBelowCapitalsShare: 0.13, // of the font size: the line's space under the capitals, left out so both lines sit equally close
  font: "textExtraBold", // a PAGE_FONTS key: bold block capitals
};

// ---------------------------------------------------------------- corner brackets
// Two drawn strokes crossing at a corner, ┌ at a text block's top-left and the same drawing
// turned round ┘ at its bottom-right. public/scrapbook/borders/corner-bracket-{tool}-{variant}.svg:
// the corner at (0, 0), arms up to fileArmLength × (1 + fileArmJitter) long, from
// DRAWN_CORNER_BRACKET in scripts/scrapbook-assets/constants.mjs.
export const CORNER_BRACKET = {
  source: (toolName, variant) =>
    `/scrapbook/borders/corner-bracket-${toolName}-${variant}.svg`,
  fileArmLength: 44,
  fileArmJitter: 0.12,
  fileOvershoot: 2.5,
  fileMargin: 7,
  armUnits: 34, // an arm's length on the page
  insetUnits: 8, // between the brackets' corners and the text
};

export const FLAG_ARROW = {
  arrowSource: (toolName) => `/scrapbook/arrows/${toolName}-fletched.svg`, // drawn pointing right
  pennantSource: (color) => `/scrapbook/banners/pennant-${color}.svg`,
  arrowFile: { width: 400, height: 44, shaftY: 22 },
  // the flag's own box starts at (0, 0) inside the file's viewBox, which has room for its shadow
  pennantFile: {
    left: -16,
    top: -16,
    width: 132,
    flagWidth: 100,
    flagHeight: 96,
    sleeveHeight: 10,
    notchDepth: 18,
  },
  nameFontSize: 22, // shrunk to fit if the name is too long for the flag
  nameSidePaddingUnits: 4, // kept clear between the name and each side of the flag
  titleCharacterWidthEm: 0.34, // a letter's average width in the title font, measured from "Basketball" on its flag
};

// A capital's average width in Rustyne (the title font), used to fit names on the pole and hanging
// flags; FLAG_ARROW keeps its own, tighter value
export const TITLE_CHARACTER_WIDTH_EM = 0.46;

// ---------------------------------------------------------------- pole flag
// A tall paper flag (public/scrapbook/banners/pole-flag-*.svg) hanging down a pen or pencil pole
// (banners/flag-pole-*.svg), the name written down the flag in the title font, turned to read top to bottom.
// The numbers below come from those files (BANNER.shapes["pole-flag"] and DRAWN_FLAG_POLE in
// scripts/scrapbook-assets/constants.mjs), so change both together.
export const POLE_FLAG = {
  poleSource: (toolName) => `/scrapbook/banners/flag-pole-${toolName}.svg`, // "pen" or "pencil"
  flagSource: (color) => `/scrapbook/banners/pole-flag-${color}.svg`,
  // the pole runs down x = 0 from its knob, centred on (0, 0), to poleLength
  poleFile: {
    left: -10.5,
    top: -12.5,
    width: 21,
    height: 340.5,
    knobRadius: 4.5,
    poleLength: 320,
  },
  // the flag's own box starts at (0, 0) inside the file's viewBox, which has room for its shadow;
  // its sleeve (the left sleeveWidth) wraps the pole
  flagFile: {
    left: -16,
    top: -16,
    width: 102,
    flagWidth: 70,
    flagHeight: 280,
    sleeveWidth: 10,
    notchDepth: 30,
  },
  flagTopBelowKnob: 6, // in pole-file units: the gap between the knob's bottom and the flag's top
  nameFontSizeToFlagWidth: 0.42, // the name's font size ÷ the flag's width on the page, before shrinking to fit
  nameEndPaddingShare: 0.06, // of the flag's writing length, kept clear at each end of the name
  titleCharacterWidthEm: TITLE_CHARACTER_WIDTH_EM,
};

// ---------------------------------------------------------------- side flag
// A wide paper flag (public/scrapbook/banners/side-flag-*.svg) flying to the right from the top of
// the same drawn pole as POLE_FLAG, the name written across it in the title font. The flag numbers come
// from BANNER.shapes["side-flag"] in scripts/scrapbook-assets/constants.mjs, so change both together.
export const SIDE_FLAG = {
  flagSource: (color) => `/scrapbook/banners/side-flag-${color}.svg`,
  // the flag's own box starts at (0, 0) inside the file's viewBox, which has room for its shadow;
  // its sleeve (the left sleeveWidth) wraps the pole
  flagFile: {
    left: -16,
    top: -16,
    width: 172,
    flagWidth: 140,
    flagHeight: 72,
    sleeveWidth: 10,
    notchDepth: 26,
  },
  nameFontSizeToFlagHeight: 0.4, // the name's font size ÷ the flag's height on the page, before shrinking to fit
  nameSidePaddingShare: 0.06, // of the flag's writing width, kept clear at each side of the name
};

// ---------------------------------------------------------------- hanging flag
// A tall paper flag (public/scrapbook/banners/hanging-flag-*.svg) hung over a page's top edge: its
// darker top strip is the paper folded over the edge, so it shows above the page. The name runs
// down the flag in the title font, turned to read top to bottom. The flag numbers come from
// BANNER.shapes["hanging-flag"] in scripts/scrapbook-assets/constants.mjs, so change both together.
export const HANGING_FLAG = {
  flagSource: (color) => `/scrapbook/banners/hanging-flag-${color}.svg`,
  // the flag's own box starts at (0, 0) inside the file's viewBox, which has room for its shadow
  flagFile: {
    left: -16,
    top: -16,
    width: 102,
    height: 312,
    flagWidth: 70,
    flagHeight: 280,
    foldHeight: 7,
    notchDepth: 30,
  },
  // the fold rises no further above the page than this, so it stays inside the cover's border
  maxFoldAbovePageUnits: COVER_OVERHANG_UNITS - 2,
  nameFontSizeToFlagWidth: 0.42, // the name's font size ÷ the flag's width on the page, before shrinking to fit
  nameEndPaddingShare: 0.06, // of the flag's writing length, kept clear at each end of the name
};

// A heading on the waving ribbon drawn in pen with a see-through colour wash
// (banners/ribbon-drawn-pen-*.svg; BANNER.shapes.ribbon and DRAWN_RIBBON in
// scripts/scrapbook-assets/constants.mjs). The band runs from (0, 0) between its notched ends,
// and its centreline waves: y = fileBandHeight / 2 + fileWaveAmplitude × sin(2π × fileWaves × x / fileBandLength).
// The heading is written along that centreline, so it bends with the ribbon.
export const RIBBON_BANNER = {
  source: (color) => `/scrapbook/banners/ribbon-drawn-pen-${color}.svg`,
  fileViewBox: { left: -8, top: -14, width: 376, height: 84 },
  fileBandLength: 360,
  fileBandHeight: 56,
  fileWaveAmplitude: 6,
  fileWaves: 1,
  centrelineSamples: 36, // points along the curve the heading follows
  fontSizeToBandHeight: 0.6,
};

// ---------------------------------------------------------------- draping banner
// A paper band hanging in a U across the whole page (public/scrapbook/banners/drape-*.svg),
// with its text written along the curve. The file is exactly the page width (fileLength =
// PAGE_WIDTH_UNITS), so one file unit is one page unit and its flat ends meet the page sides.
// Numbers from the file (BANNER.shapes.drape in scripts/scrapbook-assets/constants.mjs): its
// viewBox, which has room for the shadow on every side, and the band's centreline, which runs
// from (0, 0) at the left end, down to (fileLength / 2, fileSag), and back up to (fileLength, 0).
export const DRAPE_BANNER = {
  source: (color) => `/scrapbook/banners/drape-${color}.svg`,
  fileViewBox: { left: -16, top: -46, width: 432, height: 119 },
  fileLength: PAGE_WIDTH_UNITS,
  fileSag: 28,
  fileBandHeight: 56,
  fontSizeToBandHeight: 0.6, // the text's font size ÷ the band's height
  letterSpacingUnits: 2,
  baselineShiftEm: 0.36, // moves the text down off the centreline so its letters sit centred on it
};

// ---------------------------------------------------------------- Education page banner
// One ribbon folded into a Z, drawn in pen with no paper, made only for the Education page
// (DRAWN_DOUBLE_BANNER in scripts/scrapbook-assets/constants.mjs: change both together). The top band
// holds "Northeastern" and turns down through a fold at its right end into the bottom band holding
// "University". File units are page units. Each band's left and top are measured from the top
// band's top-left corner, the file's (0, 0), as is fileViewBox.
// (x, y): where that corner sits on the page; the ribbon is 310 wide, so x 45 centres it.
// Added to the file address: bump it after rebuilding the banner, so pages already open
// (and the browser's image cache) fetch the new art instead of showing the old one.
const EDUCATION_BANNER_ART_VERSION = 2;
export const EDUCATION_DOUBLE_BANNER = {
  source: `/scrapbook/banners/education-double-drawn.svg?v=${EDUCATION_BANNER_ART_VERSION}`,
  fileViewBox: { left: -8, top: -24, width: 326, height: 164 }, // the drawing's bounds plus its 8 margin
  fileBandHeight: 48,
  bands: [
    { text: "Northeastern", left: 0, top: 0, length: 210 },
    { text: "University", left: 110, top: 68, length: 200 }, // top: the band height plus the 20 gap the fold crosses
  ],
  x: 45,
  y: 30, // the top flap reaches 16 above y and the bottom one 16 below the bottom band, to y 162
  fontSize: 26,
  font: "text",
  fontWeight: FONT_WEIGHTS.extraBold, // the text font's bold, like the other easy-read headings
};

// ---------------------------------------------------------------- arrow note
// Sticky-note paper cut into an arrow (public/scrapbook/notes/arrow-note/*.svg) with one short
// line written on it. Drawn pointing right; pointsLeft mirrors the paper but not the text.
// Numbers from the file (ARROW_NOTE in scripts/scrapbook-assets/constants.mjs): the note runs from
// (0, 0) to (fileNoteWidth, fileNoteHeight) inside a viewBox with room for the lifted shadow.
export const ARROW_NOTE = {
  source: (color) => `/scrapbook/notes/arrow-note/${color}.svg`,
  fileViewBox: { left: -22, top: -22, width: 344, height: 108 },
  fileNoteWidth: 300,
  fileNoteHeight: 64,
  fileAdhesiveWidth: 26, // the sticky strip at the tail: no text over it
  filePointLength: 30, // the point: no text over it either
  fontSizeToNoteHeight: 0.55,
};

// ---------------------------------------------------------------- strip note
// A plain rectangle of sticky-note paper (public/scrapbook/notes/strip-note/{color}-{length}.svg)
// with one short line written on it. The art is made at several lengths at one height (STRIP_NOTE
// in scripts/scrapbook-assets/constants.mjs: change both together); a strip uses the file whose
// proportions are closest to its own and stretches it only by the small remainder, so the outline
// never looks squashed. Each note runs from (0, 0) to (length, fileNoteHeight) inside a viewBox
// with filePadding on every side for the shadow.
export const STRIP_NOTE = {
  source: (color, length) =>
    `/scrapbook/notes/strip-note/${color}-${length}.svg`,
  fileLengths: [192, 256, 320, 384, 448, 512, 576],
  fileNoteHeight: 64,
  filePadding: 22,
  fileAdhesiveWidth: 26, // the sticky strip at the left end: no text over it
  fontSizeToNoteHeight: 0.55, // like the arrow notes
};

// ---------------------------------------------------------------- inside cover nameplate
// "This journal belongs to" printed in an arc, the owner's name written in
// black marker, then ruled lines with the social links written on them.
export const NAMEPLATE = {
  heading: "This journal belongs to",
  ownerName: OWNER_NAME,
  blankRuleCount: 1, // empty lines left under the links, as if for more
  headingArcSagUnits: 16, // how far the middle of the heading's arc rises above its ends
  nameBoxHeightRatio: 1.4, // name box height ÷ name font size: room for ascenders, descenders and the tilt
};
// A handwritten note under the nameplate, with an arrow pointing up at the email line.
export const SEND_LETTER_NOTE_TEXT = "send me a letter!";
// A handwritten caption under the About me photo, with one arrow up at the photo and one right at the (unheaded) Skills box.
export const EXPAND_CAPTION_TEXT = "Click to\nexpand";
// A handwritten note above the first photo on the Education and Work timelines, with an arrow down at it.
export const DETAILS_CAPTION_TEXT = "Click for details";
// A handwritten hint on the front cover only: under the book in place of the page numbers
// (wide screens), or between the turn buttons (narrow screens).
export const PAGE_TURN_HINT_TEXT = "Click arrows or swipe to turn";
// An underlined link above the front cover only to the simple page (/simple); styled in notebook.css.
export const SIMPLE_MODE_LINK_TEXT = "Simple mode";

export const PROFILE_PHOTO_SOURCE =`${HOME_PICTURE_FOLDER}/Ryan%20Chang%20photo.png`;
export const PROFILE_PHOTO_HOVER_CAPTION = ""; // shown when the photo is hovered; "" shows nothing
export const NORTHEASTERN_LOGO_SOURCE = `${EDUCATION_PICTURE_FOLDER}/northeastern%20logo.png`;
export const CURVED_ARROW_SOURCE = "/scrapbook/arrows/pencil-curved.svg";
// The doodles are drawn in navy ink; this turns them into soft pencil grey.
export const DOODLE_GRAY_FILTER = "grayscale(1) opacity(0.55)";
export const DOODLE_BLACK_FILTER = "brightness(0)"; // a pencil doodle inked solid black (the "and more" arrows)

// ---------------------------------------------------------------- connectors
// What holds a frameless photo to the page. A paper clip comes in two parts:
// the whole clip, drawn behind the photo, and its front loop, drawn on top.
const CONNECTOR_FOLDER = "/scrapbook/connectors";
export const CONNECTOR_SOURCES = {
  paperClip: (finish) => ({
    source: `${CONNECTOR_FOLDER}/paper-clip/${finish}.svg`,
    frontSource: `${CONNECTOR_FOLDER}/paper-clip/${finish}-front.svg`,
  }),
  tape: (style) => ({ source: `${CONNECTOR_FOLDER}/tape/${style}-short.svg` }),
  pushpin: () => ({ source: `${CONNECTOR_FOLDER}/pushpin.svg` }),
};
// Size and placement on a photo, in page units, relative to its top-left corner.
// centered: x is measured from the photo's centre instead.
// heightRatio: the image's height over its width (from its viewBox).
export const CONNECTOR_PLACEMENT = {
  paperClip: {
    width: 24,
    x: 16,
    y: -30,
    rotation: -6,
    centered: false,
    heightRatio: 190 / 100,
  }, // sits high, mostly above the photo
  tape: {
    width: 66,
    x: -33,
    y: -17,
    rotation: -4,
    centered: true,
    heightRatio: 86 / 140,
  },
  pushpin: {
    width: 30,
    x: -15,
    y: -16,
    rotation: 0,
    centered: true,
    heightRatio: 1,
  },
};

// ---------------------------------------------------------------- work card borders
// A doodled border drawn just outside each Work timeline card, from public/scrapbook/borders/.
// The 5x4 files match the card's shape (120 x 96 units): a 150 x 120 frame with 16 of padding
// around it (BORDER in scripts/scrapbook-assets/constants.mjs). The gaps keep the 5:4 shape.
export const WORK_CARD_BORDER = {
  source: (motif) => `/scrapbook/borders/${motif}-5x4.svg`,
  gapXUnits: 10, // between the card's sides and the border
  gapYUnits: 8, // between the card's top and bottom and the border
  fileFrameWidth: 150,
  fileFramePadding: 16,
};

// ---------------------------------------------------------------- sticky notes
// The sticky-note art is a 300-unit square of paper at (25, 25) inside a
// 360 × 380 image (the rest is room for its shadow). Stickies crop the art to
// just the paper square: these are the background size and position that do it.
const STICKY_ART = {
  viewWidth: 360,
  viewHeight: 380,
  paperOffset: 25,
  paperSize: 300,
};
export const STICKY_NOTE_SOURCES = ["yellow", "pink", "blue", "mint"].map(
  (color) => `/scrapbook/notes/sticky-note/${color}.svg`,
);
export const STICKY_BACKGROUND_SIZE = `${(STICKY_ART.viewWidth / STICKY_ART.paperSize) * 100}% ${(STICKY_ART.viewHeight / STICKY_ART.paperSize) * 100}%`;
export const STICKY_BACKGROUND_POSITION = `${(STICKY_ART.paperOffset / (STICKY_ART.viewWidth - STICKY_ART.paperSize)) * 100}% ${(STICKY_ART.paperOffset / (STICKY_ART.viewHeight - STICKY_ART.paperSize)) * 100}%`;
export const STICKY_FLIP = {
  restSizeUnits: 130, // square, on the page
  grownSizeUnits: 300, // square, once clicked
};

// ---------------------------------------------------------------- flip photos
// Click: the photo grows into the grown box (page units), centred on the page,
// and flips over to its back at the same time. Click it again, Esc, or click
// the backdrop: it flips face-up and returns to its spot.
export const FLIP_PHOTO = {
  grownWidthUnits: 340,
  grownHeightUnits: 380,
  grownPaddingUnits: 16, // photo border once grown
  perspectiveUnits: 1400,
  growDurationMs: 450,
  flipDurationMs: 600,
  hoverScale: 1.04,
  // Collage photos size their frame to the image: landscape or portrait, long side fixed.
  defaultImageAspect: 4 / 3, // until the image has loaded
  minimumImageAspect: 0.45, // very tall or very wide images are cropped to these limits
  maximumImageAspect: 2.2,
  // Tech tags that don't fit on one line are split into rows; a tag's width is
  // estimated from its letter count at this average letter width (handwriting).
  techCharacterWidthEm: 0.42,
};

// The paperStack flip photo (the Education and Work timelines): a sheet of paper, the card's
// details, peeks out from under the photo. Click: the photo lifts and fades, then the paper
// straightens and expands to the grown box. Close: the paper shrinks home, then the photo lands
// back on it. Hover: the paper slides a little further out, and it and the photo glow. Page units and degrees.
export const PAPER_STACK_PHOTO = {
  restOffsetXUnits: 7, // how far the paper peeks out, down and to the right
  restOffsetYUnits: 9,
  restRotationDegrees: 5, // on top of the photo's own tilt
  hoverOffsetXUnits: 9,
  hoverOffsetYUnits: 11,
  hoverRotationDegrees: 6,
  liftDistanceUnits: 24, // the photo rises this far before it's gone
  liftScale: 1.08,
  liftDurationMs: 180, // the photo's lift and fade
  expandDurationMs: 200, // the paper's grow to the middle of the page
};

// A text box marked isExpandable (the Skills card) scales up to the middle of
// the page on click, keeping its layout; it opens and closes like a flip photo.
export const EXPANDABLE_TEXT_BOX = {
  grownWidthUnits: 340, // its height grows in proportion
  maximumGrownHeightUnits: 480, // a tall box grows less, so it stays on the page
};

// A picture's optional hoverCaption (set in the data below) fades in, handwritten, over the
// middle of the picture while it is hovered or focused, and hides while the picture is flipped or
// enlarged. Only on devices that can hover, so it doesn't stick after a tap on a phone. Page units.
export const HOVER_CAPTION = {
  fontSizeUnits: 15,
  maximumWidthUnits: 260, // longer captions wrap
  maximumWidthShareOfPicture: 0.9, // and never wider than this share of the picture's width, so they stay on it
  fadeDurationMs: 180,
};

// A photo marked isExpandable (the drawings on the Hobbies page) scales up to the middle of the
// page on click, frame and all, the same way as an expandable text box.
export const EXPANDABLE_PHOTO = {
  grownWidthUnits: 340, // its height grows in proportion
  maximumGrownHeightUnits: 460, // a tall photo grows less, so it stays on the page
};

// ---------------------------------------------------------------- timeline captions
// The writing beside each photo on the Education and Work timelines (pages 4 and 6), centred
// on the photo's middle. Fonts are PAGE_FONTS keys.
export const TIMELINE_CAPTION = {
  gapUnits: 12, // between a photo's edge and its caption
  paperStackExtraGapUnits: 8, // more room on the right of a paperStack photo, where its sheet peeks out (and slides out on hover)
  pageMarginUnits: 10, // between a caption and the page's edge
  // Education: a one-liner in bold print
  blurbFont: "textExtraBold",
  blurbFontSize: 24,
  // Work: the role in bold, its dates underneath in plain text
  roleFont: "textExtraBold",
  roleFontSize: 18,
  dateFont: "text",
  dateFontSize: 15,
};

// Meketa's four bullets need a taller card than the default grown box.
export const WORK_CARD_GROWN_HEIGHT_UNITS = 470;

// ---------------------------------------------------------------- work page
export const WORK_TITLE = "Experience"; // between two drawn lines (LINE_TITLE); the tab still says Work

// ---------------------------------------------------------------- projects page
export const PROJECTS_TITLE = "Projects"; // hung on the bunting, one letter per flag
export const MORE_PROJECTS_NOTE_TEXT = "Development in progress"; // under the last tickets, on page 10
export const MORE_TO_COME_NOTE_TEXT = "more to come!"; // in print on the inside back cover
export const DOTS_DIVIDER_SOURCE = "/scrapbook/dividers/pen-dots.svg";

// ---------------------------------------------------------------- coursework preview
export const COURSEWORK_PREVIEW = {
  courseCount: 4, // courses a box lists before it's opened; one with no more than this shows no "more" arrow
  moreLabel: "and more!",
  // Opened (clicked), a box lists every course, laid out this wide (page units, before it is
  // scaled up to EXPANDABLE_TEXT_BOX.grownWidthUnits) and as tall as the list needs.
  openLayoutWidthUnits: 250,
};

// ---------------------------------------------------------------- error message
// Shown by ErrorBoundary (src/ErrorBoundary.jsx) in place of the site if rendering crashes.
export const APP_ERROR_MESSAGE = {
  heading: "Something went wrong loading this page.",
  reloadLabel: "Reload",
};
