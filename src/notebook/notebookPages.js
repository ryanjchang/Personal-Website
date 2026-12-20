// The notebook's pages, in reading order. Placeholders that mirror the layout
// sketches; real content comes later.
//
// Page indices: 0 = front cover, then pairs (1,2), (3,4)… are spreads
// (left, right), and the last page is the back cover. Pairs (0,1), (2,3)… are the
// front and back of one physical sheet. Page number = index: the front cover is
// page 0 (unlabelled), the inside cover page 1. The inside back cover and back
// cover aren't numbered.
// Coordinates are page units on a PAGE_WIDTH_UNITS × PAGE_HEIGHT_UNITS page.

import { ACTIVITIES, COLORS, FRONT_COVER_PAGE_NUMBER, HOBBIES, NAMEPLATE, STICKY_FLIP, STICKY_NOTE_SOURCES, PROJECTS, CONNECTOR_PLACEMENT, CONNECTOR_SOURCES, PAGE_LAYOUT_UNITS, COURSEWORK, CURVED_ARROW_SOURCE, EDUCATION, IF_FOUND_NOTE_TEXT, NORTHEASTERN_LOGO_SOURCE, PROFILE_PHOTO_SOURCE, SKILL_GROUPS, SOCIAL_LINKS, TAPE_WIDTH_UNITS, TODO_LIST, WORK_CARD_BORDER, WORK_CARD_GROWN_HEIGHT_UNITS, WORK_EXPERIENCE } from "./constants";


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
 * The connectors on a page that stick up over its top edge, placed on the page
 * itself: centre, size and total tilt (the photo's plus the connector's). The
 * sheet draws these again, mirrored, on its other side so they show from there too.
 * Collage photos size themselves once their image loads, so they're left out.
 */
function topOverhangs(items) {
  return items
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
    })
    .filter((overhang) => overhang.centerY - overhang.height / 2 < 0);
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

/**
 * Photos on a swooping line, alternating left and right, each with a grey
 * handwritten caption on the other side and a curved arrow pointing at it.
 */
function photoTimeline(activities, { top = 34, rowStep = 120, leftX = 40, rightX = 240, photoWidth = 120, imageHeight = 84, grownHeightUnits, isFramed = true } = {}) {
  const photoHeight = isFramed ? imageHeight + 2 * PAGE_LAYOUT_UNITS.photoPadding : imageHeight;
  const arrowWidth = 68;
  const arrowGap = 6; // between a photo's edge and its arrow
  const captionWidth = 120;
  const captionFontSize = 24;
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
      // the arrow sits in the gap beside the photo and points back at it
      const arrowX = isLeft ? photoX + photoWidth + arrowGap : photoX - arrowGap - arrowWidth;
      const captionX = isLeft ? arrowX + arrowWidth + 4 : arrowX - 4 - captionWidth;
      return [
        { type: "flipPhoto", src: activity.photoSource, photoFit: activity.photoFit, photoBackground: activity.photoBackground, label: activity.caption, back: flipCardBack(activity), grownHeightUnits, isFramed, connector: connectorFor(activity.connector, photoWidth), border: borderFor(activity.border, photoWidth), x: photoX, y: photoY, width: photoWidth, height: imageHeight, rotation: tilts[index % tilts.length] },
        { type: "doodle", src: CURVED_ARROW_SOURCE, x: arrowX, y: centerY - 22, width: arrowWidth, rotation: isLeft ? -8 : 8, mirrored: isLeft, gray: true },
        { type: "text", text: activity.caption, x: captionX, y: centerY - captionFontSize / 2, width: captionWidth, fontSize: captionFontSize, color: COLORS.captionGray, align: isLeft ? "left" : "right" },
      ];
    }),
  ];
}

/**
 * Project photo slots per page, top to bottom. A slot is the centre of a photo,
 * the long side of its image and a tilt; the image decides whether that long
 * side runs across (landscape) or down (portrait). Photos zigzag left and
 * right, just overlapping at the corners, and each one's title sits in the
 * empty column beside it with an arrow pointing at the photo.
 * captionSide: where the title goes; captionX overrides its column's left edge.
 */
