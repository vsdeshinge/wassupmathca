"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
    });

    let sectionScrollId = 0;
    let sectionScrolling = false;
    const scrollToSection = (event: Event) => {
      const detail = (event as CustomEvent<{ target: HTMLElement; immediate?: boolean; onComplete?: () => void }>).detail;
      if (!detail?.target) return;
      event.preventDefault();
      const id = ++sectionScrollId;
      sectionScrolling = true;
      lenis.scrollTo(detail.target, {
        duration: detail.immediate ? 0 : 0.95,
        immediate: Boolean(detail.immediate),
        force: true,
        onComplete: () => {
          if (id !== sectionScrollId) return;
          sectionScrolling = false;
          detail.onComplete?.();
        },
      });
    };
    const cancelSectionScroll = () => {
      if (!sectionScrolling) return;
      sectionScrollId += 1;
      sectionScrolling = false;
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    };
    window.addEventListener("wm:scroll-to-section", scrollToSection);
    window.addEventListener("wm:cancel-section-scroll", cancelSectionScroll);
    return () => {
      window.removeEventListener("wm:scroll-to-section", scrollToSection);
      window.removeEventListener("wm:cancel-section-scroll", cancelSectionScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
