"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { contact, education, projects, resumeExperience } from "@/data/resume";
import { featuredProjects, projectPages } from "@/data/featured-projects";
import { featuredFun } from "@/data/fun-projects";
import { pullRequests } from "@/data/open-source";
import OpenSourceContributions from "@/components/contributions/OpenSourceContributions";
import FeaturedGrid from "@/components/projects/FeaturedGrid";
import FunGrid from "@/components/projects/FunGrid";
import TimeToggle from "@/components/TimeToggle";
import AssembleName from "@/components/AssembleName";
import { scrollToSection } from "@/lib/scroll-section";
import styles from "./PortfolioContent.module.css";
import gridStyles from "@/components/projects/FeaturedGrid.module.css";

type PortfolioContentProps = { onContact?: () => void; embedded?: boolean };

const capabilities = [
  { title: "AI", items: "Agent tooling · Multimodal pipelines · Computer vision · Semantic search · PyTorch" },
  { title: "Web", items: "TypeScript · React · Next.js · Python · PostgreSQL" },
  { title: "Desktop", items: "Swift · AppKit · Node.js · Docker" },
];
const resumeHref = "/resume/sean-arackal-resume.pdf";
const external = { target: "_blank", rel: "noreferrer" } as const;
const building = featuredProjects.find((project) => /progress/i.test(project.status));
const facts = [
  { label: "Open to", value: "AI roles" },
  { label: "Projects", value: `${projectPages.length + featuredFun.length} featured below` },
  { label: "Studied", value: `CS, WPI ’26 · ${education.honors}` },
  ...(building ? [{ label: "Building now", value: building.name }] : []),
];

// A numbered section head on the page's ruled frame: index, title, and a count or note on the right.
function SectionHead({ index, id, title, note }: { index: string; id: string; title: string; note?: ReactNode }) {
  return <div className={styles.sectionHead}>
    <span className={styles.sectionIndex} aria-hidden="true">{index}</span>
    <h2 id={id} className={styles.sectionTitle}>{title}</h2>
    {note && <span className={styles.sectionNote}>{note}</span>}
  </div>;
}

// The hero's right column: the 3D desk this site opens on, lit like the room is right now (day, golden hour or night).
const deskAlt = "The 3D desk this site opens on: a CRT showing Melee, a green GameCube, a purple controller and a Fox figure on a sage rug.";
function DeskCell({ embedded }: { embedded: boolean }) {
  const picture = <span className={styles.deskPicture}>
    {(["day", "golden", "night"] as const).map((phase) => (
      // eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is.
      <img key={phase} data-phase={phase} src={`/scene/desk-${phase}.jpg`} alt={phase === "day" ? deskAlt : ""} width={960} height={600} loading={phase === "day" ? "eager" : "lazy"} decoding="async" />
    ))}
  </span>;
  const caption = <span className={styles.deskCaption}><span>{embedded ? "You are here" : "The 3D desk"}</span><span>{embedded ? "inside the CRT" : "Step inside →"}</span></span>;
  return <figure className={styles.deskCell}>
    {embedded ? <div className={styles.deskLink}>{picture}{caption}</div> : <Link className={styles.deskLink} href="/">{picture}{caption}</Link>}
  </figure>;
}

