import { featuredProjects, projectHref, type FeaturedProject } from "@/data/featured-projects";
import { featuredFun } from "@/data/fun-projects";
import ProjectMark from "./ProjectMark";
import styles from "./FeaturedGrid.module.css";
import SpotlightList from "./SpotlightList";

function poster(project: FeaturedProject) {
  return project.card ?? project.film?.poster ?? project.hero?.light;
}

// The main projects as one ruled grid: each cell is a project, numbered in order. The first spans the row; Country Race closes it.
// headingLevel follows the page: h3 under the portfolio's Projects heading, h2 on /projects.
export default function FeaturedGrid({ newTab = false, teasers = true, headingLevel = 3 }: { newTab?: boolean; teasers?: boolean; headingLevel?: 2 | 3 }) {
  const Title = headingLevel === 2 ? "h2" : "h3";
  const target = newTab ? { target: "_blank", rel: "noreferrer" } : {};
  const projects = featuredProjects.filter((project) => !project.teaser);
  const teaser = teasers ? featuredProjects.filter((project) => project.teaser) : [];
  return (
    <div className={styles.wrap}><SpotlightList className={styles.grid}>
      {projects.map((project, i) => {
        const image = poster(project);
        return (
          <li key={project.slug} className={`${styles.card} ${i === 0 ? styles.wide : ""}`}>
            {image && (
              <span className={styles.frame}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is. */}
                <img className={styles.poster} src={image} alt="" width={16} height={9} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
              </span>
            )}
            <div className={styles.body}>
              <div className={styles.top}>
                <span className={styles.index} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <ProjectMark project={project} size={28} />
                <Title><a className={styles.cardLink} href={projectHref(project.slug)} {...target}>{project.name}</a></Title>
                <span className={styles.status}>{project.status}</span>
              </div>
              <p className={styles.summary}>{project.tagline ?? project.summary}</p>
              {project.kind && (
                <p className={styles.meta}>
                  <span>{project.kind}</span>
                  <span className={styles.links}>
                    {project.links?.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} ↗</a>
                    ))}
                  </span>
                </p>
              )}
            </div>
          </li>
        );
      })}
      {featuredFun.map((project, i) => (
        <li key={project.slug} className={styles.card}>
          <span className={styles.frame}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is. */}
            <img className={styles.poster} src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} loading="lazy" decoding="async" />
          </span>
          <div className={styles.body}>
            <div className={styles.top}><span className={styles.index} aria-hidden="true">{String(projects.length + i + 1).padStart(2, "0")}</span><Title>{project.name}</Title></div>
            <p className={styles.summary}>{project.line}</p>
            <p className={styles.meta}>
              <span>{project.kind}</span>
              {/* The link's ::after covers the whole card, so a click anywhere plays. */}
              {project.href && <a className={`${styles.cardLink} ${styles.play}`} href={project.href} target="_blank" rel="noreferrer">{/game/i.test(project.kind) ? "Play" : "Open"} {project.name} ↗</a>}
            </p>
          </div>
        </li>
      ))}
      {teaser.map((project) => (
        <li key={project.slug} className={`${styles.card} ${styles.teaser}`}>
          <div className={styles.body}>
            <div className={styles.top}><ProjectMark project={project} size={24} /><Title>{project.name}</Title></div>
            <p className={styles.summary}>{project.summary}</p>
          </div>
        </li>
      ))}
    </SpotlightList></div>
  );
}
