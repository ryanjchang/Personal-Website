// Every tunable value for the notebook: page geometry, motion, interaction,
// cover overhang and shadow, layout distances and colours. Stylesheets get the colours and
// distances as CSS custom properties through NOTEBOOK_CSS_VARIABLES, which the
// notebook applies on its root element.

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
// Corethan (400 regular, 700 bold, 800 extra bold) for all other text, and Inter
// (sans) for the section tabs. Loaded by
// fonts.css and index.css; reach CSS as --font-title etc.
export const FONT_FAMILIES = {
  title: "'Rustyne', cursive",
  text: "'Corethan', system-ui, sans-serif",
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

// ---------------------------------------------------------------- page turning
export const SPRING_STIFFNESS = 110;
export const SPRING_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS); // critical: no overshoot past the stacks
export const MAX_FRAME_SECONDS = 0.034; // clamp so a stalled tab doesn't fling the sheets
export const REST_ANGLE_TOLERANCE_DEGREES = 0.05; // a sheet this close to its target, and slow enough, snaps to rest
export const REST_VELOCITY_TOLERANCE_DEGREES_PER_SECOND = 1;
export const MOVING_SHEET_Z_INDEX_BASE = 100; // sheets in the air stack above both piles
export const RIFFLE_DELAY_MS = 85; // between sheets when jumping several spreads
export const RIFFLE_SETTLE_MS = 500; // after the last riffled sheet starts, before hover lifts resume
export const CLOSED_BOOK_SHIFT_PERCENT = 25; // a closed book slides to sit centred
export const SHEET_TURN_DURATION_MS = 650; // roughly how long one sheet takes to land (spring settle time)
export const LIFT_SHADE_MAX_OPACITY = 0.32; // shade on a sheet standing upright

// ---------------------------------------------------------------- sounds (public/sounds/)
// Each play is a fresh copy, so sheets riffling together layer their sounds rather than restart one.
export const NOTEBOOK_SOUNDS = {
  pageFlip: { source: "/sounds/page-flip.mp3", volume: 0.6 }, // any paper sheet, either direction
  coverClose: { source: "/sounds/book-cover-close.mp3", volume: 0.8 }, // a cover turning shut
};

// ---------------------------------------------------------------- pointer
export const EDGE_CLICK_ZONE_WIDTH_PX = 26; // band along the outer page edge where hover lifts the page and a click turns it
export const EDGE_SWIPE_ZONE_WIDTH_PX = 52; // wider band along the outer page edge where a drag turns the page
export const PAPER_HOVER_LIFT_DEGREES = 16; // stiff and seen head-on, paper needs a lot to read as lifted
export const COVER_HOVER_LIFT_DEGREES = 35; // hard covers lift as one rigid board, much further
export const DRAG_START_DISTANCE_PX = 4; // less movement than this is a click
export const DRAG_VELOCITY_SAMPLE_COUNT = 6;
export const DRAG_VELOCITY_PROJECTION_SECONDS = 0.15; // how far ahead a release is projected
export const PAGE_NUMBER_INPUT_MAX_DIGITS = 3;
export const PAGE_TURN_ARROW_STROKE_WIDTH = 3; // the chevrons beside the book (in their 20 × 60 viewBox)
// ---------------------------------------------------------------- keyboard
export const PAGE_TURN_KEYS = { previous: "ArrowLeft", next: "ArrowRight" };
export const COVER_JUMP_KEYS = {
  frontCover: "ArrowUp",
  backCover: "ArrowDown",
}; // desktop only
// Anything enlarged over a page (a flip photo, an expandable photo, the Skills card): while one
// matches, keys and swipes don't turn the page under it.
export const ENLARGED_ITEM_SELECTOR =
  ".page-flip-photo-open, .page-photo-expandable-open, .page-text-box-expandable-open";

// ---------------------------------------------------------------- narrow screens
// At or below this width the notebook shows one page at a time instead of the book.
export const MOBILE_BREAKPOINT_PX = 700;
export const MOBILE_SWIPE_MIN_DISTANCE_PX = 50; // a shorter horizontal swipe doesn't turn the page

// ---------------------------------------------------------------- cover shadow
// A soft shadow under each cover board, so the book sits on the desk.
export const COVER_CONTACT_SHADOW = { offsetYPx: 3, blurPx: 10, opacity: 0.16 };

// ---------------------------------------------------------------- social links
// Shown on the inside cover's nameplate, one per ruled line. iconClassName is a
// Font Awesome 6 class list (Font Awesome is loaded in index.html).
export const SOCIAL_LINKS = [
  {
    label: "ryanjchang",
    href: "https://github.com/ryanjchang/ryanjchang",
    iconClassName: "fa-brands fa-github",
    accessibleName: "GitHub",
  },
  {
    label: "ryan-j-chang",
    href: "https://www.linkedin.com/in/ryan-j-chang",
    iconClassName: "fa-brands fa-linkedin",
    accessibleName: "LinkedIn",
  },
  // No href: opens the contact letter (ContactLetter.jsx) instead of a link.
  {
    label: "Contact me",
    opensLetter: true,
    iconClassName: "fa-solid fa-envelope",
    accessibleName: "Email",
  },
];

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
  fontWeight: FONT_WEIGHTS.extraBold, // Corethan Extra Bold, like the other easy-read headings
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

// ---------------------------------------------------------------- pictures
// Everything lives in public/pictures, one subfolder per part of the site.
export const PICTURE_FOLDER = "/pictures";
export const HOME_PICTURE_FOLDER = `${PICTURE_FOLDER}/home`;
export const EDUCATION_PICTURE_FOLDER = `${PICTURE_FOLDER}/education`;
export const WORK_PICTURE_FOLDER = `${PICTURE_FOLDER}/work`;
export const PROJECT_PICTURE_FOLDER = `${PICTURE_FOLDER}/projects`;
export const HOBBY_PICTURE_FOLDER = `${PICTURE_FOLDER}/hobbies`;

