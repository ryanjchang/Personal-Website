// Values for the simple page (/simple): a plain, scrollable version of the
// notebook. Its content comes from ../content/siteContent.js, shared with the notebook.

import { COLORS } from "../notebook/constants";

export const SIMPLE_ROUTE_PATH = "/simple"; // also rewritten to index.html in vercel.json

export const SIMPLE_SECTION_TITLES = {
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  skills: "Skills",
  coursework: "Coursework",
  contact: "Contact",
};

// Section ids, used as #anchors by the contents list.
export const SIMPLE_SECTION_IDS = {
  education: "education",
  experience: "experience",
  projects: "projects",
};

// The contents list under Contact: links that jump down to these sections.
export const CONTENTS_HEADING = "Contents";
export const CONTENTS_LINKS = [
  { label: SIMPLE_SECTION_TITLES.education, sectionId: SIMPLE_SECTION_IDS.education },
  { label: SIMPLE_SECTION_TITLES.experience, sectionId: SIMPLE_SECTION_IDS.experience },
  { label: SIMPLE_SECTION_TITLES.projects, sectionId: SIMPLE_SECTION_IDS.projects },
];

export const NOTEBOOK_LINK_TEXT = "View the notebook version";

// Set on the page's <main> as CSS custom properties (read by simple.css).
export const SIMPLE_CSS_VARIABLES = {
  "--simple-text-color": "#000000",
  "--simple-background-color": COLORS.background, // the notebook's desk colour
  // highlighted (selected) text: black on blue
  "--simple-selection-text-color": "#000000",
  "--simple-selection-background-color": "#b3d7ff",
  "--simple-card-background-color": "#DDEFDA", // a project card: sage green
  "--simple-card-text-color": "#000000",
  "--simple-card-image-background-color": "#ffffff", // behind a project image that doesn't fill its box
  "--simple-card-border-color": "#76997d",
  "--simple-page-max-width": "860px",
  "--simple-card-min-width": "240px", // project cards wrap into as many columns as fit at this width
  "--simple-card-image-height": "160px",
};
