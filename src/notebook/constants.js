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

export const PAGE_FONTS = {
  hand: "600 {size}px Caveat",
  marker: "{size}px 'Permanent Marker'",
  sans: "500 {size}px Inter, sans-serif",
};
export const DEFAULT_FONT_SIZE_UNITS = 28;
export const DEFAULT_BOX_FONT_SIZE_UNITS = 15;
export const DEFAULT_PATH_STROKE_WIDTH_UNITS = 1.5;
export const TEXT_LINE_HEIGHT = 1.15;
export const TAPE_HEIGHT_UNITS = 22;
export const TAPE_WIDTH_UNITS = 70;

// Warm paper grain drawn once into a canvas tile (see paperNoise.js).
export const PAPER_NOISE = {
  tileSizePx: 256,
  seed: 7,
  minimumBrightness: 90,
  brightnessRange: 80,
  greenTint: 0.92, // green and blue scaled down so the grain reads warm
  blueTint: 0.8,
  maximumAlpha: 22,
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

// ---------------------------------------------------------------- pointer
export const EDGE_CLICK_ZONE_WIDTH_PX = 26; // band along the outer page edge where hover lifts the page and a click turns it
export const EDGE_SWIPE_ZONE_WIDTH_PX = 52; // wider band along the outer page edge where a drag turns the page
export const PAPER_HOVER_LIFT_DEGREES = 16; // stiff and seen head-on, paper needs a lot to read as lifted
export const COVER_HOVER_LIFT_DEGREES = 35; // hard covers lift as one rigid board, much further
export const DRAG_START_DISTANCE_PX = 4; // less movement than this is a click
export const DRAG_VELOCITY_SAMPLE_COUNT = 6;
export const DRAG_VELOCITY_PROJECTION_SECONDS = 0.15; // how far ahead a release is projected
export const PAGE_NUMBER_INPUT_MAX_DIGITS = 3;

// ---------------------------------------------------------------- keyboard
export const PAGE_TURN_KEYS = { previous: "ArrowLeft", next: "ArrowRight" };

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
  { label: "ryanjchang", href: "https://github.com/ryanjchang/ryanjchang", iconClassName: "fa-brands fa-github", accessibleName: "GitHub" },
  { label: "ryan-j-chang", href: "https://www.linkedin.com/in/ryan-j-chang", iconClassName: "fa-brands fa-linkedin", accessibleName: "LinkedIn" },
  // No href: opens the contact letter (ContactLetter.jsx) instead of a link.
  { label: "My Mail", opensLetter: true, iconClassName: "fa-solid fa-envelope", accessibleName: "Email" },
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

// ---------------------------------------------------------------- pictures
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
export const IF_FOUND_NOTE_TEXT = "if found, contact me";

export const PROFILE_PHOTO_SOURCE = "/pictures/Ryan%20Chang%20photo.png";
export const NORTHEASTERN_LOGO_SOURCE = "/pictures/northeastern%20logo.png";
export const CURVED_ARROW_SOURCE = "/scrapbook/arrows/pencil-curved.svg";
// The doodles are drawn in navy ink; this turns them into soft pencil grey.
export const DOODLE_GRAY_FILTER = "grayscale(1) opacity(0.55)";

// ---------------------------------------------------------------- connectors
// What holds a frameless photo to the page. A paper clip comes in two parts:
// the whole clip, drawn behind the photo, and its front loop, drawn on top.
const CONNECTOR_FOLDER = "/scrapbook/connectors";
export const CONNECTOR_SOURCES = {
  paperClip: (finish) => ({ source: `${CONNECTOR_FOLDER}/paper-clip/${finish}.svg`, frontSource: `${CONNECTOR_FOLDER}/paper-clip/${finish}-front.svg` }),
  tape: (style) => ({ source: `${CONNECTOR_FOLDER}/tape/${style}-short.svg` }),
  pushpin: () => ({ source: `${CONNECTOR_FOLDER}/pushpin.svg` }),
};
// Size and placement on a photo, in page units, relative to its top-left corner.
// centered: x is measured from the photo's centre instead.
// heightRatio: the image's height over its width (from its viewBox).
export const CONNECTOR_PLACEMENT = {
  paperClip: { width: 24, x: 16, y: -30, rotation: -6, centered: false, heightRatio: 190 / 100 }, // sits high, mostly above the photo
  tape: { width: 66, x: -33, y: -17, rotation: -4, centered: true, heightRatio: 86 / 140 },
  pushpin: { width: 30, x: -15, y: -16, rotation: 0, centered: true, heightRatio: 1 },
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
const STICKY_ART = { viewWidth: 360, viewHeight: 380, paperOffset: 25, paperSize: 300 };
export const STICKY_NOTE_SOURCES = ["yellow", "pink", "blue", "mint"].map((color) => `/scrapbook/notes/sticky-note/${color}.svg`);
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
    date: "Fall 2025",
    photoSource: null,
    backPhotoSource: null,
    links: [{ label: "github", href: "https://github.com/Oasis-NEU/f25-group-11" }],
    bullets: PLACEHOLDER_BULLETS,
    tech: PLACEHOLDER_TECH,
  },
  { id: "aces", caption: "ACES", name: "Alliance of Civically Engaged Students", date: "Date", photoSource: null, backPhotoSource: null, links: [], bullets: PLACEHOLDER_BULLETS, tech: PLACEHOLDER_TECH },
  { id: "intervarsity", caption: "InterVarsity", name: "InterVarsity", date: "Date", photoSource: null, backPhotoSource: null, links: [], bullets: PLACEHOLDER_BULLETS, tech: [] },
  { id: "forge", caption: "Forge", name: "Forge Engineering Club", date: "Date", photoSource: null, backPhotoSource: null, links: [], bullets: PLACEHOLDER_BULLETS, tech: PLACEHOLDER_TECH },
];

