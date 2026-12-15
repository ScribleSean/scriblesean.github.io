export const PORTFOLIO_HOME = "/portfolio/";
export const PROJECTS_SECTION = "/portfolio/#work";

// Pages the desktop browser draws itself, so the visitor stays inside the CRT: the portfolio (at a section) and each project page.
export type InternalPage = { kind: "portfolio"; section?: string } | { kind: "project"; slug: string };

export function internalPage(url: string): InternalPage | null {
  const portfolio = /^\/portfolio\/(?:#([\w-]+))?$/.exec(url);
  if (portfolio) return portfolio[1] ? { kind: "portfolio", section: portfolio[1] } : { kind: "portfolio" };
  const project = /^\/projects\/([\w-]+)\/$/.exec(url);
  return project ? { kind: "project", slug: project[1] } : null;
}

// The site's own paths, typed or linked: /projects/ is the portfolio's Projects section, /projects/<slug>/ a project page.
function sitePath(pathname: string, hash = ""): string | null {
  if (/^\/portfolio\/?$/.test(pathname)) return /^#[\w-]+$/.test(hash) ? `${PORTFOLIO_HOME}${hash}` : PORTFOLIO_HOME;
  if (/^\/projects\/?$/.test(pathname)) return PROJECTS_SECTION;
  const project = /^\/projects\/([\w-]+)\/?$/.exec(pathname);
  return project ? `/projects/${project[1]}/` : null;
}
// The site's own addresses: typing its portfolio page keeps the built-in copy instead of opening a tab.
const SITE_HOSTS = new Set(["arackal.org", "www.arackal.org", "scriblesean.github.io"]);

export function resolveBrowserAddress(input: string): string {
  const value = input.trim();
  if (!value) return PORTFOLIO_HOME;
  if (value.startsWith("/") && !value.startsWith("//")) {
    const [path, hash = ""] = value.split("#");
    const internal = sitePath(path, hash ? `#${hash}` : "");
    if (internal) return internal;
  }
  if (/^(javascript|data|file|blob|about):/i.test(value)) throw new Error("Enter a website address or search terms.");
  const isAddress = /^https?:\/\//i.test(value) || /^(localhost|[^\s/]+\.[^\s/]+)([:/]|$)/i.test(value);
  if (!isAddress) return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    throw new Error("Enter a complete website address, like example.com.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Use an HTTP or HTTPS website.");
  if (url.username || url.password) throw new Error("Use an address without login credentials.");
  if (SITE_HOSTS.has(url.hostname)) {
    const internal = sitePath(url.pathname, url.hash);
    if (internal) return internal;
  }
  return url.href;
}