const COLLAGE_SLOTS = {
  7: [
    { centerX: 125, centerY: 100, longSide: 180, rotation: -3, captionSide: "right" },
    { centerX: 275, centerY: 215, longSide: 180, rotation: 2.5, captionSide: "left" },
    { centerX: 125, centerY: 330, longSide: 180, rotation: -2, captionSide: "right" },
    { centerX: 295, centerY: 430, longSide: 150, rotation: 3, captionSide: "left", captionX: 80 }, // portrait EcoVision
  ],
  8: [
    { centerX: 135, centerY: 125, longSide: 190, rotation: -3, captionSide: "right" },
    { centerX: 270, centerY: 240, longSide: 190, rotation: 2.5, captionSide: "left" },
    { centerX: 135, centerY: 350, longSide: 190, rotation: -2, captionSide: "right" },
  ],
  9: [
    { centerX: 135, centerY: 125, longSide: 190, rotation: 3, captionSide: "right" },
    { centerX: 270, centerY: 240, longSide: 190, rotation: -2.5, captionSide: "left" },
    { centerX: 135, centerY: 350, longSide: 190, rotation: 2, captionSide: "right" },
  ],
};
const COLLAGE_CAPTION = {
  leftColumnX: 12, // left edge of a caption on the left of the page
  rightColumnX: 288, // left edge of a caption on the right of the page
  width: 104,
  fontSize: 22,
  arrowWidth: 50,
  arrowGap: 2, // between a caption and its arrow
};

/**
 * A title in grey handwriting beside a photo or sticky, with a curved arrow
 * pointing at it. slot: its centre, captionSide ("left" | "right") and an
 * optional captionX (the caption's left edge; defaults to that side's column).
 */
function captionWithArrow(title, slot) {
  const isOnRight = slot.captionSide === "right";
  const captionX = slot.captionX ?? (isOnRight ? COLLAGE_CAPTION.rightColumnX : COLLAGE_CAPTION.leftColumnX);
  // the arrow sits between the caption and the photo, pointing at the photo
  const arrowX = isOnRight
    ? captionX - COLLAGE_CAPTION.arrowGap - COLLAGE_CAPTION.arrowWidth
    : captionX + COLLAGE_CAPTION.width + COLLAGE_CAPTION.arrowGap;
  return [
    { type: "doodle", src: CURVED_ARROW_SOURCE, x: arrowX, y: slot.centerY - 22, width: COLLAGE_CAPTION.arrowWidth, rotation: isOnRight ? -8 : 8, mirrored: isOnRight, gray: true },
    { type: "text", text: title, x: captionX, y: slot.centerY - COLLAGE_CAPTION.fontSize / 2, width: COLLAGE_CAPTION.width, fontSize: COLLAGE_CAPTION.fontSize, color: COLORS.captionGray, align: isOnRight ? "left" : "right" },
  ];
}

/** The projects on one page as flip photos in COLLAGE_SLOTS, each with a captioned arrow. */
function projectCollage(pageNumber) {
  const slots = COLLAGE_SLOTS[pageNumber];
  const projects = PROJECTS.filter((project) => project.pageNumber === pageNumber);
  const photos = projects.map((project, index) => ({
    type: "flipPhoto",
    src: project.imageSource,
    label: project.title,
    back: flipCardBack({ name: project.title, links: project.links, bullets: project.bullets, tech: project.tech }),
    collageSlot: slots[index],
    rotation: slots[index].rotation,
  }));
  // captions after every photo, so no photo covers another's title
  return [...photos, ...projects.flatMap((project, index) => captionWithArrow(project.title, slots[index]))];
}

/** Sticky slots, the same on every Hobbies page: a zigzag down the page. */
const STICKY_SLOTS = [
  { centerX: 130, centerY: 110, rotation: -4 },
  { centerX: 270, centerY: 260, rotation: 3 },
  { centerX: 130, centerY: 410, rotation: -2 },
];

/** The hobbies on one page as sticky notes: the name on the front, the description on the back. */
function hobbyStickies(pageNumber) {
  const size = STICKY_FLIP.restSizeUnits;
  const hobbies = HOBBIES.filter((hobby) => hobby.pageNumber === pageNumber);
  return hobbies.map((hobby, index) => {
    const slot = STICKY_SLOTS[index];
    return {
      type: "flipPhoto",
      variant: "sticky",
      // colours cycle through the whole list, so neighbouring stickies differ across pages too
      stickySource: STICKY_NOTE_SOURCES[HOBBIES.indexOf(hobby) % STICKY_NOTE_SOURCES.length],
      label: hobby.name,
      back: { title: hobby.name, description: hobby.description },
      isFramed: false,
      x: slot.centerX - size / 2,
      y: slot.centerY - size / 2,
      width: size,
      height: size,
      rotation: slot.rotation,
      grownWidthUnits: STICKY_FLIP.grownSizeUnits,
      grownHeightUnits: STICKY_FLIP.grownSizeUnits,
    };
  });
}

const tape = (x, y, rotation) => ({ type: "tape", x, y, width: TAPE_WIDTH_UNITS, rotation, color: COLORS.tape });
const textBox = (heading, text, x, y, width, height, rotation = 0, extra = {}) => ({ type: "textBox", heading, text, x, y, width, height, rotation, ...extra });

