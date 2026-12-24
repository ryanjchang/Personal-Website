// Layout distances for the stylesheets, page-unit positions for the page layouts,
// and NOTEBOOK_CSS_VARIABLES, which the notebook applies on its root element.

import { COLORS, SHADOW_RGB } from "./colors";
import { COVER_CONTACT_SHADOW } from "./motion";
import { CONTACT_LETTER, DOODLE_BLACK_FILTER, DOODLE_GRAY_FILTER, FLIP_PHOTO, HOVER_CAPTION, PAPER_STACK_PHOTO, STICKY_BACKGROUND_POSITION, STICKY_BACKGROUND_SIZE } from "./pageArt";
import { COVER_OVERHANG_UNITS, FONT_FAMILIES, FONT_WEIGHTS, PAGE_HEIGHT_UNITS, PAGE_WIDTH_UNITS, PAPER_NOISE } from "./pageGeometry";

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

  // the "Simple mode" link above the front cover (notebook.css)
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
