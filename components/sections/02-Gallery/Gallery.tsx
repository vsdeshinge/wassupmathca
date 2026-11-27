"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMotionValue } from "motion/react";
import { galleryStories, type GalleryStory } from "./content";
import { FloatingStoryMedia, StoryVisual, galleryMediaDimensions } from "./FloatingStoryMedia";
import "./gallery.css";

export function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(-1);
  const [mobileActive, setMobileActive] = useState(0);
  const [tapped, setTapped] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 360, height: 480 });
  const previewRef = useRef<{
    story: GalleryStory;
    direction: 1 | -1;
    clientX: number;
    clientY: number;
    focusTarget?: HTMLElement;
  } | null>(null);
  const positionFrame = useRef(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const minX = useMotionValue(0);
  const maxX = useMotionValue(0);
  const minY = useMotionValue(0);
  const maxY = useMotionValue(0);
  const activeStory = galleryStories.find(s => s.slug === active) ?? null;

  const positionPreview = useCallback(() => {
    positionFrame.current = 0;
    const preview = previewRef.current;
    const section = sectionRef.current;
    if (!preview || !section) return;
    if (window.innerWidth < 1024) {
      setHovered(false);
      return;
    }
    const bounds = section.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportLeft = viewport?.offsetLeft ?? 0;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportWidth = viewport?.width ?? window.innerWidth;
    const viewportHeight = viewport?.height ?? window.innerHeight;
    const inset = 16;
    const left = Math.max(inset, viewportLeft - bounds.left + inset);
    const top = Math.max(inset, viewportTop - bounds.top + inset);
    const right = Math.min(bounds.width - inset, viewportLeft + viewportWidth - bounds.left - inset);
    const bottom = Math.min(bounds.height - inset, viewportTop + viewportHeight - bounds.top - inset);
    const availableWidth = Math.max(0, right - left);
    const availableHeight = Math.max(0, Math.min(bottom - top, viewportHeight * .82));
    const next = galleryMediaDimensions(preview.story, availableWidth, availableHeight);
    if (next.width < 1 || next.height < 1) {
      setHovered(false);
      return;
    }
    setHovered(true);
    setDimensions(current => current.width === next.width && current.height === next.height ? current : next);
    const upperX = Math.max(left, right - next.width);
    const upperY = Math.max(top, bottom - next.height);
    minX.set(left);
    maxX.set(upperX);
    minY.set(top);
    maxY.set(upperY);
    if (preview.focusTarget) {
      const focusBounds = preview.focusTarget.getBoundingClientRect();
      preview.clientX = focusBounds.left + focusBounds.width / 2;
      preview.clientY = focusBounds.top + focusBounds.height / 2;
    }
    const offsetX = preview.direction > 0 ? -next.width - 24 : 24;
    x.set(Math.max(left, Math.min(preview.clientX - bounds.left + offsetX, upperX)));
    y.set(Math.max(top, Math.min(preview.clientY - bounds.top - next.height * .25, upperY)));
  }, [x, y, minX, maxX, minY, maxY]);

  const schedulePreview = useCallback(() => {
    if (!positionFrame.current) positionFrame.current = requestAnimationFrame(positionPreview);
  }, [positionPreview]);

  const movePointer = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || !previewRef.current) return;
    previewRef.current.clientX = event.clientX;
    previewRef.current.clientY = event.clientY;
    previewRef.current.focusTarget = undefined;
    schedulePreview();
  };

  const showPreview = (story: GalleryStory, index: number, clientX: number, clientY: number, focusTarget?: HTMLElement) => {
    const nextDirection = index % 2 === 0 ? -1 : 1;
    previewRef.current = { story, direction: nextDirection, clientX, clientY, focusTarget };
    setDirection(nextDirection);
    setActive(story.slug);
    // Use the NEW story immediately. Pointer entry may be the only event before
    // the cursor stops, so no subsequent movement should be required to show it.
    positionPreview();
  };

  const hidePreview = () => {
    previewRef.current = null;
    setHovered(false);
    setActive(null);
    if (positionFrame.current) cancelAnimationFrame(positionFrame.current);
    positionFrame.current = 0;
  };

  useEffect(() => {
    const section = sectionRef.current;
    const observer = new ResizeObserver(schedulePreview);
    if (section) observer.observe(section);
    window.addEventListener("resize", schedulePreview, { passive: true });
    window.addEventListener("scroll", schedulePreview, { passive: true });
    window.visualViewport?.addEventListener("resize", schedulePreview);
    window.visualViewport?.addEventListener("scroll", schedulePreview);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedulePreview);
      window.removeEventListener("scroll", schedulePreview);
      window.visualViewport?.removeEventListener("resize", schedulePreview);
      window.visualViewport?.removeEventListener("scroll", schedulePreview);
      if (positionFrame.current) cancelAnimationFrame(positionFrame.current);
    };
  }, [schedulePreview]);

  useEffect(() => {
    let raf = 0;
    function check() {
      if (window.innerWidth >= 1024) return;
      const target = window.innerHeight * .43;
      let closest = 0, distance = Infinity;
      storyRefs.current.forEach((node, i) => {
        if (!node) return;
        const r = node.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - target);
        if (d < distance) { distance = d; closest = i; }
      });
      setMobileActive(closest);
    }
    function scroll() { cancelAnimationFrame(raf); raf = requestAnimationFrame(check); }
    check();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, []);

  useEffect(() => {
    // Warm the active/next images before the mobile scroll highlight changes.
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    [mobileActive, mobileActive + 1].forEach(i => {
      const item = galleryStories[i];
      if (item) { const img = new window.Image(); img.src = item.media.image; }
    });
  }, [mobileActive]);

  return (
    <section id="gallery" ref={sectionRef} aria-label="Matcha stories" className="wm-gallery relative isolate"
      onPointerMove={movePointer} onPointerLeave={() => { if (!previewRef.current?.focusTarget) hidePreview(); }}>
      <div className="wm-gallery-content relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-10 lg:px-16">
        <h2 className="sr-only">Matcha stories and rituals</h2>
        <div className="wm-story-list flex flex-col items-center justify-center">
          {galleryStories.map((story, i) => {
            const isActive = active === story.slug;
            return <div key={story.slug} ref={node => { storyRefs.current[i] = node; }} className={`wm-story-line ${mobileActive === i ? "wm-mobile-selected" : ""}`}>
              <div className="wm-story-background" aria-hidden="true"><StoryVisual story={story} playVideo={mobileActive === i} priority={i===0}/><div className="wm-story-wash"/></div>
              <Link href={`/stories/${story.slug}`} className={`wm-story-link ${isActive ? "is-active" : ""}`}
                aria-label={`Read ${story.title} story`}
                onPointerEnter={e => {
                  if (e.pointerType !== "touch" && window.innerWidth >= 1024) showPreview(story, i, e.clientX, e.clientY);
                }}
                onFocus={e => {
                  setActive(story.slug);
                  if (window.innerWidth >= 1024 && e.currentTarget.matches(":focus-visible")) showPreview(story, i, 0, 0, e.currentTarget);
                }}
                onBlur={() => { if (!previewRef.current || previewRef.current.focusTarget) hidePreview(); }}
                onClick={e => {
                  if (window.matchMedia("(hover: none)").matches && tapped !== story.slug) {
                    e.preventDefault(); setTapped(story.slug);
                    setMobileActive(i);
                  }
                }}>
                <span className="wm-story-title">{story.title}</span>
              </Link>
            </div>;
          })}
        </div>
      </div>
      <FloatingStoryMedia story={activeStory} x={x} y={y} visible={hovered && !!activeStory} direction={direction}
        dimensions={dimensions} limits={{ minX, maxX, minY, maxY }}/>
    </section>
  );
}
