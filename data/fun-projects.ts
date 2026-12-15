import data from "./fun-projects.json";

export type FunProject = {
  slug: string;
  name: string;
  line: string;
  kind: string;
  href?: string; // Where to play it; a research card without a public page has none.
  stat?: string; // One real result, with what it is compared against.
  featured?: boolean; // Shown as a wide card with the main projects instead of under Also.
  image: { src: string; width: number; height: number; alt: string };
};

export const funProjects: FunProject[] = data.projects;
export const featuredFun = funProjects.filter((project) => project.featured);
export const otherFun = funProjects.filter((project) => !project.featured);
