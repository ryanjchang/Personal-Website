// The site's content: the about me text, work, projects, education and more. Both the
// notebook (src/notebook) and the simple page (src/simple) read it from here, so
// updating it updates both. A few entries also carry notebook-only display fields
// (connector, caption, hoverCaption, photoFit, showsMoreLabel, schoolLines, strip*).

export const OWNER_NAME = "Ryan Chang";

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

// ---------------------------------------------------------------- pictures
// Everything lives in public/pictures, one subfolder per part of the site.
export const PICTURE_FOLDER = "/pictures";
export const HOME_PICTURE_FOLDER = `${PICTURE_FOLDER}/home`;
export const EDUCATION_PICTURE_FOLDER = `${PICTURE_FOLDER}/education`;
export const WORK_PICTURE_FOLDER = `${PICTURE_FOLDER}/work`;
export const PROJECT_PICTURE_FOLDER = `${PICTURE_FOLDER}/projects`;
export const HOBBY_PICTURE_FOLDER = `${PICTURE_FOLDER}/hobbies`;

// ---------------------------------------------------------------- about me
// The About me text box (page 2), also the intro on the simple page (/simple).
export const ABOUT_ME = {
  heading: "About me",
  text: "I'm a developer who loves learning anything from web development to data automation. Apart from technical work, I enjoy music, sports, art, and traveling. I'm always looking to meet new people and expand my comfort zone so reach out!",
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

// ---------------------------------------------------------------- work intro
// Under the Experience title on the Work page, and at the top of Experience on the simple page.
export const WORK_INTRO_TEXT =
  "I'm looking for summer internships anywhere in the U.S! Open to software engineering, data science, and product management.";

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

// ---------------------------------------------------------------- coursework
// One box per subject on the Education page, its label on a tab in the subject's colour.
// Each box lists the first COURSEWORK_PREVIEW.courseCount courses, then an arrow pointing on
// to the rest (with "and more!" written beside it on a subject marked showsMoreLabel).
// Each subject's colour is COURSEWORK_COLORS (notebook/constants/colors.js), by id.
export const COURSEWORK = [
  {
    id: "computer-science",
    label: "CS",
    showsMoreLabel: true, // writes "and more!" beside its arrow; the other boxes show just the arrow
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
    courses: [
      "Probability and Statistics",
      "Calculus III",
      "Differential Equations",
      "Linear Algebra",
    ],
  },
];
