// The desktop browser scrolls inside a box the 3D scene may scale, so section jumps measure on screen and divide by that scale.
export function scrollToSection(root: HTMLElement, id: string, smooth = false) {
  const section = Array.from(root.querySelectorAll<HTMLElement>("[id]")).find((element) => element.id === id);
  if (!section) return false;
  let viewport: HTMLElement | null = root;
  while (viewport && !/(auto|scroll)/.test(getComputedStyle(viewport).overflowY)) viewport = viewport.parentElement;
  if (!viewport) return false;
  const bounds = viewport.getBoundingClientRect();
  const scale = bounds.height / viewport.offsetHeight || 1;
  // Land below the sticky header, not under it.
  const header = root.querySelector("header")?.offsetHeight ?? 0;
  const top = viewport.scrollTop + (section.getBoundingClientRect().top - bounds.top) / scale - (id === "top" ? 0 : header);
  viewport.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
  return true;
}
