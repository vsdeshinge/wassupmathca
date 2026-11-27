"use client";

import { useEffect } from "react";

/**
 * Two versions of the supplied capybara, with an actual native pointer hotspot.
 * Dark panels use the light capybara; pale panels use the dark capybara.
 * Native cursor imagery avoids lag and will not obstruct pointer events.
 */
export function MascotCursor() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    let frame = 0;
    let pointX = 0;
    let pointY = 0;
    let previous = "";

    const getTone = (clientX: number, clientY: number) => {
      const target = document.elementFromPoint(clientX, clientY);
      if (!(target instanceof Element)) return "light";
      // Overlay navbar and dark video hero always need the light-coloured capybara.
      if (target.closest("header, nav, #top, #rewards, footer")) return "dark";
      if (target.closest("#gallery")) return "light";
      // Use the nearest effective opaque background colour for other sections.
      let node: Element | null = target;
      while (node) {
        const bg = getComputedStyle(node).backgroundColor;
        const match = bg.match(/rgba?\(([^)]+)\)/);
        if (match) {
          const parts = match[1].split(/[ ,/]+/).map(Number);
          const [r,g,b,a=1] = parts;
          if (a >= .65 && [r,g,b].every(Number.isFinite)) {
            const brightness = (r * .2126 + g * .7152 + b * .0722) / 255;
            return brightness < .52 ? "dark" : "light";
          }
        }
        node = node.parentElement;
      }
      return "light";
    };
    const sync = () => {
      frame = 0;
      const tone = getTone(pointX, pointY);
      if (tone !== previous) {
        root.dataset.cursorSurface = tone;
        previous = tone;
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointX = event.clientX;
      pointY = event.clientY;
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
    root.dataset.cursorSurface = "light";
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      delete root.dataset.cursorSurface;
    };
  }, []);
  return null;
}
