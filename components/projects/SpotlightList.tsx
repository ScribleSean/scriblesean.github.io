"use client";

import { useRef, type ReactNode } from "react";

// A soft light follows the cursor across the grid, so the cells read as one lit surface. Only with a mouse or trackpad,
// and never when less motion is asked for; without it the grid is simply still.
export default function SpotlightList({ className, children }: { className: string; children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  const allowed = () => window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
  return (
    <ol ref={list} className={className}
      onPointerMove={(event) => {
        const element = list.current;
        if (!element || !allowed()) return;
        const box = element.getBoundingClientRect();
        // The grid may sit in the scaled 3D screen, so positions are fractions of its own size.
        element.style.setProperty("--mx", `${(((event.clientX - box.left) / box.width) * 100).toFixed(1)}%`);
        element.style.setProperty("--my", `${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}%`);
        element.dataset.lit = "";
      }}
      onPointerLeave={() => { if (list.current) delete list.current.dataset.lit; }}>
      {children}
    </ol>
  );
}