export default function PortfolioContent({ onContact, embedded = false }: PortfolioContentProps) {
  // Inside the desktop browser window the page scrolls in a scaled box, so hash links scroll that box by hand.
  function navigateSection(event: MouseEvent<HTMLElement>) {
    if (!embedded || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (link && scrollToSection(event.currentTarget, link.hash.slice(1))) event.preventDefault();
  }

  return <main className={`${styles.portfolio} ${embedded ? "ledger-light" : ""}`} onClick={navigateSection}>
    <div className={styles.backdrop} aria-hidden="true" />
    <header className={styles.siteHeader} id="top">
      <div className={`${styles.wrap} ${styles.headerInner}`}>
        <a className={styles.wordmark} href="#top">Sean Arackal</a>
        <nav className={styles.navigation} aria-label="Portfolio sections">
          <a href="#work">Projects</a>
          {pullRequests.length > 0 && <a href="#open-source">Open source</a>}
          <a href="#experience">Experience</a>
          <a href="#research">Research</a>
          <a href={resumeHref} {...external}>Résumé ↗</a>
          {!embedded && <Link href="/">3D site</Link>}
        </nav>
        {!embedded && <TimeToggle className={styles.time} />}
      </div>
    </header>

    <div className={styles.frame}>
      <section className={`${styles.hero} ${styles.wrap}`} aria-labelledby="name">
        <h1 id="name"><AssembleName text="Sean Arackal" /></h1>
        <div className={styles.heroText}>
        <p className={styles.bio}>Recent work: a Mac assistant that acts on typed or spoken requests, a menu bar app that tracks Claude Code and Codex limits, and video analysis for research recordings. I studied computer science at WPI and taught programming for three years.</p>
        <div className={styles.actions}>
          <a className={styles.primary} href={resumeHref} {...external}>Résumé</a>
          {onContact
            ? <button type="button" className={styles.secondary} onClick={onContact}>Message me</button>
            : <a className={styles.secondary} href={`mailto:${contact.email}`}>Email me</a>}
          <span className={styles.profiles}>
            <a href={contact.github} {...external}>GitHub ↗</a>
            <a href={contact.linkedin} {...external}>LinkedIn ↗</a>
          </span>
        </div>
        </div>
        <DeskCell embedded={embedded} />
        <dl className={styles.facts}>
          {facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
        </dl>
      </section>

      <section className={`${styles.section} ${styles.wrap}`} id="work" aria-labelledby="work-heading">
        <SectionHead index="01" id="work-heading" title="Projects" />
        <FeaturedGrid teasers={false} />
        <FunGrid>
          <li className={gridStyles.rowItem}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is. */}
            <img className={gridStyles.thumb} src="/scene/desk-day.jpg" alt="" width={960} height={600} loading="lazy" decoding="async" />
            <div>
              <p className={gridStyles.rowKind}>This site</p>
              <h4 className={gridStyles.rowTitle}>{embedded ? "Interactive portfolio" : <Link href="/">Interactive portfolio</Link>}</h4>
              <p className={gridStyles.rowLine}>A 3D GameCube desk with a desktop inside the CRT. <a className={styles.accentLink} href="https://github.com/ScribleSean/scriblesean.github.io" {...external}>Source ↗</a></p>
            </div>
          </li>
        </FunGrid>
      </section>

      <section className={`${styles.section} ${styles.wrap}`} id="open-source" aria-labelledby="open-source-heading">
        <SectionHead index="02" id="open-source-heading" title="Open source" note={pullRequests.length ? `${pullRequests.length} merged` : undefined} />
        <OpenSourceContributions github={contact.github} />
      </section>

      <section className={`${styles.section} ${styles.wrap}`} id="experience" aria-labelledby="experience-heading">
        <SectionHead index="03" id="experience-heading" title="Experience" />
        <div className={styles.experience}>
          <div className={styles.ledger}>
            {resumeExperience.map((job) => <article className={styles.row} key={`${job.company}-${job.period}`}>
              <p className={styles.period}>{job.period}</p>
              <div>
                <h3>{job.role}</h3>
                <p className={styles.org}>{job.company} · {job.location}</p>
                <p>{job.details.replace(/^Supported/, "I supported").replace(/^Taught/, "I taught")}</p>
                {"progression" in job && <p className={styles.note}>{job.progression}</p>}
              </div>
            </article>)}
          </div>
          <aside className={styles.side}>
            <div className={styles.panel} id="education">
              <p className={styles.label}>Education</p>
              <h3>{education.institution}</h3>
              <p>BS, Computer Science · {education.honors} · 2026</p>
            </div>
            <div className={styles.panel} id="skills">
              <p className={styles.label}>Skills</p>
              <dl className={styles.skills}>{capabilities.map((group) => <div key={group.title}><dt>{group.title}</dt><dd>{group.items}</dd></div>)}</dl>
            </div>
          </aside>
        </div>
      </section>

      <section className={`${styles.section} ${styles.wrap}`} id="research" aria-labelledby="research-heading">
        <SectionHead index="04" id="research-heading" title="Research and coursework" />
        <div className={styles.ledger}>{projects.map((project) => <article className={styles.row} key={project.name}>
          <p className={styles.period}>{project.period}</p>
          <div>
            <p className={styles.label}>{project.role}</p>
            <h3>{project.name}</h3>
            <p>{project.portfolioSummary}</p>
            <details className={styles.details}>
              <summary>What I worked on</summary>
              <ul>{project.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
              <p className={styles.tags}>{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</p>
            </details>
            {project.href ? <a className={styles.inlineLink} href={project.href} {...external}>{project.linkLabel} ↗</a> : <p className={styles.note}>{project.linkLabel}</p>}
          </div>
        </article>)}</div>
      </section>
    </div>

    <footer className={styles.contact} id="contact">
      <div className={`${styles.wrap} ${styles.contactInner}`}>
        <p className={styles.contactLabel}><span aria-hidden="true">05</span> Contact</p>
        <h2><a href={`mailto:${contact.email}`}>{contact.email}</a></h2>
        <div className={styles.contactActions}>
          {onContact
            ? <button type="button" className={styles.contactPrimary} onClick={onContact}>Send a message</button>
            : <a className={styles.contactPrimary} href={`mailto:${contact.email}`}>Email me</a>}
          <a className={styles.contactSecondary} href={resumeHref} {...external}>Résumé ↗</a>
          <a className={styles.contactSecondary} href={contact.github} {...external}>GitHub ↗</a>
          <a className={styles.contactSecondary} href={contact.linkedin} {...external}>LinkedIn ↗</a>
        </div>
        <div className={styles.footerMeta}>
          <span>Sean Arackal · 2026</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  </main>;
}