const pageList = [
  // 0 — page 0: front cover (unlabelled)
  { kind: "cover", items: [{ type: "text", text: "Ryan Chang", x: 150, y: 22, width: 230, fontSize: 34, font: "marker", color: COLORS.coverTitle, rotation: -3, align: "right" }] },

  // 1 — page 1: inside cover (Home)
  {
    kind: "inside",
    items: [
      { type: "nameplate", heading: NAMEPLATE.heading, ownerName: NAMEPLATE.ownerName, links: SOCIAL_LINKS, x: 50, y: 110, width: 300 },
      // the email is on the nameplate's third line (y ≈ 327); the arrow curls up-left from the note to it
      { type: "doodle", src: CURVED_ARROW_SOURCE, x: 200, y: 346, width: 70, rotation: 25, mirrored: true, gray: true },
      { type: "text", text: IF_FOUND_NOTE_TEXT, x: 255, y: 366, width: 130, fontSize: 26, color: COLORS.captionGray, align: "center", rotation: -4 },
    ],
  },

  // 2 — page 2: About me
  {
    kind: "plain",
    items: [
      textBox("About me", "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore.", 28, 52, 185, 180, -1.5),
      { type: "photo", src: PROFILE_PHOTO_SOURCE, caption: "me!", x: 228, y: 44, width: 140, height: 130, rotation: 3 },
      tape(263, 34, -6),
      textBox("Skills", null, 30, 250, 340, 245, 1, { rows: SKILL_GROUPS }),
    ],
  },

  // 3 — page 3: Education
  {
    kind: "plain",
    items: [
      { type: "photo", src: NORTHEASTERN_LOGO_SOURCE, x: 36, y: 44, width: 130, height: 114, rotation: -3 },
      tape(66, 34, 4),
      { type: "text", text: EDUCATION.school, x: 184, y: 62, width: 190, fontSize: 26, font: "marker", color: COLORS.textBoxHeading, rotation: -2 },
      { type: "text", text: `${EDUCATION.location} · ${EDUCATION.graduation}`, x: 188, y: 132, width: 190, fontSize: 22, color: COLORS.textBoxBody, rotation: -2 },
      textBox(EDUCATION.degree, `${EDUCATION.honors}\n${EDUCATION.gpa}`, 40, 190, 320, 130, 1),
      textBox("Coursework", null, 40, 340, 320, 160, -1, { rows: COURSEWORK }),
    ],
  },

  // 4 — page 4: Education timeline
  { kind: "plain", items: photoTimeline(ACTIVITIES) },

  // 5 — page 5: Work
  { kind: "plain", items: [textBox("To do", null, 40, 60, 320, 140, -1, { checklist: TODO_LIST })] },

  // 6 — page 6: Work timeline
  { kind: "plain", items: photoTimeline(WORK_EXPERIENCE, { top: 22, rowStep: 94, imageHeight: 96, grownHeightUnits: WORK_CARD_GROWN_HEIGHT_UNITS }) },

  // 7 — page 7: Projects
  { kind: "plain", items: projectCollage(7) },

  // 8 — page 8: more projects
  { kind: "plain", items: projectCollage(8) },

  // 9 — page 9: more projects
  { kind: "plain", items: projectCollage(9) },

  // 10 — page 10: spare (keeps Hobbies on a left-hand page)
  { kind: "plain", items: [{ type: "text", text: "Working on more!", x: 50, y: 235, width: 300, fontSize: 34, color: COLORS.captionGray, align: "center", rotation: -3 }] },

  // 11 — page 11: Hobbies
  { kind: "plain", items: hobbyStickies(11) },
  // 12 — page 12: more hobbies
  { kind: "plain", items: hobbyStickies(12) },
  // 13 — page 13: more hobbies (also keeps the page count even, so the book closes on its back cover)
  { kind: "plain", items: hobbyStickies(13) },
  // 14 — inside back cover
  { kind: "inside", items: [] },
  // 15 — back cover
  { kind: "backcover", items: [] },
];

const LAST_NUMBERED_PAGE_INDEX = pageList.length - 3; // the inside back cover and back cover aren't numbered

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
  { id: "home", label: "Home", leftPageIndex: 1, color: COLORS.tab },
  { id: "education", label: "Education", leftPageIndex: 3, color: COLORS.tab },
  { id: "work", label: "Work", leftPageIndex: 5, color: COLORS.tab },
  { id: "projects", label: "Projects", leftPageIndex: 7, color: COLORS.tab },
  { id: "hobbies", label: "Hobbies", leftPageIndex: 11, color: COLORS.tab },
];

/**
 * The hamburger menu's entries on narrow screens: the front cover, then the
 * sections. (The book has no tab for its cover, so this stays out of SECTIONS.)
 */
export const MENU_ENTRIES = [{ id: "cover", label: "Cover", leftPageIndex: 0 }, ...SECTIONS];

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
