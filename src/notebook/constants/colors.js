// The notebook's colours. Stylesheets get them as --color-* custom properties
// through NOTEBOOK_CSS_VARIABLES (layout.js).

// ---------------------------------------------------------------- colours
export const SHADOW_RGB = "40, 28, 14"; // warm brown used for every shadow and shade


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
  arrowNoteInk: "#000000", // the word on an arrow note (Hobbies: "Drawing"), in black like the other labels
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

  // the hamburger's dropdown (shared/SectionMenu.jsx)
  menuBackground: "#fffdf6",
  menuItemHover: "#f1eadb",
  menuCurrentItem: "#e4dccb", // the section you're in
  menuDivider: "rgba(74, 66, 56, 0.15)",
};

// ---------------------------------------------------------------- coursework
// Each subject's tab colour on the Education page, by its id in COURSEWORK (content/siteContent.js).
export const COURSEWORK_COLORS = {
  "computer-science": COLORS.computerScience,
  math: COLORS.math,
};
