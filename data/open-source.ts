import data from "./open-source.json";

// One merged pull request to someone else's project. The pipeline that finds and lands them writes open-source.json.
export type PullRequest = {
  repo: string; // owner/name
  title: string;
  url: string; // https://github.com/<owner>/<name>/pull/<n>
  merged: string; // YYYY-MM-DD
  summary: string;
};

export const pullRequests: PullRequest[] = [...(data.pullRequests as PullRequest[])].sort((a, b) => b.merged.localeCompare(a.merged));
