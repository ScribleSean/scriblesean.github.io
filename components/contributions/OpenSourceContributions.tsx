import { pullRequests } from "@/data/open-source";
import styles from "./OpenSourceContributions.module.css";

const mergedDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// Merged pull requests to other people's projects, read from data/open-source.json. Until the first lands, one quiet line.
export default function OpenSourceContributions({ github }: { github: string }) {
  if (!pullRequests.length) {
    return <div className={styles.empty}>
      <p>Fixes I land in other people’s projects go here as they merge, each with what it changed.</p>
      <a href={`${github}?tab=repositories`} target="_blank" rel="noreferrer">My public repositories ↗</a>
    </div>;
  }
  return <ol className={styles.list}>
    {pullRequests.map((pr) => <li key={pr.url} className={styles.item}>
      <p className={styles.when}>{mergedDate(pr.merged)}</p>
      <div>
        <p className={styles.repo}>{pr.repo}</p>
        <h3><a href={pr.url} target="_blank" rel="noreferrer">{pr.title} ↗</a></h3>
        <p className={styles.summary}>{pr.summary}</p>
      </div>
    </li>)}
  </ol>;
}
