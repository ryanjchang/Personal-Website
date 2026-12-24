import {
  ABOUT_ME,
  COURSEWORK,
  EDUCATION,
  NAMEPLATE,
  PROJECTS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  WORK_EXPERIENCE,
  WORK_INTRO_TEXT,
} from "../notebook/constants";
import {
  CONTENTS_HEADING,
  CONTENTS_LINKS,
  NOTEBOOK_LINK_TEXT,
  SIMPLE_CSS_VARIABLES,
  SIMPLE_SECTION_IDS,
  SIMPLE_SECTION_TITLES,
} from "./constants";
import "./simple.css";

// The simple page (/simple): the notebook's content as one plain, scrollable page,
// for readers who'd rather not turn pages.

// The notebook lists jobs oldest first; here the newest comes first.
const NEWEST_FIRST_WORK_EXPERIENCE = [...WORK_EXPERIENCE].reverse();

/** A row of links, e.g. a project's demo and github links. */
function LinkList({ links }) {
  if (links.length === 0) return null;
  return (
    <p>
      {links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
          {link.label}{" "}
        </a>
      ))}
    </p>
  );
}

function Experience() {
  return (
    <section id={SIMPLE_SECTION_IDS.experience}>
      <h2>{SIMPLE_SECTION_TITLES.experience}</h2>
      <p>{WORK_INTRO_TEXT}</p>
      {NEWEST_FIRST_WORK_EXPERIENCE.map((job) => (
        <article key={job.id}>
          <h3>
            {job.role}, {job.name}
          </h3>
          <p>
            {job.location} · {job.date}
          </p>
          <ul>
            {job.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <p>{job.tech.join(", ")}</p>
          <LinkList links={job.links} />
        </article>
      ))}
    </section>
  );
}

function Projects() {
  return (
    <section id={SIMPLE_SECTION_IDS.projects}>
      <h2>{SIMPLE_SECTION_TITLES.projects}</h2>
      <div className="simple-project-grid">
        {PROJECTS.map((project) => (
          <article key={project.id} className="simple-project-card">
            <h3>{project.title}</h3>
            <img
              className="simple-project-image"
              src={project.imageSource}
              alt={project.title}
            />
            <ul>
              {project.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <p>{project.tech.join(", ")}</p>
            <LinkList links={project.links} />
          </article>
        ))}
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id={SIMPLE_SECTION_IDS.education}>
      <h2>{SIMPLE_SECTION_TITLES.education}</h2>
      <h3>{EDUCATION.school}</h3>
      <p>{EDUCATION.degree}</p>
      <p>{EDUCATION.honors}</p>
      <p>
        {EDUCATION.location} · {EDUCATION.graduation} · {EDUCATION.gpa}
      </p>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills">
      <h2>{SIMPLE_SECTION_TITLES.skills}</h2>
      <dl>
        {SKILL_GROUPS.map((group) => (
          <div key={group.label}>
            <dt>{group.label}</dt>
            <dd>{group.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Coursework() {
  return (
    <section id="coursework">
      <h2>{SIMPLE_SECTION_TITLES.coursework}</h2>
      {COURSEWORK.map((subject) => (
        <div key={subject.id}>
          <h3>{subject.label}</h3>
          <p>{subject.courses.join(", ")}</p>
        </div>
      ))}
    </section>
  );
}

// Links only for now; the "Contact me" entry (which opens the notebook's letter) is skipped
// until we decide what contact looks like here.
function Contact() {
  const linkedSocials = SOCIAL_LINKS.filter((social) => social.href);
  return (
    <section id="contact">
      <h2>{SIMPLE_SECTION_TITLES.contact}</h2>
      <ul>
        {linkedSocials.map((social) => (
          <li key={social.href}>
            <a href={social.href} target="_blank" rel="noreferrer">
              <i className={social.iconClassName} aria-hidden="true" />{" "}
              {social.accessibleName}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Links that jump down to the longer sections. */
function Contents() {
  return (
    <nav aria-label={CONTENTS_HEADING}>
      <h2>{CONTENTS_HEADING}</h2>
      <ul>
        {CONTENTS_LINKS.map((contentsLink) => (
          <li key={contentsLink.sectionId}>
            <a href={`#${contentsLink.sectionId}`}>{contentsLink.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function SimplePage() {
  return (
    <main className="simple-page" style={SIMPLE_CSS_VARIABLES}>
      <div className="simple-page-content">
        <header>
          <h1>{NAMEPLATE.ownerName}</h1>
          <p>{ABOUT_ME.text}</p>
          <a href="/">{NOTEBOOK_LINK_TEXT}</a>
        </header>
        <Contact />
        <Contents />
        <Education />
        <Skills />
        <Coursework />
        <Experience />
        <Projects />
      </div>
    </main>
  );
}
