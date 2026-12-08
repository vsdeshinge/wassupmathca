"use client";

import { useEffect, type RefObject } from "react";

/** Desktop-only section transitions. Touch scrolling never auto-snaps back. */
export function useMenuSectionSnap(stageRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    const section = stage?.closest("section");
    if (!stage || !section) return;

    const desktop = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let transitioning = false;
    let guardTimer = 0;
    let settleUntil = 0;
    let lastWheelAt = 0;
    let transitionId = 0;

    const cancelTransition = () => {
      if (transitioning) window.dispatchEvent(new Event("wm:cancel-section-scroll"));
      transitionId += 1;
      transitioning = false;
      settleUntil = 0;
      window.clearTimeout(guardTimer);
    };

    const navigate = (target: HTMLElement) => {
      const id = ++transitionId;
      transitioning = true;
      const complete = () => {
        if (id !== transitionId) return;
        transitioning = false;
        // Absorb only the tail of the gesture that started the transition.
        settleUntil = performance.now() + 160;
        window.clearTimeout(guardTimer);
      };
      const request = new CustomEvent("wm:scroll-to-section", {
        cancelable: true,
        detail: { target, immediate: false, onComplete: complete },
      });
      window.dispatchEvent(request);
      if (!request.defaultPrevented) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      // Native touch, navigation or viewport changes can interrupt Lenis.
      guardTimer = window.setTimeout(complete, 1500);
    };

    const onWheel = (event: WheelEvent) => {
      if (!desktop.matches || reducedMotion.matches || event.ctrlKey || event.defaultPrevented) return;
      if (Math.abs(event.deltaY) < .5 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;

      const now = performance.now();
      const freshGesture = now - lastWheelAt > 180;
      lastWheelAt = now;
      const bounds = section.getBoundingClientRect();
      const height = window.innerHeight;
      const down = event.deltaY > 0;
      const aligned = Math.abs(bounds.top) < 4;
      const stageBounds = stage.getBoundingClientRect();
      // The stage spans nearly the entire viewport. Treating all of it as the
      // carousel made every desktop wheel gesture stay inside Menu forever.
      const centerX = stageBounds.left + stageBounds.width / 2;
      const centerY = stageBounds.top + stageBounds.height / 2;
      const inside = Math.abs(event.clientX - centerX) < Math.min(stageBounds.width * .29, 420)
        && Math.abs(event.clientY - centerY) < stageBounds.height * .36;

      if (transitioning || (now < settleUntil && !freshGesture)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      const approaching = down
        ? bounds.top > 4 && bounds.top < height * .79
        : bounds.top < -4 && bounds.bottom > height * .22;
      const next = approaching ? section : aligned && !inside
        ? down ? section.nextElementSibling : section.previousElementSibling
        : null;
      if (!(next instanceof HTMLElement)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      navigate(next);
    };

    const onInterrupt = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent || event.pointerType === "touch") cancelTransition();
    };
    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    window.addEventListener("pointerdown", onInterrupt, { passive: true });
    window.addEventListener("keydown", onInterrupt);
    window.addEventListener("resize", cancelTransition);
    return () => {
      cancelTransition();
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("pointerdown", onInterrupt);
      window.removeEventListener("keydown", onInterrupt);
      window.removeEventListener("resize", cancelTransition);
    };
  }, [stageRef]);
}
