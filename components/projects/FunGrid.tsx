import type { ReactNode } from "react";
import { otherFun } from "@/data/fun-projects";
import styles from "./FeaturedGrid.module.css";

// Smaller things, as compact rows under the main grid: a thumbnail, one line, and a link or a result.
// headingLevel follows the page: h3 under the portfolio's Projects heading, h2 on /projects. children: extra rows (this site).
export default function FunGrid({ headingLevel = 3, children }: { headingLevel?: 2 | 3; children?: ReactNode }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const Title = headingLevel === 2 ? "h3" : "h4";
  return (
    <section className={styles.fun} aria-labelledby="fun-heading">
      <Heading id="fun-heading" className={styles.funHeading}>Also</Heading>
      <ul className={styles.rows}>
        {otherFun.map((project) => (
          <li key={project.slug} className={styles.rowItem}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export serves images as-is. */}
            <img className={styles.thumb} src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} loading="lazy" decoding="async" />
            <div>
              <p className={styles.rowKind}>{project.kind}</p>
              <Title className={styles.rowTitle}>{project.href ? <a href={project.href} target="_blank" rel="noreferrer">{project.name} ↗</a> : project.name}</Title>
              <p className={styles.rowLine}>{project.line}</p>
              {project.stat && <p className={styles.stat}>{project.stat}</p>}
            </div>
          </li>
        ))}
        {children}
      </ul>
    </section>
  );
}