// ---------------------------------------------------------------- work experience
// Stops on the Work timeline (page 6), oldest first. Same card as ACTIVITIES,
// plus a role and location line. No backPhotoSource key: the card has no picture.
// connector: what holds the photo to the page, see CONNECTOR_SOURCES; its optional
// placement overrides parts of CONNECTOR_PLACEMENT for that one photo.
// border (optional): a doodled border motif drawn around the card, see WORK_CARD_BORDER.
// photoFit: "contain" shows the whole picture inside the card instead of filling it, on white
// or on photoBackground (use the picture's own background colour so the card looks filled).
const WORK_PICTURE_FOLDER = "/pictures";
export const WORK_EXPERIENCE = [
  {
    id: "ibm",
    // top card on the page: a bigger clip that sticks up over the page's top edge
    connector: { type: "paperClip", variant: "steel", placement: { width: 44, y: -60 } },
    caption: "IBM",
    name: "IBM",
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
    role: "Back End Engineer",
    location: "Remote",
    date: "Jan 2026 – Mar 2026",
    photoSource: `${WORK_PICTURE_FOLDER}/prometheus.png`,
    links: [],
    bullets: [
      "Integrated Salesforce API to automate data mapping from Give Lively, processing $60,000+ in annual donations.",
      "Migrated 20,000+ contacts to production and tested donation processing, contact matching, and Salesforce Flows.",
      "Authored 10-page documentation detailing architecture, debugging, and maintenance for future development.",
    ],
    tech: ["Salesforce API", "Salesforce Flows"],
  },
  {
    id: "pison",
    connector: { type: "pushpin" },
    caption: "Pison",
    name: "Pison Technology",
    role: "Data Analysis Intern",
    location: "Boston, MA",
    date: "Jan 2026 – Jun 2026",
    photoSource: `${WORK_PICTURE_FOLDER}/pison.jpg`,
    links: [],
    bullets: [
      "Saved team 10+ hours weekly by building a Python pipeline processing 100k+ cognitive tests from fitness device.",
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
    role: "Incoming Software Engineering Co-op",
    location: "Boston, MA",
    date: "Jan 2027 – May 2027",
    photoSource: `${WORK_PICTURE_FOLDER}/vestmark.webp`,
    links: [],
    bullets: ["Will develop Portfolio Trading, Proposal Generation, and Investor Portal using Java, Python, and SQL."],
    tech: ["Java", "Python", "SQL"],
  },
];
// Meketa's four bullets need a taller card than the default grown box.
export const WORK_CARD_GROWN_HEIGHT_UNITS = 470;

// ---------------------------------------------------------------- projects
// The Projects collage. pageNumber: which page (7, 8 or 9) the photo goes on, in
// zigzag order down the page (later ones lie on top where they overlap). imageSource's proportions decide
// whether the photo is landscape or portrait.
const PROJECT_IMAGE_FOLDER = "/projects";
export const PROJECTS = [
  {
    id: "nu-meal-exchange",
    pageNumber: 7,
    title: "NU Meal Exchange",
    imageSource: `${PROJECT_IMAGE_FOLDER}/NUMealExchange.png`,
    links: [{ label: "demo", href: "https://northeasternmealexchange.vercel.app/" }],
    bullets: ["A Northeastern meal exchange site to reduce food waste.", "Lets students exchange their meal swipes and dining dollars."],
    tech: ["Python", "Flask", "JavaScript", "Supabase"],
  },
  {
    id: "flow-board",
    pageNumber: 7,
    title: "Flow Board",
    imageSource: `${PROJECT_IMAGE_FOLDER}/Flow_board.png`,
    links: [{ label: "demo", href: "https://flow-board-home.vercel.app/" }],
    bullets: ["A comprehensive task planning website for assignments.", "Organizes tasks with labels, due dates, tags, and categories."],
    tech: ["TypeScript", "TailwindCSS", "MaterialUI", "PostgreSQL"],
  },
  {
    id: "healthy-huskies",
    pageNumber: 7,
    title: "Healthy Huskies",
    imageSource: `${PROJECT_IMAGE_FOLDER}/husky.png`,
    links: [{ label: "github", href: "https://github.com/Oasis-NEU/f25-group-11" }],
    bullets: ["A nutritional tracking app integrating the Northeastern dining API.", "Tracks and saves calories and other nutritional data."],
    tech: ["React", "TailwindCSS", "Supabase"],
  },
  {
    id: "ecovision",
    pageNumber: 7,
    title: "EcoVision",
    imageSource: `${PROJECT_IMAGE_FOLDER}/Home-Page.png`,
    links: [{ label: "demo", href: "https://devpost.com/software/mata-2zoh1e" }],
    bullets: ["A mobile app that uses AI to verify and reward users for sustainable activities.", "Makes environmental responsibility fun and engaging."],
    tech: ["React Native", "OpenAI", "Firebase"],
  },
  {
    id: "lstm-stock-predictor",
    pageNumber: 8,
    title: "LSTM Stock Predictor",
    imageSource: `${PROJECT_IMAGE_FOLDER}/stock_prices.png`,
    links: [{ label: "github", href: "https://github.com/ryanjchang/LSTM-stock-price-predictor" }],
    bullets: ["Long short-term memory stock price predictor using time series data.", "Trained on 5 years of Microsoft stock prices."],
    tech: ["Python", "TensorFlow", "Sklearn"],
  },
  {
    id: "jlox-interpreter",
    pageNumber: 8,
    title: "JLox Interpreter",
    imageSource: `${PROJECT_IMAGE_FOLDER}/Crafting%20interpreters.png`,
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
    pageNumber: 8,
    title: "Fish Fish Game",
    imageSource: `${PROJECT_IMAGE_FOLDER}/fishing-boat.png`,
    links: [{ label: "demo", href: "https://razzxx.itch.io/fish-fish-clicker" }],
    bullets: ["A clicker game with upgrades, purchasable items, abilities, and a save/load system.", "Custom 2D pixel art and custom music soundtrack."],
    tech: ["C#", "Unity", "Paint.net"],
  },
  {
    id: "cook-your-books",
    pageNumber: 9,
    title: "CookYourBooks",
    imageSource: `${PROJECT_IMAGE_FOLDER}/CookYourBooks.png`,
    links: [{ label: "demo", href: "https://www.youtube.com/watch?v=LUKbz8nbTiQ" }],
    bullets: ["GUI and CLI allowing users to upload, scale, and edit recipes."],
    tech: ["Java", "JavaFX"],
  },
  {
    id: "cs50-ai",
    pageNumber: 9,
    title: "CS50 AI Projects",
    imageSource: `${PROJECT_IMAGE_FOLDER}/CS50AI.png`,
    links: [{ label: "github", href: "https://github.com/ryanjchang/CS50AI" }],
    bullets: ["Harvard's CS50 AI: 7 weeks of projects.", "Search algorithms, optimization, machine learning, probability, neural networks, and natural language processing."],
    tech: ["Python", "TensorFlow", "OpenCV", "NLTK", "Sk-learn"],
  },
  {
    id: "cs50",
    pageNumber: 9,
    title: "CS50 Projects",
    imageSource: `${PROJECT_IMAGE_FOLDER}/CS50.jpg`,
    links: [{ label: "github", href: "https://github.com/ryanjchang/CS50" }],
    bullets: ["Harvard's CS50: 10 weeks of projects.", "Image manipulation, navigating databases, and building full-stack websites."],
    tech: ["C", "Python", "JavaScript", "HTML", "CSS", "SQL"],
  },
];

// ---------------------------------------------------------------- hobbies
// Sticky notes on the Hobbies pages (10, 11, 12). The front shows the name;
// clicking flips it over to the description.
export const HOBBIES = [
  { id: "guitar", name: "Guitar", pageNumber: 11, description: "Placeholder: a few sentences about guitar." },
  { id: "violin", name: "Violin", pageNumber: 11, description: "Placeholder: a few sentences about violin." },
  { id: "drawing", name: "Drawing", pageNumber: 11, description: "Placeholder: a few sentences about drawing." },
  { id: "chess", name: "Chess", pageNumber: 12, description: "Placeholder: a few sentences about chess." },
  { id: "basketball", name: "Basketball", pageNumber: 12, description: "Placeholder: a few sentences about basketball." },
  { id: "tennis", name: "Tennis", pageNumber: 12, description: "Placeholder: a few sentences about tennis." },
  { id: "strength-training", name: "Strength Training", pageNumber: 13, description: "Placeholder: a few sentences about strength training." },
  { id: "magic-tricks", name: "Magic Tricks", pageNumber: 13, description: "Placeholder: a few sentences about magic tricks." },
  { id: "community-service", name: "Community Service", pageNumber: 13, description: "Placeholder: a few sentences about community service." },
];

// ---------------------------------------------------------------- to-do list
// The checklist on the Work page (page 5). done: true draws a check mark.
export const TODO_LIST = [
  { text: "Find a co-op", done: true },
  { text: "Find a summer internship", done: false },
];

// ---------------------------------------------------------------- education
export const EDUCATION = {
  school: "Northeastern University",
  location: "Boston, MA",
  graduation: "May 2029",
  degree: "B.S. Computer Science & Mathematics",
  honors: "John Martinson Honors College",
  gpa: "GPA: 3.98 / 4.0",
};

// ---------------------------------------------------------------- skills
// Rows of the Skills table on the About me page.
export const SKILL_GROUPS = [
  { label: "Languages & Markup", value: "Python, Java, SQL, JavaScript, TypeScript, HTML, CSS, C#" },
  { label: "Frameworks & Libraries", value: "React, Next.js, Node.js, Flask, FastAPI, Pandas, NumPy" },
  { label: "Tools & Technologies", value: "PostgreSQL, AWS, GCP, Azure, Supabase, Docker, Git, CI/CD, REST APIs, Claude Code" },
];

// ---------------------------------------------------------------- colours
export const SHADOW_RGB = "40, 28, 14"; // warm brown used for every shadow and shade

export const COLORS = {
  background: "#efe8da",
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

  tab: "#d8d8d8",
  photoFrame: "#fbfaf6",
  photoPlaceholder: "#dddddd",
  captionInk: "#3a352e",
  noteInk: "#3a3222",
  placeholderBox: "#d9d9d9",
  computerScience: "#bfe3ff",
  math: "#ffb3b3",
  tape: "rgba(250, 244, 160, 0.9)",
  mutedNote: "#6b6258",

  nameplateInk: "#6b706c", // printed grey heading and link text
  nameplateInkHover: "#2f3431", // a link under the pointer
  nameplateRule: "rgba(107, 112, 108, 0.6)",
  nameplateMarker: "#1c1c1f", // the owner's name, in black Sharpie

  textBox: "#fffdf6",
  textBoxHeading: "#2f2a24",
  textBoxBody: "#4a4238",
  textBoxRule: "rgba(74, 66, 56, 0.3)", // table lines
  captionGray: "#8a8278", // side captions beside arrows
  checklistDone: "#9a9186", // a finished to-do, struck through
  checkMark: "#2f2a24",
  flipBackdrop: "rgba(40, 28, 14, 0.28)", // dims the page behind a grown photo
  interactiveHighlight: "rgba(255, 196, 92, 0.85)", // glow around a photo you can click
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
// Rows of the Coursework table on the Education page, coloured by subject.
// (After COLORS, which it uses.)
export const COURSEWORK = [
  { label: "Computer Science", value: "Object Oriented Design, Algorithms and Data, Artificial Intelligence, Data Science", color: COLORS.computerScience },
  { label: "Math", value: "Probability and Statistics", color: COLORS.math },
];

// ---------------------------------------------------------------- layout distances (CSS)
export const LAYOUT = {
  bookMaxWidth: "800px",
  bookPerspective: "2600px",
  bookPerspectiveOrigin: "50% 35%",
  closedShiftDuration: "0.9s", // slow slide once the cover has closed
  pageGap: "20px",
  pagePaddingTop: "24px",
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
  controlRadius: "6px",

  // narrow screens: one page at a time
  mobilePaddingTop: "16px",
  mobilePaddingBottom: "20px",
  mobileSidePadding: "12px",
  mobilePageMaxWidth: "520px",
  mobileVerticalChrome: "160px", // padding + menu row + turn buttons, so a page never runs taller than the screen
  mobileControlsGap: "8px",
  mobileArrowWidth: "28px",
  mobileArrowHeight: "48px",
  mobilePageTurnDuration: "260ms",
  mobilePageSlideDistance: "24%",
  mobileMenuButtonSize: "40px",
  mobileMenuIconSize: "24px",
  mobileMenuListWidth: "180px",
  mobileMenuListOffset: "6px", // gap between the button and the dropdown
  mobileMenuItemPadding: "12px 16px",
  mobileMenuFontSize: "16px",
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
  captionHeight: 22,
  captionPaddingTop: 8,
  captionFontSize: 20,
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
  nameplateLinkFontSize: 15,
  nameplateLinkIconSize: 15,
  nameplateLinkIconWidth: 22,
  nameplateLinkGap: 10, // between icon and label
  nameplateLinkLift: 5, // how far text sits above its line
  nameplateLinkIndent: 8,
  textBoxPadding: 14,
  textBoxHeadingFontSize: 20,
  textBoxHeadingMarginBottom: 6,
  textBoxBodyFontSize: 19,
  textBoxShadowOffsetY: 3,
  textBoxShadowBlur: 8,
  textBoxTableLabelWidth: 92,
  textBoxTableLabelFontSize: 17,
  textBoxTableValueFontSize: 15,
  textBoxTableCellPaddingX: 7,
  textBoxTableCellPaddingY: 5,
  textBoxTableRuleWidth: 1,
  photoPlaceholderFontSize: 22,
  collageShadowOffsetY: 7, // collage photos cast a deeper shadow onto the ones beneath
  collageShadowBlur: 16,
  checklistFontSize: 21,
  checklistBoxSize: 15,
  checklistBoxBorderWidth: 1.5,
  checklistCheckStrokeWidth: 2.4,
  checklistBoxColumnWidth: 30,
  checklistRowPaddingY: 6,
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
  flipBackTechIndent: 10, // room for the trunk when the tags take more than one row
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

// ---------------------------------------------------------------- CSS custom properties
const kebabCase = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export const NOTEBOOK_CSS_VARIABLES = {
  "--notebook-shadow-rgb": SHADOW_RGB,
  "--page-width-units": PAGE_WIDTH_UNITS,
  "--page-height-units": PAGE_HEIGHT_UNITS,
  "--cover-overhang-units": COVER_OVERHANG_UNITS,
  "--doodle-gray-filter": DOODLE_GRAY_FILTER,
  "--sticky-background-size": STICKY_BACKGROUND_SIZE,
  "--sticky-background-position": STICKY_BACKGROUND_POSITION,
  "--flip-photo-grown-padding": FLIP_PHOTO.grownPaddingUnits,
  "--flip-photo-grown-width": FLIP_PHOTO.grownWidthUnits,
  "--flip-photo-grown-height": FLIP_PHOTO.grownHeightUnits,
  "--flip-photo-perspective": FLIP_PHOTO.perspectiveUnits,
  "--flip-photo-grow-duration": `${FLIP_PHOTO.growDurationMs}ms`,
  "--flip-photo-flip-duration": `${FLIP_PHOTO.flipDurationMs}ms`,
  "--flip-photo-hover-scale": FLIP_PHOTO.hoverScale,
  "--contact-letter-message-rows": CONTACT_LETTER.messageRowCount,
  "--contact-letter-send-arrow-width-to-length": CONTACT_LETTER.sendArrowWidthToLength,
  "--cover-contact-shadow": `0 ${COVER_CONTACT_SHADOW.offsetYPx}px ${COVER_CONTACT_SHADOW.blurPx}px rgba(${SHADOW_RGB}, ${COVER_CONTACT_SHADOW.opacity})`,
  ...Object.fromEntries(Object.entries(COLORS).map(([name, value]) => [`--color-${kebabCase(name)}`, value])),
  ...Object.fromEntries(Object.entries(LAYOUT).map(([name, value]) => [`--layout-${kebabCase(name)}`, value])),
  ...Object.fromEntries(Object.entries(PAGE_LAYOUT_UNITS).map(([name, value]) => [`--page-${kebabCase(name)}`, value])),
};
