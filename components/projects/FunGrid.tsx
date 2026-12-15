import { funProjects } from "@/data/fun-projects";
import styles from "./FeaturedGrid.module.css";
import TiltList from "./TiltList";

// Playful projects, in the featured cards' look: a screenshot or figure, one line, and a link to play when there is one.
// headingLevel follows the page: h3 under the portfolio's Projects heading, h2 on /projects.
export default function FunGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const Title = headingLevel === 2 ? "h3" : "h4";
  return (
    <section className={styles.fun} aria-labelledby="fun-heading">
      <Heading id="fun-heading" className={styles.funHeading}>Just for fun</Heading>
      <div className={styles.wrap}><TiltList className={styles.grid}>
        {funProjects.map((project) => (
          <li key={project.slug} className={`${styles.card} ${project.href ? "" : styles.still}`} {...(project.href ? { "data-tilt": "" } : {})}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is. */}
            <img className={styles.poster} src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} loading="lazy" decoding="async" />
            <div className={styles.body}>
              <div className={styles.top}><Title>{project.name}</Title></div>
              <p className={styles.summary}>{project.line}</p>
              {project.stat && <p className={styles.stat}>{project.stat}</p>}
              <p className={styles.meta}>
                <span>{project.kind}</span>
                {/* The link's ::after covers the whole card, so a click anywhere plays. */}
                {project.href && <a className={`${styles.cardLink} ${styles.play}`} href={project.href} target="_blank" rel="noreferrer">{/game/i.test(project.kind) ? "Play" : "Open"} {project.name} ↗</a>}
              </p>
            </div>
          </li>
        ))}
      </TiltList></div>
    </section>
  );
}
