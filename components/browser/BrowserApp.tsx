"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { PORTFOLIO_HOME, internalPage, resolveBrowserAddress } from "@/lib/browser-navigation";
import { scrollToSection } from "@/lib/scroll-section";
import { getProject } from "@/data/featured-projects";
import { EmbeddedProject } from "@/components/projects/ProjectPage";
import styles from "./BrowserApp.module.css";

// A request from outside the window (the room's Projects and Portfolio links) to show one of the site's pages.
export type BrowserRequest = { url: string; id: number };

function display(value: string) {
  return internalPage(value) ? `arackal.org${value}` : value;
}

export default function BrowserApp({ portfolio, request = null }: { portfolio: ReactNode; request?: BrowserRequest | null }) {
  const [history, setHistory] = useState([PORTFOLIO_HOME]);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState(display(PORTFOLIO_HOME));
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const content = useRef<HTMLDivElement>(null);
  const handledRequest = useRef<number | null>(null);
  const url = history[index];
  const page = internalPage(url);
  const project = page?.kind === "project" ? getProject(page.slug) : undefined;
  const showsPortfolio = page?.kind === "portfolio" || (page?.kind === "project" && !project);
  const pageKey = showsPortfolio ? "portfolio" : url;

  function navigate(value: string) {
    try {
      const next = resolveBrowserAddress(value);
      if (!internalPage(next)) window.open(next, "_blank", "noopener,noreferrer");
      if (next !== history[index]) {
        setHistory((items) => [...items.slice(0, index + 1), next]);
        setIndex(index + 1);
      } else jump(next);
      setAddress(display(next));
      setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Invalid address"); }
  }
  function go(step: number) {
    const next = index + step;
    if (next < 0 || next >= history.length) return;
    setIndex(next);
    setAddress(display(history[next]));
    setError("");
  }
  // Each page opens at its top, or at the section its address names.
  function jump(target: string) {
    const box = content.current;
    if (!box) return;
    const section = internalPage(target);
    if (section?.kind === "portfolio" && section.section && scrollToSection(box, section.section)) return;
    box.scrollTo({ top: 0, behavior: "instant" });
  }
  // The page is still settling when it opens (the window grows, images load), so the jump repeats briefly,
  // and stops as soon as the visitor scrolls on their own.
  useEffect(() => {
    const box = content.current;
    let userMoved = false;
    const stop = () => { userMoved = true; };
    box?.addEventListener("wheel", stop, { passive: true });
    box?.addEventListener("touchstart", stop, { passive: true });
    box?.addEventListener("keydown", stop);
    const frame = requestAnimationFrame(() => jump(url));
    const timers = [250, 700, 1400].map((delay) => window.setTimeout(() => { if (!userMoved) jump(url); }, delay));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
      box?.removeEventListener("wheel", stop);
      box?.removeEventListener("touchstart", stop);
      box?.removeEventListener("keydown", stop);
    };
  }, [url, reload]);

  useEffect(() => {
    if (!request || handledRequest.current === request.id) return;
    handledRequest.current = request.id;
    navigate(request.url);
  });

  // The site's own links (project cards, All projects) open here instead of leaving the desktop.
  function keepInside(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
    const href = link?.getAttribute("href");
    if (!href || !/^\/(portfolio|projects)\//.test(href)) return;
    event.preventDefault();
    event.stopPropagation();
    navigate(href);
  }

  return <section className={styles.browser} aria-label="Web browser">
    <form className={styles.toolbar} onSubmit={(event) => { event.preventDefault(); navigate(address); }}>
      <button type="button" title="Back" aria-label="Browser back" disabled={index === 0} onClick={() => go(-1)}>‹</button>
      <button type="button" title="Forward" aria-label="Browser forward" disabled={index === history.length - 1} onClick={() => go(1)}>›</button>
      <button type="button" title="Reload" aria-label="Reload page" onClick={() => setReload((key) => key + 1)}>↻</button>
      <button type="button" title="Portfolio home" aria-label="Portfolio home" onClick={() => navigate(PORTFOLIO_HOME)}>⌂</button>
      <input aria-label="Search or enter website address" value={address} onChange={(event) => setAddress(event.target.value)} onFocus={(event) => event.target.select()} spellCheck={false} autoComplete="off" />
      <a className={styles.external} href={url} target="_blank" rel="noopener noreferrer" title="Open current page in a new tab" aria-label="Open current page in a new tab">↗</a>
    </form>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div ref={content} data-desktop-scroll className={styles.content} key={`${pageKey}-${reload}`} onClickCapture={keepInside}>
      {showsPortfolio ? portfolio
        : project ? <EmbeddedProject project={project} />
        : <div className={styles.externalPage}><h2>Continue in a new tab</h2><p>Outside websites and searches open in your browser.</p><a href={url} target="_blank" rel="noopener noreferrer">Open page ↗</a><button type="button" onClick={() => navigate(PORTFOLIO_HOME)}>Back to portfolio</button></div>}
    </div>
  </section>;
}