// ---------------------------------------------------------------- inside cover nameplate
// "This journal belongs to" printed in an arc, the owner's name written in
// black marker, then ruled lines with the social links written on them.
export const NAMEPLATE = {
  heading: "This journal belongs to",
  ownerName: "Ryan Chang",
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
export const PAGE_TURN_HINT_TEXT = "Click or swipe to turn";
// An underlined link above the front cover only (SimpleModeLink.jsx) to the simple page (/simple).
export const SIMPLE_MODE_LINK_TEXT = "Simple mode";

// The About me text box (page 2), also the intro on the simple page (/simple).
export const ABOUT_ME = {
  heading: "About me",
  text: "I'm a developer who loves learning anything from web development to data automation. Apart from technical work, I enjoy music, sports, art, and traveling. I'm always looking to meet new people and expand my comfort zone so reach out!",
};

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
const STICKY_BACKGROUND_SIZE = `${(STICKY_ART.viewWidth / STICKY_ART.paperSize) * 100}% ${(STICKY_ART.viewHeight / STICKY_ART.paperSize) * 100}%`;
const STICKY_BACKGROUND_POSITION = `${(STICKY_ART.paperOffset / (STICKY_ART.viewWidth - STICKY_ART.paperSize)) * 100}% ${(STICKY_ART.paperOffset / (STICKY_ART.viewHeight - STICKY_ART.paperSize)) * 100}%`;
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
  liftDurationMs: 250, // the photo's lift and fade
  expandDurationMs: 450, // the paper's grow to the middle of the page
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

// ---------------------------------------------------------------- activities
// Stops on the Education timeline (page 4). Each photo flips over to a card
// with the details below. A null photo source shows a placeholder; empty
// links / bullets / tech lists are left off the card.
const PLACEHOLDER_BULLETS = ["Utilized x to do y", "Made this with that"];
const PLACEHOLDER_TECH = ["tech 1", "tech 2"];
export const ACTIVITIES = [
  {
    id: "oasis",
    caption: "Oasis",
    name: "Oasis Coding Club",
    hoverCaption: "Oasis Coding Club",
    date: "Fall 2025",
    blurb: "Built my first full-stack app with a team",
    photoSource: `${EDUCATION_PICTURE_FOLDER}/oasis.jpg`,
    backPhotoSource: `${EDUCATION_PICTURE_FOLDER}/oasis.jpg`,
    links: [
      { label: "github", href: "https://github.com/Oasis-NEU/f25-group-11" },
    ],
    bullets: [
      "Created Healthy Huskies in a team of 5",
      "Presented product at demo day",
    ],
    tech: ["React", "JavaScript", "HTML", "TailwindCSS", "Supabase"],
  },
  {
    id: "aces",
    caption: "ACES",
    name: "Alliance of Civically Engaged Students",
    hoverCaption: "Alliance of Civically Engaged Students",
    date: "Fall 2025 - Present",
    blurb: "Tutor and volunteer with the community",
    photoSource: `${EDUCATION_PICTURE_FOLDER}/aces.png`,
    backPhotoSource: `${EDUCATION_PICTURE_FOLDER}/aces team 1.jpg`,
    links: [],
    bullets: [
      "Tutored subjects such as Math, Physics, and more to high schoolers in Boston",
      "Mentored team of 9 underclassmen in civic action",
    ],
    tech: ["Leadership", "Community Service"],
  },
  {
    id: "intervarsity",
    caption: "InterVarsity",
    name: "InterVarsity",
    hoverCaption: "InterVarsity",
    date: "Fall 2025 - Present",
    blurb: "Learn more about the Word",
    photoSource: `${EDUCATION_PICTURE_FOLDER}/intervarsity.jpg`,
    photoFit: "contain",
    backPhotoSource: `${EDUCATION_PICTURE_FOLDER}/intervarsity fall con.jpg`,
    links: [],
    bullets: ["Met some great people and learned a lot about faith"],
    tech: ["Community", "Faith"],
  },
  {
    id: "forge",
    caption: "Forge",
    name: "Forge Engineering Club",
    hoverCaption: "Forge Engineering Club",
    date: "Fall 2026 - Present",
    blurb: "Led my own software team",
    photoSource: `${EDUCATION_PICTURE_FOLDER}/forge.jpg`,
    backPhotoSource: `${EDUCATION_PICTURE_FOLDER}/forge showcase.png`,
    links: [],
    bullets: [
      "Led team of 6 members to create semester long web project",
      "Led technical workshops to 30+ members",
      "Mentored 4 software teams through design reviews, giving code feedback for semester-long projects.",
    ],
    tech: ["Git", "REST APIs", "AWS"],
  },
];

// ---------------------------------------------------------------- work experience
// Stops on the Work timeline (page 6), oldest first. Same card as ACTIVITIES,
// plus a role and location line. No backPhotoSource key: the card has no picture.
// connector: what holds the photo to the page, see CONNECTOR_SOURCES; its optional
// placement overrides parts of CONNECTOR_PLACEMENT for that one photo.
// border (optional): a doodled border motif drawn around the card, see WORK_CARD_BORDER.
// photoFit: "contain" shows the whole picture inside the card instead of filling it, on white
// or on photoBackground (use the picture's own background colour so the card looks filled).
export const WORK_EXPERIENCE = [
  {
    id: "ibm",
    // top card on the page: a bigger clip that sticks up over the page's top edge
    connector: {
      type: "paperClip",
      variant: "steel",
      placement: { width: 44, y: -50 },
    },
    caption: "IBM",
    name: "IBM",
    hoverCaption: "IBM",
    role: "Cybersecurity SkillsBuild Intern",
    location: "Remote",
    date: "Jun 2023 – Jul 2023",
    photoSource: `${WORK_PICTURE_FOLDER}/ibm.png`,
    links: [],
    bullets: [
      "Utilized enterprise network security tools to find website vulnerabilities through hands-on simulations.",
      "Collaborated in 5-person team to identify 50+ threats and present mitigation strategies to industry professionals.",
    ],
    tech: ["Network Security"],
  },
  {
    id: "prometheus",
    connector: { type: "tape", variant: "washi-blue-solid" },
    caption: "Prometheus",
    name: "Prometheus",
    hoverCaption: "Prometheus",
    role: "Back End Engineer",
    location: "Remote",
    date: "Jan 2026 – Mar 2026",
    photoSource: `${WORK_PICTURE_FOLDER}/prometheus.png`,
    links: [],
    bullets: [
      "Integrated Salesforce API to automate data mapping from Give Lively, processing $60,000+ in annual donations.",
      "Migrated contacts to production and tested donation processing, contact matching, and Salesforce Flows.",
      "Authored 10-page documentation detailing architecture, debugging, and maintenance for future development.",
    ],
    tech: ["Salesforce API", "Salesforce Flows"],
  },
  {
    id: "pison",
    connector: { type: "pushpin" },
    caption: "Pison",
    name: "Pison Technology",
    hoverCaption: "Pison Technology",
    role: "Data Analysis Intern",
    location: "Boston, MA",
    date: "Jan 2026 – Jun 2026",
    photoSource: `${WORK_PICTURE_FOLDER}/pison.jpg`,
    links: [],
    bullets: [
      "Saved team hours weekly by building a Python pipeline processing 100k+ cognitive tests from fitness device.",
      "Deployed email automation on Google Cloud Platform to send personalized performance reports to 1,500+ users.",
      "Designed user dashboard displaying 10+ health metrics for analysis in JavaScript, HTML, and CSS.",
    ],
    tech: ["Python", "GCP", "JavaScript"],
  },
  {
    id: "meketa",
    connector: { type: "tape", variant: "washi-pink-gingham" },
    caption: "Meketa",
    name: "Meketa Investment Group",
    hoverCaption: "Meketa Investment Group",
    role: "Data Science Intern",
    location: "Westwood, MA",
    date: "Jun 2026 – Aug 2026",
    photoSource: `${WORK_PICTURE_FOLDER}/meketa.png`,
    photoFit: "contain", // a wide logo that runs edge to edge: show all of it
    links: [],
    bullets: [
      "Created portfolio risk dashboard used for managing $3.3T+ in assets using JavaScript, HTML, and CSS.",
      "Built Monte Carlo forecasting model achieving 93% coverage of 95% confidence interval to assess active risk.",
      "Made risk attribution and scenario analysis tools using return sensitivity across 14 economic factors in Python.",
      "Automated monthly market report to 260+ clients with data pipeline pulling 50k+ returns with R and Azure.",
    ],
    tech: ["Python", "R", "Azure", "JavaScript"],
  },
  {
    id: "vestmark",
    connector: { type: "tape", variant: "washi-mint-solid" },
    caption: "Vestmark",
    name: "Vestmark",
    hoverCaption: "Vestmark",
    role: "Incoming Software \nEngineering Co-op",
    location: "Boston, MA",
    date: "Jan 2027 – May 2027",
    photoSource: `${WORK_PICTURE_FOLDER}/vestmark.webp`,
    links: [],
    bullets: [
      "Will develop Portfolio Trading, Proposal Generation, and Investor Portal using Java, Python, and SQL.",
    ],
    tech: ["Java", "Python", "SQL"],
  },
];
// Meketa's four bullets need a taller card than the default grown box.
export const WORK_CARD_GROWN_HEIGHT_UNITS = 470;

// ---------------------------------------------------------------- projects
// The projects, each on a ticket (TICKET). Which page and slot a project's ticket takes is set by
// id in TICKET_LAYOUT (notebookPages.js). imageSource is shown whole, with a background around it
// where its shape doesn't match the ticket's.
export const PROJECTS = [
  {
    id: "nu-meal-exchange",
    title: "NU Meal Exchange",
    hoverCaption: "Northeastern Meal Exchange",
    imageSource: `${PROJECT_PICTURE_FOLDER}/NUMealExchange.png`,
    links: [
      { label: "demo", href: "https://northeasternmealexchange.vercel.app/" },
    ],
    bullets: [
      "A Northeastern meal exchange site to reduce food waste.",
      "Lets students exchange their meal swipes and dining dollars.",
    ],
    tech: ["Python", "Flask", "JavaScript", "Supabase"],
  },
  {
    id: "flow-board",
    title: "Flow Board",
    hoverCaption: "Flow Board",
    imageSource: `${PROJECT_PICTURE_FOLDER}/Flow_board.png`,
    links: [{ label: "demo", href: "https://flow-board-home.vercel.app/" }],
    bullets: [
      "A comprehensive task planning website for assignments.",
      "Organizes tasks with labels, due dates, tags, and categories.",
    ],
    tech: ["TypeScript", "TailwindCSS", "MaterialUI", "PostgreSQL"],
  },
  {
    id: "healthy-huskies",
    title: "Healthy Huskies",
    hoverCaption: "Healthy Huskies",
    imageSource: `${PROJECT_PICTURE_FOLDER}/husky.png`,
    links: [
      { label: "github", href: "https://github.com/Oasis-NEU/f25-group-11" },
    ],
    bullets: [
      "A nutritional tracking app integrating the Northeastern dining API.",
      "Tracks and saves calories and other nutritional data.",
    ],
    tech: ["React", "TailwindCSS", "Supabase"],
  },
  {
    id: "ecovision",
    title: "EcoVision",
    hoverCaption: "EcoVision",
    imageSource: `${PROJECT_PICTURE_FOLDER}/Home-Page.png`,
    links: [
      { label: "demo", href: "https://devpost.com/software/mata-2zoh1e" },
    ],
    bullets: [
      "A mobile app that uses AI to verify and reward users for sustainable activities.",
      "Makes environmental responsibility fun and engaging.",
    ],
    tech: ["React Native", "OpenAI", "Firebase"],
  },
  {
    id: "lstm-stock-predictor",
    title: "LSTM Stock Predictor",
    hoverCaption: "LSTM Stock Predictor",
    imageSource: `${PROJECT_PICTURE_FOLDER}/stock_prices.png`,
    links: [
      {
        label: "github",
        href: "https://github.com/ryanjchang/LSTM-stock-price-predictor",
      },
    ],
    bullets: [
      "Long short-term memory stock price predictor using time series data.",
      "Trained on 5 years of Microsoft stock prices.",
    ],
    tech: ["Python", "TensorFlow", "Sklearn"],
  },
  {
    id: "jlox-interpreter",
    title: "JLox Interpreter",
    hoverCaption: "JLox Interpreter",
    imageSource: `${PROJECT_PICTURE_FOLDER}/Crafting%20interpreters.png`,
    links: [],
    bullets: [
      "Tree-walk interpreter that scans source code into tokens and builds an Abstract Syntax Tree.",
      "Resolver pass, then interprets expressions, function calls, control flow, and logical operations.",
      "Based on Crafting Interpreters by Robert Nystrom.",
    ],
    tech: ["Java"],
  },
  {
    id: "fish-fish-game",
    title: "Fish Fish Game",
    hoverCaption: "Fish Fish Game",
    imageSource: `${PROJECT_PICTURE_FOLDER}/fishing-boat.png`,
    links: [
      { label: "demo", href: "https://razzxx.itch.io/fish-fish-clicker" },
    ],
    bullets: [
      "A clicker game with upgrades, purchasable items, abilities, and a save/load system.",
      "Custom 2D pixel art and custom music soundtrack.",
    ],
    tech: ["C#", "Unity", "Paint.net"],
  },
  {
    id: "cook-your-books",
    title: "Cook Your Books",
    hoverCaption: "CookYourBooks",
    imageSource: `${PROJECT_PICTURE_FOLDER}/CookYourBooks.png`,
    links: [
      { label: "demo", href: "https://www.youtube.com/watch?v=LUKbz8nbTiQ" },
    ],
    bullets: ["Recipe app with GUI and CLI allowing users to upload, scale, and edit recipes."],
    tech: ["Java", "JavaFX"],
  },
  {
    id: "cs50-ai",
    title: "CS50 AI Projects",
    hoverCaption: "CS50 AI Projects",
    imageSource: `${PROJECT_PICTURE_FOLDER}/CS50AI.png`,
    links: [{ label: "github", href: "https://github.com/ryanjchang/CS50AI" }],
    bullets: [
      "Harvard's CS50 AI: 7 weeks of projects.",
      "Search algorithms, optimization, machine learning, probability, neural networks, and natural language processing.",
    ],
    tech: ["Python", "TensorFlow", "OpenCV", "NLTK", "Sk-learn"],
  },
  {
    id: "cs50",
    title: "CS50 Projects",
    hoverCaption: "CS50 Projects",
    imageSource: `${PROJECT_PICTURE_FOLDER}/CS50.jpg`,
    links: [{ label: "github", href: "https://github.com/ryanjchang/CS50" }],
    bullets: [
      "Harvard's CS50: 10 weeks of projects.",
      "Image manipulation, navigating databases, and building full-stack websites.",
    ],
    tech: ["C", "Python", "JavaScript", "HTML", "CSS", "SQL"],
  },
];

// ---------------------------------------------------------------- hobbies
// The Hobbies pages (11–15): each hobby is a name and a set of pictures. The page
// layouts in notebookPages.js place the pictures and write the name; clicking a
// picture enlarges it. Each hobby's pictures live in its own folder under
// HOBBY_PICTURE_FOLDER (web-sized copies; see scripts/resize-hobby-pictures.ps1).
// Each picture is listed as file name → hover caption (shown when the picture is hovered;
// "" shows nothing). A picture is looked up by its file name without the extension, dashes
// turned to camelCase: "junior-team-photo.jpg" → pictures.juniorTeamPhoto, which is
// { source, hoverCaption }.
const camelCaseFromDashed = (dashedName) =>
  dashedName.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
const hobbyPictures = (folderName, hoverCaptionsByFileName) =>
  Object.fromEntries(
    Object.entries(hoverCaptionsByFileName).map(([fileName, hoverCaption]) => [
      camelCaseFromDashed(fileName.replace(/\.\w+$/, "")),
      {
        source: `${HOBBY_PICTURE_FOLDER}/${folderName}/${fileName}`,
        hoverCaption,
      },
    ]),
  );

export const HOBBIES = {
  drawing: {
    name: "Drawing",
    pictures: hobbyPictures("drawing", {
      "car.jpg": "",
      "birds.jpg": "",
      "knight.jpg": "",
      "lighthouse.jpg": "",
      "flower.jpg": "",
      "duck.jpg": "",
      "pokemon.jpg": "",
    }),
  },
  basketball: {
    name: "Basketball",
    pictures: hobbyPictures("basketball", {
      "intramural-team.jpg": "Intramural Basketball",
      "vs-sean.jpg": "Hoops at Stanford",
    }),
  },
  tennis: {
    name: "Tennis",
    pictures: hobbyPictures("tennis", {
      "seniors.jpg": "Hingham Tennis Seniors",
      "junior-team-photo.jpg": "Hingham Varsity",
      "intramural-champions.jpg": "Intramural Doubles Champions",
    }),
  },
  travel: {
    name: "Travel",
    pictures: hobbyPictures("travel", {
      "hawaii-turtle.jpg": "Hawaii",
      "maine-waterfall.jpg": "Maine",
      "spain-sagrada-familia.jpg": "Barcelona, Spain - La Sagrada Familia",
      "san-diego-sunset.jpg": "San Diego, California",
      "rome-colosseum.jpg": "Rome, Italy - The Colosseum",
    }),
  },
  gym: {
    name: "Gym",
    pictures: hobbyPictures("gym", {
      "muscle-up.jpg": "First muscle up",
    }),
  },
  magic: {
    name: "Magic",
    tapeLabel: "Magic Tricks", // written on the tape beneath the playing cards
    pictures: {},
  },
  guitar: {
    name: "Guitar",
    pictures: hobbyPictures("guitar", {
      "guitar.jpg": "",
    }),
  },
  game: {
    name: "Game",
    pictures: hobbyPictures("game", {
      "clash-of-clans.jpg": "Clash of Clans",
      "terraria.jpg": "Terraria",
      "rocket-league.jpg": "Rocket League",
      "valorant.jpg": "Valorant",
      "minecraft.jpg": "Minecraft",
    }),
  },
  violin: {
    name: "Violin",
    pictures: hobbyPictures("violin", {
      "violin.jpg": "",
    }),
  },
  chess: { name: "Chess", pictures: {} },
  communityService: { name: "Community Service", pictures: {} },
};

// ---------------------------------------------------------------- work page
export const WORK_TITLE = "Experience"; // between two drawn lines (LINE_TITLE); the tab still says Work

// ---------------------------------------------------------------- projects page
export const PROJECTS_TITLE = "Projects"; // hung on the bunting, one letter per flag
export const MORE_PROJECTS_NOTE_TEXT = "Development in progress"; // under the last tickets, on page 10
export const MORE_TO_COME_NOTE_TEXT = "more to come!"; // in print on the inside back cover
export const WORK_INTRO_TEXT =
  "I'm looking for summer internships anywhere in the U.S! Open to software engineering, data science, and product management.";
export const DOTS_DIVIDER_SOURCE = "/scrapbook/dividers/pen-dots.svg";

// ---------------------------------------------------------------- to-do list
// The checklist on the Work page (page 5). done: true draws a check mark.
export const TODO_LIST = [
  { text: "Find a co-op", done: true },
  { text: "Find a summer internship", done: false },
];

// ---------------------------------------------------------------- education
export const EDUCATION = {
  school: "Northeastern University",
  schoolLines: "Northeastern\nUniversity", // on the Education page's rounded name card, one word a line
  location: "Boston, MA",
  graduation: "May 2029",
  degree: "B.S. Computer Science & Mathematics",
  honors: "John Martinson Honors College",
  gpa: "GPA: 3.98 / 4.0",
  // shorter versions for the paper strips on the Education page (which also show graduation and honors)
  stripDegree: "Computer Science & Math",
  stripGpa: "GPA: 3.98",
};

// ---------------------------------------------------------------- skills
// Rows of the Skills table on the About me page.
export const SKILL_GROUPS = [
  {
    label: "Languages & Markup",
    value: "Python, Java, SQL, JavaScript, TypeScript, HTML, CSS, C#",
  },
  {
    label: "Frameworks & Libraries",
    value: "React, Next.js, Node.js, Flask, FastAPI, Pandas, NumPy",
  },
  {
    label: "Tools & Technologies",
    value:
      "PostgreSQL, AWS, GCP, Azure, Supabase, Docker, Git, CI/CD, REST APIs, Claude Code",
  },
];

// ---------------------------------------------------------------- colours
export const SHADOW_RGB = "40, 28, 14"; // warm brown used for every shadow and shade

// Shown by ErrorBoundary (src/ErrorBoundary.jsx) in place of the site if rendering crashes.
export const APP_ERROR_MESSAGE = {
  heading: "Something went wrong loading this page.",
  reloadLabel: "Reload",
};

export const COLORS = {
  background: "#efe8da", // also the page colour before the JS loads: keep index.html's inline style in step
  ink: "#3a332b",
  darkInk: "#2b2b2b",
  coverTitle: "#1c1c1f",

  paper: "#f7f3e9",
  plainPaper: "#f5e9d2",
  insideCover: "#e6dcc6",
  ruledLine: "rgba(160, 156, 146, 0.7)",
  coverBand: "#eee8d9",
  coverSky: "#a3adae",
  coverOchre: "#c6b37c",
  coverGreen: "#879b87",

  coverEdge: "#56605b", // the board, seen around the pages when open

  // Section tabs, coloured like a set of subject dividers (top to bottom).
  tabBlush: "#e6c4b6",
  tabSage: "#93b39a",
  tabMist: "#bccfd2",
  tabPeriwinkle: "#9aafd6",
  tabSlate: "#8a94a3",
  tabText: "#000000", // the section names on the tabs, in black so they read clearly
  photoFrame: "#fbfaf6",
  photoPlaceholder: "#dddddd",
  captionInk: "#3a352e",
  noteInk: "#3a3222",
  placeholderBox: "#d9d9d9",
  computerScience: "#bfe3ff",
  math: "#ffb3b3",
  tape: "rgba(250, 244, 160, 0.9)",
  mutedNote: "#6b6258",

  nameplateInk: "#000000", // the printed "This journal belongs to" heading
  nameplateLinkInk: "#000000", // the GitHub, LinkedIn and Contact me lines
  nameplateRule: "rgba(107, 112, 108, 0.6)",
  nameplateMarker: "#1c1c1f", // the owner's name, in black Sharpie

  textBox: "#fffdf6",
  textBoxHeading: "#2f2a24",
  textBoxBody: "#4a4238",
  textBoxRule: "rgba(74, 66, 56, 0.3)", // table lines
  textBoxText: "#000000", // About me, skill groups, coursework and to-do rows
  flipBackInk: "#000000", // everything on a card's detailed back (Education, Work, Projects): title and date, subtitle, links, bullets, tech tree
  moreNoteInk: "#000000", // "and more!" under a shortened list (its arrow is inked black by DOODLE_BLACK_FILTER)
  timelineCaptionInk: "#000000", // the blurb (Education) or role and dates (Work) beside each timeline photo
  bannerText: "#ffffff", // writing on the red and black draping banners
  arrowNoteInk: "#2c3c6b", // navy, like the sticky-note outline (Image-Generation-Guidelines.md)
  stripNoteInk: "#000000", // the writing on the paper strips (Education: degree, graduation, honors, GPA)
  captionGray: "#8a8278", // side captions beside arrows and timeline photos, and the timeline string
  ticketPaper: "#fbf5e4", // the project tickets' cream card
  ticketName: "#2c3c6b", // a project's name on its ticket stub, in navy ink
  ticketPhotoBackground: "#ffffff", // around a screenshot that doesn't fill its box
  // each ticket's dotted border, and the small print on its stub, in one of the kit colours
  ticketBorderPink: "#f19bb0",
  ticketBorderYellow: "#f3cf3e",
  ticketBorderBlue: "#9cc3ea",
  ticketBorderMint: "#b5dba0",
  ticketPrintPink: "#c9577a",
  ticketPrintYellow: "#b48a12",
  ticketPrintBlue: "#4f86bf",
  ticketPrintMint: "#5f9a48",
  checklistDone: "#9a9186", // a finished to-do, struck through
  checkMark: "#2f2a24",
  flipBackdrop: "rgba(40, 28, 14, 0.28)", // dims the page behind a grown photo
  interactiveHighlight: "rgba(255, 196, 92, 0.85)", // glow around a photo you can click
  textHoverGlow: "rgba(255, 196, 92, 0.45)", // softer glow behind hoverable text (links, Contact me, table rows)
  letterFieldFocus: "rgba(255, 196, 92, 0.16)", // behind the contact letter field being typed in
  letterError: "#b5483a", // "couldn't send" beside the letter's Send
  selectionText: "#8a8278", // highlighted (selected) text in the notebook: grey, not the site's white
  selectionBackground: "rgba(255, 196, 92, 0.35)",

  controlBorder: "rgba(0, 0, 0, 0.2)",
  buttonBorder: "rgba(0, 0, 0, 0.13)",
  controlBackground: "rgba(255, 255, 255, 0.6)",
  controlFocusBackground: "#ffffff",
  focusOutline: "rgba(58, 51, 43, 0.33)",

  mobileMenuBackground: "#fffdf6",
  mobileMenuItemHover: "#f1eadb",
  mobileMenuCurrentItem: "#e4dccb", // the section you're in
  mobileMenuDivider: "rgba(74, 66, 56, 0.15)",
};

// ---------------------------------------------------------------- coursework
// One box per subject on the Education page, its label on a tab in the subject's colour.
// Each box lists the first COURSEWORK_PREVIEW.courseCount courses, then an arrow pointing on
// to the rest (with "and more!" written beside it on a subject marked showsMoreLabel).
// (After COLORS, which it uses.)
export const COURSEWORK = [
  {
    id: "computer-science",
    label: "CS",
    showsMoreLabel: true, // writes "and more!" beside its arrow; the other boxes show just the arrow
    color: COLORS.computerScience,
    courses: [
      "Object Oriented Design",
      "Algorithms",
      "Artificial Intelligence",
      "Data Science",
      "Fundamentals of Programming",
      "Discrete Structures",
      "Theory of Computation",
      "Logic and Computation",
    ],
  },
  {
    id: "math",
    label: "Math",
    color: COLORS.math,
    courses: [
      "Probability and Statistics",
      "Calculus III",
      "Differential Equations",
      "Linear Algebra",
    ],
  },
];
export const COURSEWORK_PREVIEW = {
  courseCount: 5, // a box with no more courses than this shows no "more" arrow (Math has 4)
  moreLabel: "and more!",
  // Opened (clicked), a box lists every course, laid out this wide (page units, before it is
  // scaled up to EXPANDABLE_TEXT_BOX.grownWidthUnits) and as tall as the list needs.
  openLayoutWidthUnits: 250,
};

// ---------------------------------------------------------------- layout distances (CSS)
export const LAYOUT = {
  bookMaxWidth: "800px",
  bookPerspective: "2600px",
  bookPerspectiveOrigin: "50% 35%",
  closedShiftDuration: "0.9s", // slow slide once the cover has closed
  pageGap: "20px",
  pagePaddingTop: "30px", // room for connectors (paper clips) that stick up above the book
  pagePaddingBottom: "32px",

  stageSidePadding: "clamp(48px, 8vw, 110px)",
  arrowWidth: "32px",
  arrowHeight: "64px",
  arrowInset: "clamp(8px, 3vw, 48px)",
  arrowHoverNudge: "3px",

  tabWidth: "clamp(22px, 3.6vw, 34px)",
  tabFirstTop: "3%",
  tabSlotStep: "19%",
  tabHeight: "17%",
  tabTuck: "3px", // how far a tab tucks under its page
  tabRadius: "5px",
  tabFontSize: "clamp(10px, 1.4vw, 14px)", // the largest a tab label gets
  // A label also shrinks to fit its tab (cq units resolve against the tab):
  // its length runs along the tab's height, its letters across the width.
  tabTextMaxHeightShare: "14cqh", // ~1/7 of the height keeps "Education" inside with a margin
  tabTextMaxWidthShare: "60cqw",

  gutterShadeWidth: "7%",

  // How far above its top edge a page shows a connector that sticks up over it (share of page height).
  pageOverhangTop: "20%",

  pagerGap: "8px",
  pagerFontSize: "15px",
  pageTurnHintFontSize: "17px",
  controlRadius: "6px",

  // the "Simple mode" link above the front cover (SimpleModeLink.jsx)
  simpleModeLinkFontSize: "15px",
  simpleModeLinkUnderlineOffset: "0.2em",
  simpleModeLinkFadeDuration: "200ms", // fading out as the cover opens, back in as it closes

  // narrow screens: one page at a time
  // Every mobile distance is a multiple of this unit: 1px on a normal phone, shrinking
  // in proportion once the window is shorter than 700px or narrower than 360px (e.g. when
  // zoomed in), so the controls and the reserved chrome shrink along with the page.
  mobileChromeUnit: "min(1px, 100dvh / 700, 100vw / 360)",
  mobilePaddingTop: "calc(16 * var(--layout-mobile-chrome-unit))",
  mobilePaddingBottom: "calc(20 * var(--layout-mobile-chrome-unit))",
  mobileSidePadding: "calc(12 * var(--layout-mobile-chrome-unit))",
  mobilePageMaxWidth: "520px",
  mobileVerticalChrome: "calc(160 * var(--layout-mobile-chrome-unit))", // padding + menu row + turn buttons, so a page never runs taller than the screen
  mobileControlsGap: "calc(8 * var(--layout-mobile-chrome-unit))",
  mobileArrowWidth: "calc(28 * var(--layout-mobile-chrome-unit))",
  mobileArrowHeight: "calc(48 * var(--layout-mobile-chrome-unit))",
  mobilePagerFontSize: "calc(15 * var(--layout-mobile-chrome-unit))",
  mobilePageTurnHintFontSize: "calc(17 * var(--layout-mobile-chrome-unit))",
  mobileSimpleModeLinkFontSize: "calc(15 * var(--layout-mobile-chrome-unit))",
  mobilePageTurnDuration: "260ms",
  mobilePageSlideDistance: "24%",
  mobileMenuButtonSize: "calc(40 * var(--layout-mobile-chrome-unit))",
  mobileMenuIconSize: "calc(24 * var(--layout-mobile-chrome-unit))",
  mobileMenuListWidth: "calc(180 * var(--layout-mobile-chrome-unit))",
  mobileMenuListOffset: "calc(6 * var(--layout-mobile-chrome-unit))", // gap between the button and the dropdown
  mobileMenuItemPadding: "calc(12 * var(--layout-mobile-chrome-unit)) calc(16 * var(--layout-mobile-chrome-unit))",
  mobileMenuFontSize: "calc(16 * var(--layout-mobile-chrome-unit))",
  mobileMenuZIndex: "20", // above everything on the page, enlarged photos included
  contactLetterZIndex: "1000", // above every sheet, even one mid-turn (MOVING_SHEET_Z_INDEX_BASE and up)
  contactLetterOpenDuration: "350ms",
  contactLetterShadow: "0 10px 28px", // offset and blur; the colour is the shared shadow brown
};

// Page-internal sizes in page units (multiplied by var(--page-unit) in CSS).
export const PAGE_LAYOUT_UNITS = {
  ruledLinesLeft: 20,
  ruledLinesTop: 40,
  ruledLinesWidth: 360,
  ruledLinesHeight: 472,
  ruledLineGap: 24,
  ruledLineThickness: 0.8,
  photoPadding: 8,
  photoShadowOffsetY: 3,
  photoShadowBlur: 8,
  notePadding: 18,
  noteFontSize: 26,
  noteShadowOffsetY: 4,
  noteShadowBlur: 10,
  boxPadding: 8,
  numberTop: 16,
  numberInset: 36,
  numberFontSize: 15,
  nameplateHeadingHeight: 44, // the box the arced heading is drawn in
  nameplateHeadingFontSize: 11,
  nameplateHeadingLetterSpacing: 3.4,
  nameplateNameFontSize: 54,
  nameplateNameRotation: -5, // degrees: the name rises a little left to right
  nameplateNameMarginBottom: 10,
  nameplateRuleGap: 34, // distance between ruled lines
  nameplateRuleThickness: 0.9,
  nameplateLinkFontSize: 20,
  nameplateLinkIconSize: 20,
  nameplateLinkIconWidth: 22,
  nameplateLinkGap: 10, // between icon and label
  nameplateLinkLift: 1, // how far text sits above its line
  nameplateLinkIndent: 8,
  textBoxPadding: 14,
  roundedTextBoxRadius: 14, // corner radius of a text box with isRounded (the Education name card)
  textBoxHeadingFontSize: 20,
  aboutMeHeadingFontSize: 28, // the About me box's heading, larger than other text box headings
  todoHeadingFontSize: 28, // the Experience page's "To do" heading, matching About me
  textBoxHeadingMarginBottom: 6,
  textBoxBodyFontSize: 20,
  // Corethan has no semi bold: a thin outline in the text's own colour thickens the regular
  // weight a little (regular-weight text in text boxes and on card backs; page.css). 0 is plain regular; about 1 nears bold.
  regularTextStrokeWidth: 0.2,
  textBoxShadowOffsetY: 3,
  textBoxShadowBlur: 8,
  textBoxTableLabelWidth: 92,
  textBoxTableLabelFontSize: 17,
  textBoxTableValueFontSize: 15,
  textBoxTableCellPaddingX: 7,
  textBoxTableCellPaddingY: 5,
  textBoxTableRuleWidth: 1,
  textBoxStackedLabelFontSize: 15, // stacked table: label above value, for narrow cards
  textBoxStackedValueFontSize: 14,
  textBoxStackedRowPaddingY: 3,
  textBoxStackedLabelGap: 2, // between a label and the rule under it, and that rule and the value
  photoPlaceholderFontSize: 22,
  collageShadowOffsetY: 7, // collage photos cast a deeper shadow onto the ones beneath
  collageShadowBlur: 16,
  checklistFontSize: 21,
  checklistBoxSize: 15,
  checklistBoxBorderWidth: 1.5,
  checklistCheckStrokeWidth: 2.4,
  checklistBoxColumnWidth: 30,
  checklistRowPaddingY: 6,
  // a compact checklist (the coursework boxes), small enough for two boxes side by side
  compactChecklistFontSize: 15,
  compactChecklistBoxSize: 11,
  compactChecklistBoxColumnWidth: 20,
  compactChecklistRowPaddingY: 3,
  // a bulleted list (isBulletedList): a round ink dot in place of each checkbox
  checklistBulletSize: 6,
  compactChecklistBulletSize: 5,
  textBoxTabPaddingX: 10, // a heading written on a coloured tab
  textBoxTabRotation: -2, // degrees
  textBoxMoreFontSize: 17, // "and more!" under a shortened list
  textBoxMoreArrowWidth: 34,
  textBoxMoreMarginTop: 10, // space between the list's last line and "and more!"
  // back of a flip photo (laid out at the grown size)
  flipBackPadding: 24,
  flipBackGap: 12, // between the card's sections
  flipBackBorderWidth: 1.5,
  flipBackHeaderFontSize: 17,
  flipBackHeaderPaddingX: 10,
  flipBackHeaderPaddingY: 5,
  flipBackSubtitleFontSize: 20,
  flipBackPictureWidth: 150,
  flipBackPictureHeight: 100,
  flipBackLinkFontSize: 22,
  flipBackBulletFontSize: 19,
  flipBackTechFontSize: 16,
  flipBackTechPaddingX: 8,
  flipBackTechPaddingY: 1,
  flipBackTechGap: 14, // between tags
  flipBackTechStemHeight: 12, // from the top line down to a tag
  flipBackTechDotSize: 5,
  stickyFrontTitleSizePercent: 13, // name on a sticky's front, as a share of the sticky's width (scales as it grows)
  stickyFrontPaddingPercent: 10,
  stickyBackPadding: 30,
  stickyDescriptionFontSize: 24,
  // contact letter: text sits on the ruled lines (line height = ruledLineGap, starting at ruledLinesTop)
  letterPaddingX: 28,
  letterFontSize: 22,
  letterGreetingFontSize: 26,
  letterNameInputWidth: 120,
  letterSendFontSize: 22,
  letterSendArrowLength: 44, // tip to tail, once turned sideways
  letterSendArrowGap: 8, // between "Send" and its arrow
  letterSendArrowHoverNudge: 4,
  letterCloseSize: 28,
  letterCloseInset: 10,
};

/** The glow behind hoverable text: two blurred text shadows (page units) and how long it takes to fade in. */
export const TEXT_HOVER_GLOW = {
  innerBlurUnits: 4,
  outerBlurUnits: 9,
  fadeDurationMs: 150,
};

// ---------------------------------------------------------------- CSS custom properties
const kebabCase = (name) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export const NOTEBOOK_CSS_VARIABLES = {
  "--notebook-shadow-rgb": SHADOW_RGB,
  "--page-width-units": PAGE_WIDTH_UNITS,
  "--page-height-units": PAGE_HEIGHT_UNITS,
  "--cover-overhang-units": COVER_OVERHANG_UNITS,
  "--doodle-gray-filter": DOODLE_GRAY_FILTER,
  "--doodle-black-filter": DOODLE_BLACK_FILTER,
  "--sticky-background-size": STICKY_BACKGROUND_SIZE,
  "--paper-noise-tile-size-units": PAPER_NOISE.tileSizePageUnits,
  "--sticky-background-position": STICKY_BACKGROUND_POSITION,
  "--flip-photo-grown-padding": FLIP_PHOTO.grownPaddingUnits,
  "--flip-photo-grown-width": FLIP_PHOTO.grownWidthUnits,
  "--flip-photo-grown-height": FLIP_PHOTO.grownHeightUnits,
  "--flip-photo-perspective": FLIP_PHOTO.perspectiveUnits,
  "--flip-photo-grow-duration": `${FLIP_PHOTO.growDurationMs}ms`,
  "--flip-photo-flip-duration": `${FLIP_PHOTO.flipDurationMs}ms`,
  "--flip-photo-hover-scale": FLIP_PHOTO.hoverScale,
  "--paper-stack-rest-offset-x": PAPER_STACK_PHOTO.restOffsetXUnits,
  "--paper-stack-rest-offset-y": PAPER_STACK_PHOTO.restOffsetYUnits,
  "--paper-stack-rest-rotation": `${PAPER_STACK_PHOTO.restRotationDegrees}deg`,
  "--paper-stack-hover-offset-x": PAPER_STACK_PHOTO.hoverOffsetXUnits,
  "--paper-stack-hover-offset-y": PAPER_STACK_PHOTO.hoverOffsetYUnits,
  "--paper-stack-hover-rotation": `${PAPER_STACK_PHOTO.hoverRotationDegrees}deg`,
  "--paper-stack-lift-distance": PAPER_STACK_PHOTO.liftDistanceUnits,
  "--paper-stack-lift-scale": PAPER_STACK_PHOTO.liftScale,
  "--paper-stack-lift-duration": `${PAPER_STACK_PHOTO.liftDurationMs}ms`,
  "--paper-stack-expand-duration": `${PAPER_STACK_PHOTO.expandDurationMs}ms`,
  "--hover-caption-font-size": HOVER_CAPTION.fontSizeUnits,
  "--hover-caption-maximum-width": HOVER_CAPTION.maximumWidthUnits,
  "--hover-caption-maximum-width-share": `${HOVER_CAPTION.maximumWidthShareOfPicture * 100}%`,
  "--hover-caption-fade-duration": `${HOVER_CAPTION.fadeDurationMs}ms`,
  "--text-hover-glow-inner-blur": TEXT_HOVER_GLOW.innerBlurUnits,
  "--text-hover-glow-outer-blur": TEXT_HOVER_GLOW.outerBlurUnits,
  "--text-hover-glow-duration": `${TEXT_HOVER_GLOW.fadeDurationMs}ms`,
  "--contact-letter-message-rows": CONTACT_LETTER.messageRowCount,
  "--contact-letter-send-arrow-width-to-length":
    CONTACT_LETTER.sendArrowWidthToLength,
  "--cover-contact-shadow": `0 ${COVER_CONTACT_SHADOW.offsetYPx}px ${COVER_CONTACT_SHADOW.blurPx}px rgba(${SHADOW_RGB}, ${COVER_CONTACT_SHADOW.opacity})`,
  ...Object.fromEntries(
    Object.entries(FONT_FAMILIES).map(([name, value]) => [
      `--font-${kebabCase(name)}`,
      value,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(FONT_WEIGHTS).map(([name, value]) => [
      `--font-weight-${kebabCase(name)}`,
      value,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(COLORS).map(([name, value]) => [
      `--color-${kebabCase(name)}`,
      value,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(LAYOUT).map(([name, value]) => [
      `--layout-${kebabCase(name)}`,
      value,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(PAGE_LAYOUT_UNITS).map(([name, value]) => [
      `--page-${kebabCase(name)}`,
      value,
    ]),
  ),
};
