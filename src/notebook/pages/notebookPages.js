// The notebook's pages, in reading order. Placeholders that mirror the layout
// sketches; real content comes later.
//
// Page indices: 0 = front cover, then pairs (1,2), (3,4)… are spreads
// (left, right), and the last page is the back cover. Pairs (0,1), (2,3)… are the
// front and back of one physical sheet. Page number = index: the front cover is
// page 0 (unlabelled), the inside cover page 1. The inside back cover and back
// cover aren't numbered.
// Coordinates are page units on a PAGE_WIDTH_UNITS × PAGE_HEIGHT_UNITS page.

import { COURSEWORK_COLORS, CLOUD_LABEL, PLAYING_CARD, QUARTER_NOTE, COLORS, LETTER_CIRCLES, FLAG_ARROW, TITLE_CHARACTER_WIDTH_EM, FRONT_COVER_PAGE_NUMBER, HEADING_BANNER, NAMEPLATE, POLE_FLAG, SIDE_FLAG, HANGING_FLAG, PAGE_WIDTH_UNITS, CONNECTOR_PLACEMENT, CONNECTOR_SOURCES, PAGE_LAYOUT_UNITS, COURSEWORK_PREVIEW, CURVED_ARROW_SOURCE, RIBBON_BANNER, SCROLL_BANNER, SEND_LETTER_NOTE_TEXT, EXPAND_CAPTION_TEXT, DETAILS_CAPTION_TEXT, PROFILE_PHOTO_SOURCE, PROFILE_PHOTO_HOVER_CAPTION, TAPE_WIDTH_UNITS, TAPE_LABEL, TEXT_LINE_HEIGHT, WORK_CARD_BORDER, WORK_CARD_GROWN_HEIGHT_UNITS, LETTER_BUNTING, BUBBLE_TITLE, LINE_TITLE, CORNER_BRACKET, WORK_TITLE, DOTS_DIVIDER_SOURCE, PROJECTS_TITLE, MORE_PROJECTS_NOTE_TEXT, MORE_TO_COME_NOTE_TEXT, TICKET, TIMELINE_CAPTION } from "../constants";
import { ABOUT_ME, ACTIVITIES, PROJECTS, COURSEWORK, EDUCATION, SKILL_GROUPS, SOCIAL_LINKS, TODO_LIST, WORK_EXPERIENCE, WORK_INTRO_TEXT, HOBBIES } from "../../content/siteContent";
import { ticketGeometry, stubNudge } from "./ticketShape";


