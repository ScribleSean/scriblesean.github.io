"use client";

import { projects as earlierProjects } from "@/data/resume";
import { featuredProjects, projectHref } from "@/data/featured-projects";
import { funProjects } from "@/data/fun-projects";
import { useState } from "react";
import styles from "./FilesApp.module.css";

type Location = "home" | "projects" | "resume";

// One folder per project: what Sean is building now first (the same order as the Projects page), then earlier coursework.
// Files lives inside the 3D desktop, so every link opens a new tab rather than leaving the desk.
const GROUPS = ["Current", "Just for fun", "Earlier"] as const;
type FileProject = { name: string; group: (typeof GROUPS)[number]; kicker: string; summary: string; outcomes: string[]; tags: string[]; href?: string; linkLabel: string };
const projects: FileProject[] = [
  ...featuredProjects.filter((p) => !p.teaser).map((p): FileProject => ({ name: p.name, group: "Current", kicker: [p.kind, p.status].filter(Boolean).join(" · "), summary: p.tagline ?? p.summary, outcomes: [], tags: [], href: projectHref(p.slug), linkLabel: "Project page" })),
  ...funProjects.map((p): FileProject => ({ name: p.name, group: "Just for fun", kicker: p.kind, summary: p.stat ? `${p.line} ${p.stat}` : p.line, outcomes: [], tags: [], href: p.href, linkLabel: p.href ? `Play ${p.name}` : "" })),
  ...earlierProjects.map((p): FileProject => ({ name: p.name, group: "Earlier", kicker: `${p.role} · ${p.period} · ${p.location}`, summary: p.summary, outcomes: p.outcomes, tags: p.tags, href: p.href, linkLabel: p.linkLabel })),
];

export default function FilesApp() {
  const [location, setLocation] = useState<Location>("projects");
  const [selectedProjectName, setSelectedProjectName] = useState(projects[0]?.name ?? "");
  const selectedProject = projects.find((project) => project.name === selectedProjectName) ?? projects[0];

  const selectLocation = (nextLocation: Location) => {
    setLocation(nextLocation);
    if (nextLocation === "projects" && !selectedProjectName) setSelectedProjectName(projects[0]?.name ?? "");
  };

  return (
    <section className={styles.filesApp} aria-label="Files">
      <header className={styles.topBar}>
        <div className={styles.titleGroup}>
          <p className={styles.appName}>Files</p>
          <p className={styles.path}>Home / {location === "home" ? "Portfolio" : location === "projects" ? "Portfolio / Projects" : "Portfolio / Resume"}</p>
        </div>
        <a className={styles.action} href="/resume/sean-arackal-resume.pdf" download>Download resume</a>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Folders">
          <p className={styles.sidebarLabel}>Portfolio</p>
          <button className={location === "home" ? styles.active : undefined} type="button" onClick={() => selectLocation("home")}>
            <span aria-hidden="true">⌂</span> Home
          </button>
          <button className={location === "projects" ? styles.active : undefined} type="button" onClick={() => selectLocation("projects")}>
            <span aria-hidden="true">▰</span> Projects <small>{projects.length}</small>
          </button>
          <button className={location === "resume" ? styles.active : undefined} type="button" onClick={() => selectLocation("resume")}>
            <span aria-hidden="true">▤</span> Resume
          </button>
        </aside>

        <main data-desktop-scroll className={styles.mainPanel}>
          {location === "home" && <HomeView onOpen={selectLocation} />}
          {location === "projects" && selectedProject && <ProjectsView project={selectedProject} onSelect={setSelectedProjectName} />}
          {location === "resume" && <ResumeContent />}
        </main>
      </div>
    </section>
  );
}

function HomeView({ onOpen }: { onOpen: (location: Location) => void }) {
  return (
    <section className={styles.folderOverview} aria-labelledby="portfolio-files-heading">
      <div className={styles.panelHeading}>
        <p>Home</p>
        <h1 id="portfolio-files-heading">Portfolio files</h1>
      </div>
      <div className={styles.overviewRows}>
        <button type="button" onClick={() => onOpen("projects")}>
          <span className={styles.folderIcon} aria-hidden="true">▰</span>
          <span><strong>Projects</strong><small>{projects.length} project folders</small></span>
          <span aria-hidden="true">›</span>
        </button>
        <button type="button" onClick={() => onOpen("resume")}>
          <span className={styles.documentIcon} aria-hidden="true">▤</span>
          <span><strong>Sean Arackal</strong><small>Printable resume</small></span>
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}

function ProjectsView({
  project,
  onSelect,
}: {
  project: FileProject;
  onSelect: (name: string) => void;
}) {
  return (
    <section className={styles.projectsBrowser} aria-labelledby="projects-heading">
      <div className={styles.panelHeading}>
        <p>Projects</p>
        <h1 id="projects-heading">Selected work</h1>
      </div>
      <div className={styles.projectSplit}>
        <div className={styles.projectRows} aria-label="Project folders">
          {GROUPS.map((group) => (
            <div key={group} role="group" aria-labelledby={`files-group-${group.replace(/\W+/g, "-")}`}>
              <p id={`files-group-${group.replace(/\W+/g, "-")}`} className={styles.groupLabel}>{group}</p>
              {projects.filter((item) => item.group === group).map((item) => {
                const isSelected = item.name === project.name;
                return (
                  <button
                    type="button"
                    key={item.name}
                    className={isSelected ? styles.selectedRow : undefined}
                    onClick={() => onSelect(item.name)}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <span className={styles.folderIcon} aria-hidden="true">▰</span>
                    <span><strong>{item.name}</strong><small>{item.kicker}</small></span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <ProjectDetail project={project} />
      </div>
    </section>
  );
}

function ProjectDetail({ project }: { project: FileProject }) {
  return (
    <article className={styles.projectDetail} aria-live="polite">
      <p className={styles.kicker}>{project.kicker}</p>
      <h2>{project.name}</h2>
      <p className={styles.summary}>{project.summary}</p>
      {project.outcomes.length > 0 && <><h3>Highlights</h3><ul>{project.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></>}
      {project.tags.length > 0 && <div className={styles.tags}>{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
      {project.href ? <a className={styles.openLink} href={project.href} target="_blank" rel="noreferrer">{project.linkLabel} ↗</a> : project.linkLabel && <p>{project.linkLabel}</p>}
    </article>
  );
}

export function ResumeContent() {
  return (
    <article aria-label="Sean Arackal resume">
      <p style={{ marginBottom: 16 }}>
        <a href="/resume/sean-arackal-resume.pdf" target="_blank" rel="noreferrer">Open resume PDF to read, search, or print ↗</a>
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/resume/sean-arackal-resume.png" alt="Sean Arackal resume. Open the PDF above for accessible text." style={{ display: "block", width: "100%", height: "auto" }} />
    </article>
  );
}