/** A line through the points that leaves each one downward and enters the next from above. */
function swoopPath(points) {
  let pathData = `M${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index++) {
    const previous = points[index - 1];
    const current = points[index];
    // swinging across between stops keeps the line out of the side labels
    const controlReach = (current.y - previous.y) * 0.75;
    pathData += ` C${previous.x} ${previous.y + controlReach}, ${current.x} ${current.y - controlReach}, ${current.x} ${current.y}`;
  }
  return pathData;
}

/**
 * A connector ({ type, variant, placement? } from the data) as image sources plus a
 * position on the photo, or null for none. placement overrides parts of CONNECTOR_PLACEMENT.
 */
function connectorFor(connectorSpec, photoWidth) {
  if (!connectorSpec) return null;
  const placement = { ...CONNECTOR_PLACEMENT[connectorSpec.type], ...connectorSpec.placement };
  return {
    ...CONNECTOR_SOURCES[connectorSpec.type](connectorSpec.variant),
    x: placement.centered ? photoWidth / 2 + placement.x : placement.x,
    y: placement.y,
    width: placement.width,
    height: placement.width * placement.heightRatio,
    rotation: placement.rotation,
  };
}

/**
 * The connectors and hung doodles on a page that stick up over its top edge, placed on the page
 * itself: centre, size and total tilt (the photo's plus the connector's). The
 * sheet draws these again, mirrored, on its other side so they show from there too.
 * Collage photos size themselves once their image loads, so they're left out.
 */
function topOverhangs(items) {
  // doodles hung over the edge themselves (hangingFlag), placed by their own box
  const overhangingDoodles = items
    .filter((item) => item.type === "doodle" && item.isTopOverhang)
    .map(({ src, x, y, width, height, rotation = 0 }) => ({ source: src, centerX: x + width / 2, centerY: y + height / 2, width, height, rotation }));
  const overhangingConnectors = items
    .filter((item) => item.type === "flipPhoto" && item.connector && !item.collageSlot)
    .map(({ connector, x, y, width, height, rotation = 0, isFramed }) => {
      const photoHeight = isFramed === false ? height : height + 2 * PAGE_LAYOUT_UNITS.photoPadding;
      // the connector's centre from the photo's centre, then turned with the photo's tilt
      const offsetX = connector.x + connector.width / 2 - width / 2;
      const offsetY = connector.y + connector.height / 2 - photoHeight / 2;
      const tiltRadians = (rotation * Math.PI) / 180;
      return {
        source: connector.source,
        centerX: x + width / 2 + offsetX * Math.cos(tiltRadians) - offsetY * Math.sin(tiltRadians),
        centerY: y + photoHeight / 2 + offsetX * Math.sin(tiltRadians) + offsetY * Math.cos(tiltRadians),
        width: connector.width,
        height: connector.height,
        rotation: rotation + connector.rotation,
      };
    });
  return [...overhangingConnectors, ...overhangingDoodles].filter((overhang) => overhang.centerY - overhang.height / 2 < 0);
}

/**
 * A doodled border just outside a photo, in page units from the photo's top-left corner.
 * The border file has padding around its frame, so the image starts that far further out.
 */
function borderFor(motif, photoWidth) {
  if (!motif) return null;
  const { gapXUnits, gapYUnits, fileFrameWidth, fileFramePadding } = WORK_CARD_BORDER;
  const frameWidth = photoWidth + 2 * gapXUnits;
  const paddingUnits = fileFramePadding * (frameWidth / fileFrameWidth);
  return { source: WORK_CARD_BORDER.source(motif), x: -gapXUnits - paddingUnits, y: -gapYUnits - paddingUnits, width: frameWidth + 2 * paddingUnits };
}

/**
 * What the back of a timeline entry's flip photo shows. An entry with a
 * backPhotoSource key gets a picture (a placeholder while it's null); one
 * without the key gets none.
 */
const flipCardBack = (activity) => ({
  title: activity.name,
  date: activity.date,
  subtitle: [activity.role, activity.location].filter(Boolean).join(" · "),
  showPicture: "backPhotoSource" in activity,
  photoSource: activity.backPhotoSource,
  links: activity.links,
  bullets: activity.bullets,
  tech: activity.tech,
});

// What the Education timeline writes beside each photo: a one-liner.
const blurbCaption = (activity) => ({ text: activity.blurb, font: TIMELINE_CAPTION.blurbFont, fontSize: TIMELINE_CAPTION.blurbFontSize });

// What the Work timeline writes beside each photo: the role, with its dates on the line below.
const roleAndDateCaption = (job) => ({
  text: job.role,
  font: TIMELINE_CAPTION.roleFont,
  fontSize: TIMELINE_CAPTION.roleFontSize,
  subtext: job.date,
  subtextFont: TIMELINE_CAPTION.dateFont,
  subtextFontSize: TIMELINE_CAPTION.dateFontSize,
});

/**
 * A gray "Click for details" note above and to the right of a timeline's first photo, with a curved
 * arrow from the note's left end down onto the photo's top-right corner. x, y: the note's top-left.
 */
function detailsHint({ x, y }) {
  return [
    { type: "text", text: DETAILS_CAPTION_TEXT, x, y, width: 150, fontSize: 20, font: "textExtraBold", color: COLORS.captionGray, align: "center", rotation: -3 },
    { type: "doodle", src: CURVED_ARROW_SOURCE, x: x - 44, y: y + 8, width: 50, rotation: -30, mirrored: true, gray: true },
  ];
}

/**
 * Photos on a swooping grey line, alternating left and right, each with a black caption on the
 * other side, centred on the photo. captionFor(activity) gives the caption's text item fields.
 * variant: "paperStack" puts the details on a sheet under the photo instead of on its back (see PAPER_STACK_PHOTO).
 */
function photoTimeline(activities, { captionFor, top = 34, rowStep = 120, leftX = 40, rightX = 240, photoWidth = 120, imageHeight = 84, grownHeightUnits, isFramed = true, variant } = {}) {
  const photoHeight = isFramed ? imageHeight + 2 * PAGE_LAYOUT_UNITS.photoPadding : imageHeight;
  const { gapUnits, pageMarginUnits } = TIMELINE_CAPTION;
  const tilts = [-3, 2.5, -2, 3]; // a little hand-placed wobble per photo

  const rows = activities.map((activity, index) => {
    const isLeft = index % 2 === 0;
    const photoX = isLeft ? leftX : rightX;
    const photoY = top + index * rowStep;
    return { activity, index, isLeft, photoX, photoY, centerX: photoX + photoWidth / 2, centerY: photoY + photoHeight / 2 };
  });

  return [
    { type: "path", pathData: swoopPath(rows.map((row) => ({ x: row.centerX, y: row.centerY }))), color: COLORS.captionGray },
    ...rows.flatMap(({ activity, index, isLeft, photoX, photoY, centerY }) => {
      // the caption fills the space between the photo and the page's far edge
      // a paperStack sheet sticks out on the photo's right, so a caption there sits further off
      const rightGapUnits = variant === "paperStack" ? gapUnits + TIMELINE_CAPTION.paperStackExtraGapUnits : gapUnits;
      const captionLeft = isLeft ? photoX + photoWidth + rightGapUnits : pageMarginUnits;
      const captionRight = isLeft ? PAGE_WIDTH_UNITS - pageMarginUnits : photoX - gapUnits;
      return [
        { type: "flipPhoto", src: activity.photoSource, photoFit: activity.photoFit, photoBackground: activity.photoBackground, label: activity.caption, hoverCaption: activity.hoverCaption, back: flipCardBack(activity), grownHeightUnits, isFramed, variant, connector: connectorFor(activity.connector, photoWidth), border: borderFor(activity.border, photoWidth), x: photoX, y: photoY, width: photoWidth, height: imageHeight, rotation: tilts[index % tilts.length] },
        { type: "text", ...captionFor(activity), x: captionLeft, y: centerY, isVerticallyCentered: true, width: captionRight - captionLeft, color: COLORS.timelineCaptionInk, align: isLeft ? "left" : "right" },
      ];
    }),
  ];
}

/**
 * Where each project's ticket goes, per page, top to bottom, by project id. Page units: x, y is the
 * slot's top-left corner (before its tilt). length runs along the ticket and height across it;
 * stubLength is the torn-off stub's share of length. orientation: which end the stub is at
 * ("stubLeft" | "stubRight" across the page, "stubTop" | "stubBottom" down it; see ticketShape.js).
 * Pages 7 and 9: three tickets across, stubs alternating sides. Page 8: two tall tickets, for
 * the narrowest screenshots (so less of their box is background). Page 10: two across.
 */
const TICKET_LAYOUT = {
  // under the PROJECTS bunting, whose flags reach down to about y 140
  7: [
    { projectId: "nu-meal-exchange", x: 20, y: 150, length: 360, height: 106, stubLength: 106, orientation: "stubLeft", rotation: -1.2 },
    { projectId: "flow-board", x: 20, y: 268, length: 360, height: 106, stubLength: 106, orientation: "stubRight", rotation: 0.8 },
    { projectId: "fish-fish-game", x: 20, y: 386, length: 360, height: 106, stubLength: 106, orientation: "stubLeft", rotation: -0.6 },
  ],
  8: [
    { projectId: "ecovision", x: 35, y: 92, length: 330, height: 150, stubLength: 130, orientation: "stubBottom", rotation: 1.2 },
    { projectId: "lstm-stock-predictor", x: 215, y: 127, length: 300, height: 150, stubLength: 130, orientation: "stubTop", rotation: -1 },
  ],
  // no bunting here, so the tickets are taller
  9: [
    { projectId: "jlox-interpreter", x: 20, y: 40, length: 360, height: 130, stubLength: 120, orientation: "stubLeft", rotation: 1 },
    { projectId: "cook-your-books", x: 20, y: 195, length: 360, height: 130, stubLength: 120, orientation: "stubRight", rotation: -0.8 },
    { projectId: "healthy-huskies", x: 20, y: 350, length: 360, height: 130, stubLength: 120, orientation: "stubLeft", rotation: 0.6 },
  ],
  // two across, like page 9's, leaving room for the "Working on more!" note underneath
  10: [
    { projectId: "cs50", x: 20, y: 40, length: 360, height: 130, stubLength: 120, orientation: "stubRight", rotation: -0.8 },
    { projectId: "cs50-ai", x: 20, y: 195, length: 360, height: 130, stubLength: 120, orientation: "stubLeft", rotation: 1 },
  ],
};
// The tickets in reading order: each one's number (from 1) and colour follow its place here.
const TICKET_PROJECT_ORDER = Object.values(TICKET_LAYOUT).flat().map((slot) => slot.projectId);

/** A point turned degrees (clockwise on the page) about a centre. */
function rotatePoint({ x, y }, center, degrees) {
  const radians = (degrees * Math.PI) / 180;
  const offsetX = x - center.x, offsetY = y - center.y;
  return { x: center.x + offsetX * Math.cos(radians) - offsetY * Math.sin(radians), y: center.y + offsetX * Math.sin(radians) + offsetY * Math.cos(radians) };
}

/**
 * The project tickets on one page (TICKET_LAYOUT): each ticket, then its screenshot as a flip
 * photo laid over the ticket's photo box, turned with the ticket, so it opens to the project's
 * details like the other photos.
 */
function projectTickets(pageNumber) {
  const tickets = TICKET_LAYOUT[pageNumber].map((slot) => {
    const project = PROJECTS.find((candidate) => candidate.id === slot.projectId);
    const orderIndex = TICKET_PROJECT_ORDER.indexOf(slot.projectId);
    const geometry = ticketGeometry({ ...slot, seed: orderIndex + 1 });
    return { slot, project, orderIndex, geometry };
  });
  const ticketItems = tickets.map(({ slot, project, orderIndex, geometry }) => ({
    type: "ticket",
    x: slot.x,
    y: slot.y,
    rotation: slot.rotation,
    geometry,
    name: project.title,
    colorName: TICKET.colorOrder[orderIndex % TICKET.colorOrder.length],
    stubTilt: orderIndex % 2 === 0 ? -TICKET.stubTiltDegrees : TICKET.stubTiltDegrees,
    stubNudge: stubNudge(slot.orientation),
  }));
  const photoItems = tickets.map(({ slot, project, geometry }) => {
    const { photoBox } = geometry;
    // the ticket turns about its own centre; the photo turns about its own, so move its centre to match
    const ticketCenter = { x: slot.x + geometry.width / 2, y: slot.y + geometry.height / 2 };
    const photoCenter = rotatePoint({ x: slot.x + photoBox.x + photoBox.width / 2, y: slot.y + photoBox.y + photoBox.height / 2 }, ticketCenter, slot.rotation);
    return {
      type: "flipPhoto",
      src: project.imageSource,
      label: project.title,
      hoverCaption: project.hoverCaption,
      back: flipCardBack({ name: project.title, links: project.links, bullets: project.bullets, tech: project.tech }),
      photoFit: "contain",
      photoBackground: COLORS.ticketPhotoBackground,
      isFramed: false,
      isOnTicket: true,
      x: photoCenter.x - photoBox.width / 2,
      y: photoCenter.y - photoBox.height / 2,
      width: photoBox.width,
      height: photoBox.height,
      rotation: slot.rotation,
    };
  });
  // photos after every ticket, so a lifted photo is never under a neighbour's ticket
  return [...ticketItems, ...photoItems];
}

/**
 * A cloud drawn in pen or pencil (toolName), centred at (centerX, centerY) and width page units
 * across, with the name written in the title font in its middle.
 */
function cloudLabel(name, { centerX, centerY, width, toolName }) {
  const { fileViewBox, fileCloudWidth, fileCloudHeight, fontSizeToCloudHeight } = CLOUD_LABEL;
  const scale = width / fileCloudWidth;
  const cloudHeight = fileCloudHeight * scale;
  const fontSize = Math.round(cloudHeight * fontSizeToCloudHeight); // text items take whole-number sizes
  return [
    // the file's (0, 0) is the cloud's top-left corner; its viewBox starts a margin before that
    { type: "doodle", src: CLOUD_LABEL.source(toolName), x: centerX - width / 2 + fileViewBox.left * scale, y: centerY - cloudHeight / 2 + fileViewBox.top * scale, width: fileViewBox.width * scale },
    { type: "text", text: name, x: centerX - width / 2, y: centerY - (fontSize * TEXT_LINE_HEIGHT) / 2, width, fontSize, font: "title", color: COLORS.textBoxHeading, align: "center" },
  ];
}

/**
 * A playing card (faceName, one of PLAYING_CARD.faces) drawn in pen or pencil (toolName) on a
 * white card, its top-left corner at (x, y) and width page units across, tilted by rotation degrees.
 */
function playingCard({ faceName, x, y, width, rotation = 0, toolName = "pen" }) {
  const { fileViewBox, fileCardWidth } = PLAYING_CARD;
  const scale = width / fileCardWidth;
  // the file's (0, 0) is the card's top-left corner; its viewBox starts a margin before that
  return { type: "doodle", src: PLAYING_CARD.source(faceName, toolName), x: x + fileViewBox.left * scale, y: y + fileViewBox.top * scale, width: fileViewBox.width * scale, rotation };
}

/**
 * A pen or pencil quarter note (toolName), height page units tall, centred on centerX with its
 * stem's top at top, tilted by rotation degrees (positive turns it clockwise).
 */
function quarterNote({ centerX, top, height, rotation = 0, toolName = "pen" }) {
  const { fileViewBox, fileNoteHeight } = QUARTER_NOTE;
  const scale = height / fileNoteHeight;
  const inkWidth = (fileViewBox.width + 2 * fileViewBox.left) * scale; // the drawing, without its margin
  return { type: "doodle", src: QUARTER_NOTE.source(toolName), x: centerX - inkWidth / 2 + fileViewBox.left * scale, y: top + fileViewBox.top * scale, width: fileViewBox.width * scale, rotation };
}

/**
 * A word spelled out one capital per small circle drawn in pen or pencil (toolName), the circles
 * circleDiameter page units across, spread evenly from left to right (the outer circles touching
 * both) along centerY, each joined to the next by a short drawn line: (N)—(A)—(M)—(E).
 */
function letterCircles(word, { left, right, centerY, circleDiameter, toolName = "pen" }) {
  const { fileCircleDiameter, fileCircleMargin, circleVariantCount, fileLinkLengths, fileLinkMargin, fontSizeToDiameter, linkGapUnits } = LETTER_CIRCLES;
  const letters = [...word.toUpperCase()];
  const radius = circleDiameter / 2;
  const scale = circleDiameter / fileCircleDiameter;
  const fontSize = Math.round(circleDiameter * fontSizeToDiameter); // text items take whole-number sizes
  const spacing = letters.length > 1 ? (right - left - circleDiameter) / (letters.length - 1) : 0;
  const centerXs = letters.map((_, index) => (letters.length > 1 ? left + radius + spacing * index : (left + right) / 2));
  const links = centerXs.slice(1).flatMap((nextCenterX, index) => {
    const lineStart = centerXs[index] + radius + linkGapUnits;
    const lineLength = nextCenterX - radius - linkGapUnits - lineStart;
    if (lineLength <= 0) return [];
    // the drawn line nearest this length at the circles' scale, so its stroke is about as thick as theirs
    const fileLength = fileLinkLengths.reduce((best, length) => (Math.abs(length * scale - lineLength) < Math.abs(best * scale - lineLength) ? length : best));
    const linkScale = lineLength / fileLength;
    // the file's (0, 0) is where the line starts; its viewBox starts a margin before and above that
    return [{ type: "doodle", src: LETTER_CIRCLES.linkSource(toolName, fileLength), x: lineStart - fileLinkMargin * linkScale, y: centerY - fileLinkMargin * linkScale, width: (fileLength + 2 * fileLinkMargin) * linkScale }];
  });
  const circles = letters.flatMap((letter, index) => [
    {
      type: "doodle",
      src: LETTER_CIRCLES.circleSource(toolName, index % circleVariantCount),
      x: centerXs[index] - radius - fileCircleMargin * scale,
      y: centerY - radius - fileCircleMargin * scale,
      width: (fileCircleDiameter + 2 * fileCircleMargin) * scale,
    },
    { type: "text", text: letter, x: centerXs[index] - radius, y: centerY - (fontSize * TEXT_LINE_HEIGHT) / 2, width: circleDiameter, fontSize, font: "title", color: COLORS.textBoxHeading, align: "center" },
  ]);
  return [...links, ...circles];
}

/**
 * A title hung on bunting: a drawn line sagging from left to right (its left end at top), with
 * one triangle flag per capital, coloured in turn from LETTER_BUNTING.flagColors, each tilted to follow the line where it hangs. A space
 * leaves an empty stretch of line the width of a flag.
 */
function letterBunting(title, { left, right, top, toolName = "pen" }) {
  const { fileString, fileFlag, flagColors, endInsetUnits, flagGapUnits, fontSizeToFlagWidth, letterDepthShare } = LETTER_BUNTING;
  const characters = [...title.toUpperCase()];
  const stringScale = (right - left) / fileString.length;
  // the line's height on the page at x, and its slope there, from the curve the file was drawn along
  const progressAt = (x) => (x - left) / (right - left);
  const stringYAt = (x) => {
    const progress = progressAt(x);
    return top + stringScale * (fileString.startY + (fileString.endY - fileString.startY) * progress + fileString.sag * 4 * progress * (1 - progress));
  };
  const stringSlopeAt = (x) => (fileString.endY - fileString.startY + fileString.sag * 4 * (1 - 2 * progressAt(x))) / fileString.length;

  const flagWidth = (right - left - 2 * endInsetUnits - flagGapUnits * (characters.length - 1)) / characters.length;
  const flagScale = flagWidth / fileFlag.width;
  const flagFileHeight = fileFlag.depth * (1 + fileFlag.depthJitter) + 2 * fileFlag.margin;
  const fontSize = Math.round(flagWidth * fontSizeToFlagWidth); // text items take whole-number sizes

  const stringItem = {
    type: "doodle",
    src: LETTER_BUNTING.stringSource(toolName),
    x: left - fileString.margin * stringScale,
    y: top + (Math.min(fileString.startY, fileString.endY) - fileString.margin) * stringScale,
    width: (fileString.length + 2 * fileString.margin) * stringScale,
  };
  let flagCount = 0; // flags hung so far, so the colours carry on past a space
  const flagItems = characters.flatMap((character, index) => {
    if (character.trim() === "") return [];
    const colorName = flagColors[flagCount++ % flagColors.length];
    const centerX = left + endInsetUnits + index * (flagWidth + flagGapUnits) + flagWidth / 2;
    const hangX = centerX, hangY = stringYAt(centerX); // the middle of the flag's top edge
    const tiltRadians = Math.atan(stringSlopeAt(centerX));
    // a point straight below the top edge's middle (in the flag's own frame), turned with the flag
    const pointBelow = (distance) => ({ x: hangX - distance * Math.sin(tiltRadians), y: hangY + distance * Math.cos(tiltRadians) });
    const imageCenter = pointBelow((flagFileHeight / 2 - fileFlag.margin) * flagScale);
    const letterCenter = pointBelow(fileFlag.depth * letterDepthShare * flagScale);
    const imageWidth = (fileFlag.width + 2 * fileFlag.margin) * flagScale;
    const rotation = (tiltRadians * 180) / Math.PI;
    return [
      { type: "doodle", src: LETTER_BUNTING.flagSource(toolName, colorName), x: imageCenter.x - imageWidth / 2, y: imageCenter.y - (flagFileHeight * flagScale) / 2, width: imageWidth, rotation },
      { type: "text", text: character, x: letterCenter.x - flagWidth / 2, y: letterCenter.y - (fontSize * TEXT_LINE_HEIGHT) / 2, width: flagWidth, fontSize, font: LETTER_BUNTING.letterFont, color: COLORS.textBoxHeading, align: "center", rotation },
    ];
  });
  return [stringItem, ...flagItems];
}

/**
 * A title in bold capitals, centred at centerX and width page units across, between two rows of
 * small pen or pencil bubbles (toolName), empty and filled in turn, each row as wide as the title:
 *   ○●○●○●○
 *   TITLE
 *   ○●○●○●○
 * top is the top of the upper row.
 */
function bubbleTitle(title, { centerX, top, width, fontSize, toolName = "pen" }) {
  const { fileBubbleDiameter, fileBubbleMargin, bubbleVariantCount, bubbleDiameterUnits, bubbleGapUnits, rowGapUnits, emptyBelowCapitalsShare, font } = BUBBLE_TITLE;
  const scale = bubbleDiameterUnits / fileBubbleDiameter;
  const imageWidth = (fileBubbleDiameter + 2 * fileBubbleMargin) * scale;
  const bubbleStep = bubbleDiameterUnits + bubbleGapUnits;
  const bubbleCount = Math.floor((width + bubbleGapUnits) / bubbleStep);
  const rowLeft = centerX - (bubbleCount * bubbleStep - bubbleGapUnits) / 2;
  const textHeight = fontSize * TEXT_LINE_HEIGHT;
  const textTop = top + bubbleDiameterUnits + rowGapUnits;
  const bottomRowTop = textTop + textHeight - fontSize * emptyBelowCapitalsShare + rowGapUnits;
  // both rows start with an empty bubble, like the reference; variants step on so neighbours differ
  const bubbleRow = (rowTop, rowIndex) =>
    Array.from({ length: bubbleCount }, (_, index) => ({
      type: "doodle",
      src: BUBBLE_TITLE.bubbleSource(toolName, index % 2 === 0 ? "empty" : "filled", (index + rowIndex) % bubbleVariantCount),
      x: rowLeft + index * bubbleStep - fileBubbleMargin * scale,
      y: rowTop - fileBubbleMargin * scale,
      width: imageWidth,
    }));
  return [
    ...bubbleRow(top, 0),
    { type: "text", text: title.toUpperCase(), x: centerX - width / 2, y: textTop, width, fontSize, font, color: COLORS.textBoxHeading, align: "center" },
    ...bubbleRow(bottomRowTop, 1),
  ];
}

/**
 * A title in bold capitals, centred at centerX and width page units across, between two
 * hand-drawn pen or pencil lines (toolName), each as wide as the title:
 *   ───────
 *   TITLE
 *   ───────
 * top is the upper line.
 */
function lineTitle(title, { centerX, top, width, fontSize, toolName = "pen" }) {
  const { fileLineLength, rowGapUnits, emptyBelowCapitalsShare, font } = LINE_TITLE;
  const { fileLinkMargin } = LETTER_CIRCLES;
  const scale = width / fileLineLength;
  const left = centerX - width / 2;
  const textTop = top + rowGapUnits;
  const bottomLineY = textTop + fontSize * TEXT_LINE_HEIGHT - fontSize * emptyBelowCapitalsShare + rowGapUnits;
  // the line file is drawn from (0, 0) to (length, 0) with the margin all round
  const drawnLine = (lineY) => ({
    type: "doodle",
    src: LETTER_CIRCLES.linkSource(toolName, fileLineLength),
    x: left - fileLinkMargin * scale,
    y: lineY - fileLinkMargin * scale,
    width: (fileLineLength + 2 * fileLinkMargin) * scale,
  });
  return [
    drawnLine(top),
    { type: "text", text: title.toUpperCase(), x: left, y: textTop, width, fontSize, font, color: COLORS.textBoxHeading, align: "center" },
    drawnLine(bottomLineY),
  ];
}

/**
 * Drawn corner brackets marking off a block of text: ┌ just outside its top-left corner and the
 * same kind of drawing turned round ┘ just outside its bottom-right. The box is the text's own.
 */
function cornerBrackets({ x, y, width, height, toolName = "pen" }) {
  const { fileArmLength, fileArmJitter, fileOvershoot, fileMargin, armUnits, insetUnits } = CORNER_BRACKET;
  const scale = armUnits / fileArmLength;
  // the file's viewBox starts overshoot + margin before the corner on both axes and is square
  const fileLead = fileOvershoot + fileMargin;
  const imageSize = (fileArmLength * (1 + fileArmJitter) + fileOvershoot + 2 * fileMargin) * scale;
  const cornerLeft = x - insetUnits, cornerTop = y - insetUnits;
  const cornerRight = x + width + insetUnits, cornerBottom = y + height + insetUnits;
  // turned half round about its centre, the corner ends up as far past the centre as it was before it
  const centerToCorner = imageSize / 2 - fileLead * scale;
  return [
    { type: "doodle", src: CORNER_BRACKET.source(toolName, 0), x: cornerLeft - fileLead * scale, y: cornerTop - fileLead * scale, width: imageSize },
    { type: "doodle", src: CORNER_BRACKET.source(toolName, 1), x: cornerRight - centerToCorner - imageSize / 2, y: cornerBottom - centerToCorner - imageSize / 2, width: imageSize, rotation: 180 },
  ];
}

/**
 * A pen or pencil arrow (toolName) from left to right across the page with its shaft at shaftY,
 * pointing "right" or "left", and a paper pennant (color, flagWidth wide) hanging from it with
 * its centre at flagCenterX and the name written on it. Long names are shrunk to fit the flag.
 */
function flagArrow(name, { left, right, shaftY, direction, flagCenterX, flagWidth, color, toolName }) {
  const { arrowFile, pennantFile, nameFontSize, nameSidePaddingUnits, titleCharacterWidthEm } = FLAG_ARROW;
  const arrowWidth = right - left;
  const arrowScale = arrowWidth / arrowFile.width;
  const pennantScale = flagWidth / pennantFile.flagWidth;
  // the sleeve, the flag's folded-over top, is centred on the shaft
  const flagTop = shaftY - (pennantFile.sleeveHeight / 2) * pennantScale;
  const flagLeft = flagCenterX - flagWidth / 2;
  // the name sits in the middle of the flag between the sleeve and the top of the notch
  const writingTop = flagTop + pennantFile.sleeveHeight * pennantScale;
  const writingBottom = flagTop + (pennantFile.flagHeight - pennantFile.notchDepth) * pennantScale;
  const writingWidth = flagWidth - 2 * nameSidePaddingUnits;
  const fontSize = Math.floor(Math.min(nameFontSize, writingWidth / (name.length * titleCharacterWidthEm))); // text items take whole-number sizes
  return [
    { type: "doodle", src: FLAG_ARROW.arrowSource(toolName), x: left, y: shaftY - arrowFile.shaftY * arrowScale, width: arrowWidth, mirrored: direction === "left" },
    { type: "doodle", src: FLAG_ARROW.pennantSource(color), x: flagLeft + pennantFile.left * pennantScale, y: flagTop + pennantFile.top * pennantScale, width: pennantFile.width * pennantScale },
    {
      type: "text",
      text: name,
      x: flagLeft + nameSidePaddingUnits,
      y: (writingTop + writingBottom) / 2 - (fontSize * TEXT_LINE_HEIGHT) / 2,
      width: writingWidth,
      fontSize,
      font: "title",
      color: COLORS.textBoxHeading,
      align: "center",
    },
  ];
}

/**
 * A tall paper flag (color, flagWidth wide, four times as tall) hung over the page's top edge with
 * its left side at x = left: its darker folded-over top shows above the page. The name is written
 * down the flag, turned to read top to bottom. Long names are shrunk to fit.
 */
function hangingFlag(name, { left, flagWidth, color }) {
  const { flagFile, maxFoldAbovePageUnits, nameFontSizeToFlagWidth, nameEndPaddingShare } = HANGING_FLAG;
  const flagScale = flagWidth / flagFile.flagWidth;
  // the fold sits above the page's top edge (y = 0), but never higher than the cover's border
  const flagTop = -Math.min(flagFile.foldHeight * flagScale, maxFoldAbovePageUnits);
  // the name runs down the middle of the flag, from under the fold to the top of the notch
  const writingCenterX = left + flagWidth / 2;
  const writingTop = flagTop + flagFile.foldHeight * flagScale;
  const writingLength = (flagFile.flagHeight - flagFile.foldHeight - flagFile.notchDepth) * flagScale;
  const writingCenterY = writingTop + writingLength / 2;
  const paddedWritingLength = writingLength * (1 - 2 * nameEndPaddingShare);
  const fontSize = Math.floor(Math.min(flagWidth * nameFontSizeToFlagWidth, paddedWritingLength / (name.length * TITLE_CHARACTER_WIDTH_EM))); // text items take whole-number sizes
  return [
    {
      type: "doodle",
      src: HANGING_FLAG.flagSource(color),
      x: left + flagFile.left * flagScale,
      y: flagTop + flagFile.top * flagScale,
      width: flagFile.width * flagScale,
      height: flagFile.height * flagScale, // for topOverhangs; the image sizes itself from its width
      isTopOverhang: true,
    },
    {
      // a page item turns about its own centre, so the box is centred on the writing area before it's turned
      type: "text",
      text: name,
      x: writingCenterX - writingLength / 2,
      y: writingCenterY - (fontSize * TEXT_LINE_HEIGHT) / 2,
      width: writingLength,
      fontSize,
      font: "title",
      color: COLORS.textBoxHeading,
      align: "center",
      rotation: 90,
    },
  ];
}

/**
 * A pen or pencil pole (toolName) standing at x = left, from the top of its knob at top down
 * height, with a wide paper flag (color, flagWidth wide) flying to the right from just under the
 * knob and the name written across it. Long names are shrunk to fit.
 */
function sideFlag(name, { left, top, height, flagWidth, color, toolName }) {
  const { poleFile, flagTopBelowKnob, titleCharacterWidthEm } = POLE_FLAG;
  const { flagFile, nameFontSizeToFlagHeight, nameSidePaddingShare } = SIDE_FLAG;
  const poleScale = height / (poleFile.knobRadius + poleFile.poleLength);
  const flagScale = flagWidth / flagFile.flagWidth;
  // pole-file y → page y: the knob's top (y = -knobRadius) sits at top
  const poleY = (fileY) => top + (fileY + poleFile.knobRadius) * poleScale;
  // the sleeve, the flag's left strip, is centred on the pole
  const flagLeft = left - (flagFile.sleeveWidth / 2) * flagScale;
  const flagTop = poleY(poleFile.knobRadius + flagTopBelowKnob);
  // the name sits across the middle of the flag, between the sleeve and the tip of the notch
  const writingLeft = flagLeft + flagFile.sleeveWidth * flagScale;
  const writingRight = flagLeft + (flagFile.flagWidth - flagFile.notchDepth) * flagScale;
  const writingWidth = (writingRight - writingLeft) * (1 - 2 * nameSidePaddingShare);
  const writingCenterY = flagTop + (flagFile.flagHeight / 2) * flagScale;
  const fontSize = Math.floor(Math.min(flagFile.flagHeight * flagScale * nameFontSizeToFlagHeight, writingWidth / (name.length * titleCharacterWidthEm))); // text items take whole-number sizes
  return [
    { type: "doodle", src: POLE_FLAG.poleSource(toolName), x: left + poleFile.left * poleScale, y: poleY(poleFile.top), width: poleFile.width * poleScale },
    { type: "doodle", src: SIDE_FLAG.flagSource(color), x: flagLeft + flagFile.left * flagScale, y: flagTop + flagFile.top * flagScale, width: flagFile.width * flagScale },
    {
      type: "text",
      text: name,
      x: (writingLeft + writingRight) / 2 - writingWidth / 2,
      y: writingCenterY - (fontSize * TEXT_LINE_HEIGHT) / 2,
      width: writingWidth,
      fontSize,
      font: "title",
      color: COLORS.textBoxHeading,
      align: "center",
    },
  ];
}

/**
 * A framed photo of a picture, sized by its image: x and y are its frame's top-left corner, and
 * imageWidth × imageHeight the picture inside the frame (best kept near the picture's own shape,
 * since it's cropped to fill). picture is a HOBBIES picture ({ source, hoverCaption }); null
 * shows a grey placeholder until the picture comes.
 * It glows on hover (and shows its hover caption) and enlarges to the middle of the page on click.
 */
const framedPhoto = (picture, x, y, imageWidth, imageHeight, rotation = 0) =>
  ({ type: "photo", src: picture?.source, hoverCaption: picture?.hoverCaption, x, y, width: imageWidth + 2 * PAGE_LAYOUT_UNITS.photoPadding, height: imageHeight, rotation, isExpandable: true });

// The Hobbies spread, laid out after the sketch. Left page: drawings around a heading banner, two
// wide ones on top, two down the left and a tall one on the right under an arrow note naming them. Right
// page: basketball under a flag arrow pointing right, then tennis under one pointing left.
const HOBBIES_LEFT_PAGE = [
  ...headingBanner("Hobbies", { centerX: 200, top: 12, width: 310, toolName: "pen", fontSizeToBandHeight: 0.86 }),
  framedPhoto(HOBBIES.drawing.pictures.car, 24, 84, 160, 120, -2),
  framedPhoto(HOBBIES.drawing.pictures.birds, 214, 84, 144, 120, 1.5),
  // the lighthouse overlaps the knight's lower corner, drawn on top of it
  framedPhoto(HOBBIES.drawing.pictures.knight, 16, 228, 120, 148, -1),
  framedPhoto(HOBBIES.drawing.pictures.lighthouse, 80, 324, 124, 165, 1.5),
  framedPhoto(HOBBIES.drawing.pictures.flower, 226, 306, 146, 177, 2),
  { type: "arrowNote", text: HOBBIES.drawing.name, color: "blue", x: 195, y: 239, width: 180, rotation: 1 },
];
const HOBBIES_RIGHT_PAGE = [
  // basketball: the team photo under the flag, the tall one on the right
  framedPhoto(HOBBIES.basketball.pictures.intramuralTeam, 28, 118, 176, 132, -1.5),
  framedPhoto(HOBBIES.basketball.pictures.vsSean, 262, 50, 108, 180, 2),
  // tennis: the junior team photo overlaps the seniors' lower edge; the tall one sits under the flag
  framedPhoto(HOBBIES.tennis.pictures.seniors, 20, 290, 150, 112, 1.5),
  framedPhoto(HOBBIES.tennis.pictures.juniorTeamPhoto, 64, 396, 144, 96, -2),
  framedPhoto(HOBBIES.tennis.pictures.intramuralChampions, 250, 344, 120, 150, 1.5),
  // after the photos, so each arrow and its flag lie on top
  ...flagArrow(HOBBIES.basketball.name, { left: 10, right: 280, shaftY: 38, direction: "right", flagCenterX: 108, flagWidth: 80, color: "citron", toolName: "pen" }),
  ...flagArrow(HOBBIES.tennis.name, { left: 150, right: 392, shaftY: 268, direction: "left", flagCenterX: 300, flagWidth: 72, color: "pink", toolName: "pen" }),
];

// Page 13, Travel: a flag planted on a pole as the heading, two square photos down the left under
// it, a tall photo on the right, and two wide photos along the bottom, the second overlapping the first.
const TRAVEL_PAGE = [
  framedPhoto(HOBBIES.travel.pictures.hawaiiTurtle, 44, 150, 92, 92, -2),
  framedPhoto(HOBBIES.travel.pictures.maineWaterfall, 64, 254, 92, 92, 1.5),
  framedPhoto(HOBBIES.travel.pictures.spainSagradaFamilia, 184, 40, 156, 208, 2),
  framedPhoto(HOBBIES.travel.pictures.sanDiegoSunset, 24, 362, 156, 116, -1.5),
  framedPhoto(HOBBIES.travel.pictures.romeColosseum, 180, 340, 156, 116, 2),
  ...sideFlag(HOBBIES.travel.name, { left: 28, top: 40, height: 120, flagWidth: 130, color: "mint", toolName: "pen" }),
];
// The flag hung over the top of page 14 also shows on page 15, the back of the same sheet, in the
// same spot seen from behind: mirrored left to right, with a different hobby written on each side.
// Far enough from the spine that on page 15 it clears the notebook's paper clip.
const HOBBIES_HANGING_FLAG = { left: 96, flagWidth: 60, color: "blue" };
const HOBBIES_HANGING_FLAG_BACK = { ...HOBBIES_HANGING_FLAG, left: PAGE_WIDTH_UNITS - HOBBIES_HANGING_FLAG.left - HOBBIES_HANGING_FLAG.flagWidth };
/**
 * A strip of yellow tape width page units wide with text written across it, centred on
 * (centerX, centerY) and tilted by rotation degrees; the text tilts with the tape.
 */
function tapeLabel(text, { centerX, centerY, width, rotation = 0 }) {
  const { height, font, fontSize } = TAPE_LABEL;
  const left = centerX - width / 2;
  return [
    { type: "tape", x: left, y: centerY - height / 2, width, height, rotation, color: COLORS.tape },
    { type: "text", text, x: left, y: centerY - (fontSize * TEXT_LINE_HEIGHT) / 2, width, fontSize, font, color: COLORS.textBoxHeading, align: "center", rotation },
  ];
}

// Page 14: Gym on the hanging flag beside its photo; below, two drawn cards fanned out like a hand,
// the five of diamonds under and to the left of the ace (the pair reaches down to about y 456),
// with "Magic Tricks" on a strip of tape below them, its right end tucked under the five's corner.
// Later items lie on top, so the tape comes first.
const GYM_AND_MAGIC_PAGE = [
  ...hangingFlag(HOBBIES.gym.name, HOBBIES_HANGING_FLAG),
  framedPhoto(HOBBIES.gym.pictures.muscleUp, 196, 30, 124, 196, 1.5),
  ...tapeLabel(HOBBIES.magic.tapeLabel, { centerX: 108, centerY: 445, width: 164, rotation: -2 }),
  playingCard({ faceName: PLAYING_CARD.faces.fiveOfDiamonds, x: 156, y: 274, width: 120, rotation: -18, toolName: "pen" }),
  playingCard({ faceName: PLAYING_CARD.faces.aceOfDiamonds, x: 216, y: 262, width: 120, rotation: -6, toolName: "pen" }), // after the five, so it lies on top
];
// Page 15, the back of page 14: Violin on the back of the hanging flag, with a quarter note beside it,
// next to a photo; below, Guitar in lettered circles over a wide photo.
const VIOLIN_AND_GUITAR_PAGE = [
  framedPhoto(HOBBIES.violin.pictures.violin, 28, 30, 180, 190, -1.5),
  ...hangingFlag(HOBBIES.violin.name, HOBBIES_HANGING_FLAG_BACK), // the back of page 14's Gym flag
  // right of the flag, halfway to the page's edge, level with the name written down it
  quarterNote({ centerX: HOBBIES_HANGING_FLAG_BACK.left + HOBBIES_HANGING_FLAG_BACK.flagWidth + 50, top: 98, height: 36, rotation: 5, toolName: "pen" }),
  ...letterCircles(HOBBIES.guitar.name, { left: 56, right: 356, centerY: 300, circleDiameter: 26, toolName: "pen" }),
  framedPhoto(HOBBIES.guitar.pictures.guitar, 42, 330, 300, 162, 1),
];
// Page 16, Game: the scroll banner across the top; under it a wide photo then a square one; below
// those, two squares stacked on the left beside a tall photo.
const GAME_PAGE = [
  ...scrollBanner(HOBBIES.game.name, { centerX: 200, top: 10, width: 360, toolName: "pen" }),
  framedPhoto(HOBBIES.game.pictures.clashOfClans, 16, 126, 196, 126, -1.5),
  framedPhoto(HOBBIES.game.pictures.rocketLeague, 244, 126, 126, 126, 2),
  framedPhoto(HOBBIES.game.pictures.valorant, 56, 284, 96, 96, -2),
  framedPhoto(HOBBIES.game.pictures.minecraft, 68, 392, 96, 96, 1.5),
  framedPhoto(HOBBIES.game.pictures.terraria, 204, 280, 140, 210, 1.5),
];

/**
 * A folded ribbon drawn in pen or pencil (toolName), centred at centerX, its top edge at top, width page units across
 * (tails included), with the heading written in the title font across the front band.
 */
function headingBanner(heading, { centerX, top, width, toolName, color, fontSizeToBandHeight: fontSizeToBandHeightOverride }, bannerArt = HEADING_BANNER) {
  // bannerArt: which banner file and its numbers (HEADING_BANNER, the drawn folded ribbon, picked by
  // toolName; or another banner with the same fields, picked by color). For text that follows a
  // waving ribbon, use ribbonHeading instead. fontSizeToBandHeight, if given, writes the heading
  // larger or smaller on the band than the banner's own ratio.
  const { fileViewBox, fileBandLength, fileBandHeight } = bannerArt;
  const fontSizeToBandHeight = fontSizeToBandHeightOverride ?? bannerArt.fontSizeToBandHeight;
  const scale = width / fileViewBox.width;
  const bannerLeft = centerX - width / 2;
  const bandLeft = bannerLeft - fileViewBox.left * scale;
  const bandTop = top - fileViewBox.top * scale;
  const bandHeight = fileBandHeight * scale;
  const fontSize = Math.round(bandHeight * fontSizeToBandHeight); // text items take whole-number sizes
  return [
    { type: "doodle", src: bannerArt.source(toolName ?? color), x: bannerLeft, y: top, width },
    {
      type: "text",
      text: heading,
      x: bandLeft,
      y: bandTop + (bandHeight - fontSize * TEXT_LINE_HEIGHT) / 2, // the line box centred on the band
      width: fileBandLength * scale,
      fontSize,
      font: "title",
      color: COLORS.textBoxHeading,
      align: "center",
    },
  ];
}

/**
 * A name on the pen or pencil scroll banner (SCROLL_BANNER, picked by toolName): the image is
 * width wide, centred at centerX with its top at top, and the name is written between the
 * spirals, above the swoosh.
 */
function scrollBanner(name, { centerX, top, width, toolName }) {
  const { fileViewBox, fileLabel, fileFontSize } = SCROLL_BANNER;
  const scale = width / fileViewBox.width;
  const bannerLeft = centerX - width / 2;
  const fontSize = Math.round(fileFontSize * scale); // text items take whole-number sizes
  const labelCenterY = top + (fileLabel.centerY - fileViewBox.top) * scale;
  return [
    { type: "doodle", src: SCROLL_BANNER.source(toolName), x: bannerLeft, y: top, width },
    {
      type: "text",
      text: name,
      x: bannerLeft + (fileLabel.left - fileViewBox.left) * scale,
      y: labelCenterY - (fontSize * TEXT_LINE_HEIGHT) / 2,
      width: fileLabel.width * scale,
      fontSize,
      font: "title",
      color: COLORS.textBoxHeading,
      align: "center",
    },
  ];
}

/** A heading on the waving ribbon (RIBBON_BANNER), centred at centerX with its image's top at top, written along the wave. */
function ribbonHeading(heading, { centerX, top, width, color }) {
  const { fileViewBox, fileBandLength, fileBandHeight, fileWaveAmplitude, fileWaves, centrelineSamples, fontSizeToBandHeight } = RIBBON_BANNER;
  const centrelinePoints = Array.from({ length: centrelineSamples + 1 }, (_, index) => {
    const x = (fileBandLength * index) / centrelineSamples;
    const y = fileBandHeight / 2 + fileWaveAmplitude * Math.sin((2 * Math.PI * fileWaves * x) / fileBandLength);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return {
    type: "curvedBanner",
    text: heading,
    source: RIBBON_BANNER.source(color),
    fileViewBox,
    centrelinePath: `M ${centrelinePoints.join(" L ")}`,
    fileFontSize: fileBandHeight * fontSizeToBandHeight,
    x: centerX - width / 2,
    y: top,
    width,
  };
}

/**
 * One subject's coursework: a card with the subject on a coloured tab, its first few courses
 * as a bulleted list, and an arrow when there are more than that ("and more!" beside it
 * if the subject is marked showsMoreLabel). Like other expandable text boxes, it lifts with a
 * glow and shadow on hover and grows to the middle of the page on click, where it lists every
 * course (openContent) in a wider box as tall as the list.
 */
function courseworkBox(subject, { x, y, width, height, rotation }) {
  const { courseCount, moreLabel, openLayoutWidthUnits } = COURSEWORK_PREVIEW;
  const checklistOf = (courses) => courses.map((course) => ({ text: course, done: false }));
  return textBox(subject.label, null, x, y, width, height, rotation, {
    isExpandable: true,
    headingColor: COURSEWORK_COLORS[subject.id],
    checklist: checklistOf(subject.courses.slice(0, courseCount)),
    isCompactChecklist: true,
    isBulletedList: true,
    highlightsRowOnHover: true,
    hasMoreArrow: subject.courses.length > courseCount,
    moreLabel: subject.showsMoreLabel ? moreLabel : null,
    openContent: { width: openLayoutWidthUnits, checklist: checklistOf(subject.courses), hasMoreArrow: false },
  });
}

/**
 * A hand-drawn pen or pencil line (toolName) length page units long, centred at centerX with its
 * stroke at lineY, tilted by rotation degrees: the drawn link line (LETTER_CIRCLES) whose file length
 * is closest, scaled to fit. The line file runs from (0, 0) to (fileLength, 0) with fileLinkMargin all round.
 */
function drawnUnderline({ centerX, lineY, length, toolName = "pen", rotation = 0 }) {
  const { fileLinkLengths, fileLinkMargin, linkSource } = LETTER_CIRCLES;
  const fileLength = fileLinkLengths.reduce((closest, candidate) => (Math.abs(candidate - length) < Math.abs(closest - length) ? candidate : closest));
  const scale = length / fileLength;
  return {
    type: "doodle",
    src: linkSource(toolName, fileLength),
    x: centerX - length / 2 - fileLinkMargin * scale,
    y: lineY - fileLinkMargin * scale,
    width: (fileLength + 2 * fileLinkMargin) * scale,
    rotation,
  };
}

const tape = (x, y, rotation) => ({ type: "tape", x, y, width: TAPE_WIDTH_UNITS, rotation, color: COLORS.tape });
const textBox = (heading, text, x, y, width, height, rotation = 0, extra = {}) => ({ type: "textBox", heading, text, x, y, width, height, rotation, ...extra });

const pageList = [
  // 0 — page 0: front cover (unlabelled)
  { kind: "cover", items: [{ type: "text", text: "Ryan Chang", x: 150, y: 22, width: 230, fontSize: 34, font: "title", color: COLORS.coverTitle, rotation: -3, align: "right" }] },

  // 1 — page 1: inside cover (Home)
  {
    kind: "inside",
    items: [
      { type: "nameplate", heading: NAMEPLATE.heading, ownerName: NAMEPLATE.ownerName, links: SOCIAL_LINKS, x: 50, y: 110, width: 300 },
      // the email is on the nameplate's third line (y ≈ 342) and the last rule ends at y ≈ 376;
      // the note sits below the rules and the arrow curls up-left from it to the email
      { type: "doodle", src: CURVED_ARROW_SOURCE, x: 170, y: 335, width: 80, rotation: 40, mirrored: true, gray: true },
      { type: "text", text: SEND_LETTER_NOTE_TEXT, x: 155, y: 384, width: 170, fontSize: 26, font: "textExtraBold", color: COLORS.captionGray, align: "center", rotation: -4 },
    ],
  },

  // 2 — page 2: About me
  {
    kind: "plain",
    items: [
      { type: "photo", src: PROFILE_PHOTO_SOURCE, hoverCaption: PROFILE_PHOTO_HOVER_CAPTION, x: 28, y: 50, width: 136, height: 134, rotation: -3, isExpandable: true },
      tape(60, 40, 5),
      // narrow, so each group's name sits above its skills; a group darkens under the pointer; click to enlarge.
      // No heading, to leave room for the skills; the caption and arrow under the photo name it instead.
      textBox(null, null, 182, 36, 196, 230, 2, { label: "Skills", rows: SKILL_GROUPS, isStacked: true, highlightsRowOnHover: true, isExpandable: true }),
      // the caption sits under the photo (whose frame ends at y ≈ 222); one arrow rises from beside it up onto the
      // photo's bottom-left, the other dips under, then rises right onto the Skills box's bottom-left corner
      { type: "text", text: EXPAND_CAPTION_TEXT, x: 38, y: 230, width: 100, fontSize: 20, font: "textExtraBold", color: COLORS.captionGray, align: "center", rotation: -4 },
      { type: "doodle", src: CURVED_ARROW_SOURCE, x: 14, y: 230, width: 58, rotation: -100, gray: true },
      { type: "doodle", src: CURVED_ARROW_SOURCE, x: 115, y: 260, width: 60, rotation: -15, flippedVertically: true, gray: true },
      textBox(ABOUT_ME.heading, ABOUT_ME.text, 30, 284, 340, 208, -1, { headingFontSize: PAGE_LAYOUT_UNITS.aboutMeHeadingFontSize, glowsTextOnHover: true, isExpandable: true }),
    ],
  },

  // 3 — page 3: Education (layout from paint/Education.paint)
  {
    kind: "plain",
    items: [
      // the school's name on a rounded paper card (x 80 to 320, y 34 to 136), one word a line,
      // pinned up by a red pushpin in the middle of its top edge
      textBox(null, null, 80, 34, 240, 102, -1, { isRounded: true }),
      { type: "text", text: EDUCATION.schoolLines, x: 80, y: 44, width: 240, fontSize: 34, font: "textExtraBold", color: COLORS.textBoxHeading, align: "center", rotation: -1 },
      // a black pen underline under each word, a little wider than it ("Northeastern" ≈ 150, "University" ≈ 116 wide)
      drawnUnderline({ centerX: 198, lineY: 81, length: 160, rotation: -1 }),
      drawnUnderline({ centerX: 199, lineY: 120, length: 124, rotation: -1 }),
      { type: "doodle", src: CONNECTOR_SOURCES.pushpin().source, x: 200 + CONNECTOR_PLACEMENT.pushpin.x, y: 34 + CONNECTOR_PLACEMENT.pushpin.y, width: CONNECTOR_PLACEMENT.pushpin.width },
      // degree, graduation, honors college and GPA on paper strips in a 2 × 2 grid under the card:
      // the long lines on the left column (228 wide), the short ones on the right (132 wide), 8 apart,
      // with 16 to each page side; rows 30 tall, 6 apart, from y 160 to 226
      { type: "stripNote", text: EDUCATION.stripDegree, color: "periwinkle", x: 16, y: 160, width: 228, height: 30, rotation: -0.75 },
      { type: "stripNote", text: EDUCATION.graduation, color: "blush", x: 252, y: 160, width: 132, height: 30, rotation: 0.5 },
      { type: "stripNote", text: EDUCATION.honors, color: "gray", x: 16, y: 196, width: 228, height: 30, rotation: 0.5 },
      { type: "stripNote", text: EDUCATION.stripGpa, color: "sage", x: 252, y: 196, width: 132, height: 30, rotation: -0.75 },
      // a gray pencil line across the page at y 246 sets the coursework off from the strips above
      // (the line file runs from (0, 0) to (length, 0) with fileLinkMargin all round)
      { type: "doodle", src: LETTER_CIRCLES.linkSource("pencil", 320), x: 40 - LETTER_CIRCLES.fileLinkMargin, y: 246 - LETTER_CIRCLES.fileLinkMargin, width: 320 + 2 * LETTER_CIRCLES.fileLinkMargin, gray: true },
      courseworkBox(COURSEWORK[0], { x: 18, y: 266, width: 176, height: 226, rotation: -1.5 }),
      courseworkBox(COURSEWORK[1], { x: 206, y: 266, width: 176, height: 226, rotation: 1.5 }),
    ],
  },

  // 4 — page 4: Education timeline
  { kind: "plain", items: [...photoTimeline(ACTIVITIES, { captionFor: blurbCaption, variant: "paperStack" }), ...detailsHint({ x: 200, y: 16 })] },

  // 5 — page 5: Work (layout from paint/work.paint): the title between two drawn lines, a few lines
  // about work marked off by pen corner brackets, a dotted divider, and the to-do list at the bottom
  {
    kind: "plain",
    items: [
      ...lineTitle(WORK_TITLE, { centerX: 200, top: 46, width: 300, fontSize: 46, toolName: "pen" }),
      ...cornerBrackets({ x: 52, y: 142, width: 296, height: 104, toolName: "pen" }),
      { type: "text", text: WORK_INTRO_TEXT, x: 52, y: 142, width: 296, fontSize: 24, font: "textExtraBold", color: COLORS.textBoxBody, rotation: -1 },
      { type: "doodle", src: DOTS_DIVIDER_SOURCE, x: 50, y: 278, width: 300 },
      textBox("To do", null, 40, 352, 320, 140, -1, { checklist: TODO_LIST, highlightsRowOnHover: true, headingFontSize: PAGE_LAYOUT_UNITS.todoHeadingFontSize, headingFont: "textExtraBold" }),
    ],
  },

  // 6 — page 6: Work timeline
  { kind: "plain", items: [...photoTimeline(WORK_EXPERIENCE, { top: 18, rowStep: 94, imageHeight: 96, grownHeightUnits: WORK_CARD_GROWN_HEIGHT_UNITS, captionFor: roleAndDateCaption, variant: "paperStack" }), ...detailsHint({ x: 200, y: 12 })] },

  // 7 — page 7: Projects: the title on bunting across the top, then three project tickets
  { kind: "plain", items: [...letterBunting(PROJECTS_TITLE, { left: 8, right: 392, top: 14, toolName: "pen" }), ...projectTickets(7)] },

  // 8 — page 8: two tall project tickets
  { kind: "plain", items: projectTickets(8) },

  // 9 — page 9: three more project tickets
  { kind: "plain", items: projectTickets(9) },

  // 10 — page 10: the last two tickets, and a note that more are coming (also keeps Hobbies on a left-hand page)
  {
    kind: "plain",
    items: [
      ...projectTickets(10),
      { type: "text", text: MORE_PROJECTS_NOTE_TEXT, x: 50, y: 375, width: 300, fontSize: 30, font: "textExtraBold", color: COLORS.captionGray, align: "center", rotation: -3 },
    ],
  },

  // 11 — page 11: Hobbies
  { kind: "plain", items: HOBBIES_LEFT_PAGE },
  // 12 — page 12: more hobbies
  { kind: "plain", items: HOBBIES_RIGHT_PAGE },
  // 13 — page 13: Travel
  { kind: "plain", items: TRAVEL_PAGE },
  // 14 — page 14: Gym and Magic
  { kind: "plain", items: GYM_AND_MAGIC_PAGE },
  // 15 — page 15: Violin (on the back of page 14's hanging flag) and Guitar
  { kind: "plain", items: VIOLIN_AND_GUITAR_PAGE },
  // Game page and its blank back are commented out for now; restore both together so the page
  // count stays even and the book still closes on its back cover.
  // // 16 — page 16: Game
  // { kind: "plain", items: GAME_PAGE },
  // // 17 — page 17: blank, the back of Game's sheet (also keeps the page count even, so the book
  // // closes on its back cover)
  // { kind: "plain", items: [] },
  // 16 — page 16: inside back cover, with a note that more is on the way
  {
    kind: "inside",
    items: [{ type: "text", text: MORE_TO_COME_NOTE_TEXT, x: 50, y: 236, width: 300, fontSize: 40, font: "textExtraBold", color: COLORS.captionGray, align: "center", rotation: -3 }],
  },
  // 17 — back cover
  { kind: "backcover", items: [] },
];

const LAST_NUMBERED_PAGE_INDEX = pageList.length - 2; // the inside back cover is numbered; the back cover isn't

export const pages = pageList.map((page, index) => {
  const isNumbered = index <= LAST_NUMBERED_PAGE_INDEX;
  return {
    ...page,
    index,
    side: index % 2 === 0 ? "right" : "left",
    pageNumber: isNumbered ? index : null,
    showPageNumber: isNumbered && index !== FRONT_COVER_PAGE_NUMBER, // the front cover is page 0 but carries no label
    topOverhangs: topOverhangs(page.items),
  };
});

/** The highest page number (the front cover, page 0, isn't counted). */
export const PAGE_COUNT = LAST_NUMBERED_PAGE_INDEX;

/** Bookmark tabs. leftPageIndex is the section's left-hand page; its tab is on that sheet's back. */
export const SECTIONS = [
  { id: "home", label: "Home", leftPageIndex: 1, color: COLORS.tabBlush },
  { id: "education", label: "Education", leftPageIndex: 3, color: COLORS.tabSlate },
  { id: "work", label: "Work", leftPageIndex: 5, color: COLORS.tabMist },
  { id: "projects", label: "Projects", leftPageIndex: 7, color: COLORS.tabPeriwinkle },
  { id: "hobbies", label: "Hobbies", leftPageIndex: 11, color: COLORS.tabSage },
];

/**
 * The hamburger menu's entries: the front cover, then the sections. (The book
 * has no tab for its cover, so this stays out of SECTIONS.)
 */
export const MENU_ENTRIES = [{ id: "cover", label: "Cover", leftPageIndex: 0 }, ...SECTIONS];

/** The menu entry a page belongs to: the last one starting at or before it (the front cover is its own). */
export const sectionIdForPageIndex = (pageIndex) =>
  MENU_ENTRIES.findLast((section) => section.leftPageIndex <= pageIndex)?.id ?? null;

/** The left-page index of the spread that shows a page number (0: the closed front cover). */
export const leftPageIndexForPageNumber = (pageNumber) => {
  if (pageNumber === FRONT_COVER_PAGE_NUMBER) return 0;
  return pageNumber % 2 === 1 ? pageNumber : pageNumber - 1; // page number = page index
};

/** The page number shown for a spread (by its left-page index): its right page's, else its left page's. */
export const pageNumberForLeftPageIndex = (leftPageIndex) => {
  if (leftPageIndex === 0) return FRONT_COVER_PAGE_NUMBER;
  return pages[leftPageIndex + 1]?.pageNumber ?? pages[leftPageIndex]?.pageNumber ?? null;
};
