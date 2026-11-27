"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { drinks } from "./content";
import { useMenuSectionSnap } from "./useMenuSectionSnap";
import "./menu-stack.css";

const TOTAL = drinks.length;
const TOUCH_LAYOUT = "(max-width: 767px), (pointer: coarse)";
const wrap = (value: number) => ((value % TOTAL) + TOTAL) % TOTAL;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function distanceFrom(index: number, position: number) {
  const distance = wrap(index - position);
  return distance > TOTAL / 2 ? distance - TOTAL : distance;
}

type Drag = {
  pointerId: number;
  touch: boolean;
  startX: number;
  startY: number;
  startTarget: number;
  anchor: number;
  lastY: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
};

export function MenuPreview() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const position = useRef(0);
  const destination = useRef(0);
  const spacing = useRef(160);
  const compact = useRef(false);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const wake = useRef<() => void>(() => {});
  const activeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const audioRef = useRef<AudioContext | null>(null);
  const lastTickAt = useRef(0);

  useMenuSectionSnap(stageRef);

  const unlockSound = useCallback(() => {
    try {
      if (!window.AudioContext) return;
      const context = audioRef.current ?? new AudioContext();
      audioRef.current = context;
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch { /* Audio is optional; input always remains available. */ }
  }, []);

  const playTick = useCallback(() => {
    const context = audioRef.current;
    if (!context || context.state !== "running" || document.visibilityState === "hidden") return;
    const now = performance.now();
    if (now - lastTickAt.current < 115) return;
    lastTickAt.current = now;
    try {
      const time = context.currentTime;
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(750, time);
      oscillator.frequency.exponentialRampToValueAtTime(280, time + .08);
      filter.type = "lowpass";
      filter.frequency.value = 1600;
      gain.gain.setValueAtTime(.0001, time);
      gain.gain.exponentialRampToValueAtTime(.095, time + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, time + .105);
      oscillator.connect(filter).connect(gain).connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); filter.disconnect(); gain.disconnect(); };
      oscillator.start(time);
      oscillator.stop(time + .11);
    } catch { /* Audio must never interrupt a swipe. */ }
  }, []);

  useEffect(() => {
    // A click/tap anywhere can unlock Web Audio before a desktop wheel gesture.
    document.addEventListener("pointerdown", unlockSound, { passive: true });
    document.addEventListener("keydown", unlockSound);
    return () => {
      document.removeEventListener("pointerdown", unlockSound);
      document.removeEventListener("keydown", unlockSound);
      const context = audioRef.current;
      audioRef.current = null;
      if (context && context.state !== "closed") void context.close().catch(() => {});
    };
  }, [unlockSound]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (compact.current && !(event.target instanceof Element && event.target.closest("[data-active='true']"))) return;
      event.preventDefault();
      event.stopPropagation();
      unlockSound();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? stage.clientHeight : 1);
      destination.current += clamp(pixels / 165, -7, 7);
      wake.current();
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [unlockSound]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mobile = window.matchMedia(TOUCH_LAYOUT);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;

    const paint = () => {
      const nearest = wrap(Math.round(position.current));
      const maxDistance = compact.current ? 2.8 : 3.7;
      const step = spacing.current;
      // Geometry is cached by ResizeObserver; this loop only writes styles.
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const delta = distanceFrom(index, position.current);
        const distance = Math.abs(delta);
        const scale = Math.max(.41, 1 - distance * .215);
        const active = index === nearest;
        card.style.transform = `translate3d(0, ${delta * step}px, 0) scale(${scale})`;
        card.style.opacity = String(clamp((maxDistance - distance) * 1.7, 0, 1));
        card.style.zIndex = String(1000 - Math.round(distance * 100));
        card.style.setProperty("--wm-card-dim", String(Math.min(.22, distance * .065)));
        card.dataset.active = String(active);
      });
      if (nearest !== activeRef.current) {
        activeRef.current = nearest;
        setActiveIndex(nearest);
        playTick();
      }
    };

    const update = (time: number) => {
      frame = 0;
      const elapsed = lastTime ? Math.min(48, time - lastTime) : 16.67;
      lastTime = time;
      const diff = destination.current - position.current;
      const easing = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / (drag.current ? 42 : 78));
      position.current += diff * easing;
      if (Math.abs(destination.current - position.current) < .001) position.current = destination.current;
      if (Math.abs(position.current) > 90000 && !drag.current) {
        const loops = Math.trunc(position.current / TOTAL) * TOTAL;
        position.current -= loops;
        destination.current -= loops;
      }
      paint();
      if (position.current !== destination.current) frame = requestAnimationFrame(update);
    };
    const requestUpdate = () => {
      if (frame) return;
      lastTime = 0;
      frame = requestAnimationFrame(update);
    };
    const measure = () => {
      compact.current = mobile.matches;
      const height = stage.clientHeight;
      spacing.current = compact.current ? Math.min(124, height * .175) : Math.min(205, Math.max(105, height * .245));
      const cardWidth = Math.min(stage.clientWidth, 480, height * .62 * 4 / 3);
      stage.style.setProperty("--wm-mobile-card-width", `${cardWidth}px`);
      paint();
    };
    wake.current = requestUpdate;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    mobile.addEventListener("change", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mobile.removeEventListener("change", measure);
      wake.current = () => {};
      drag.current = null;
    };
  }, [playTick]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const touch = event.pointerType !== "mouse";
    const onCard = event.target instanceof Element && event.target.closest(".wm-menu-card[data-active='true']");
    // The rest of the stage is ordinary page space for fingers and pens.
    if ((touch || compact.current) && !onCard) return;
    suppressClick.current = false;
    const now = performance.now();
    drag.current = {
      pointerId: event.pointerId, touch, startX: event.clientX, startY: event.clientY,
      startTarget: touch ? position.current : destination.current,
      anchor: Math.round(destination.current), lastY: event.clientY, lastTime: now,
      velocity: 0, moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = drag.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dy = gesture.startY - event.clientY;
    const dx = gesture.startX - event.clientX;
    const now = performance.now();
    const elapsed = Math.max(1, now - gesture.lastTime);
    gesture.velocity = (gesture.lastY - event.clientY) / elapsed;
    gesture.lastY = event.clientY;
    gesture.lastTime = now;
    if (!gesture.moved && Math.hypot(dx, dy) < 8) return;
    if (!gesture.moved) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (Math.abs(dx) > Math.abs(dy)) return;
    destination.current = gesture.touch
      ? gesture.startTarget + clamp(dy / Math.max(80, spacing.current), -1.08, 1.08)
      : gesture.startTarget + dy / spacing.current;
    wake.current();
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const gesture = drag.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dy = gesture.startY - event.clientY;
    const dx = gesture.startX - event.clientX;
    suppressClick.current = gesture.moved;
    drag.current = null;
    if (gesture.touch && gesture.moved) {
      const velocity = performance.now() - gesture.lastTime < 100 ? gesture.velocity : 0;
      const vertical = Math.abs(dy) > Math.abs(dx);
      const deliberate = Math.abs(dy) >= 30 || (Math.abs(dy) >= 12 && Math.abs(velocity) >= .35);
      // A complete mobile gesture changes exactly one item, then centres it.
      destination.current = !cancelled && vertical && deliberate
        ? gesture.anchor + (dy > 0 ? 1 : -1)
        : gesture.anchor;
      wake.current();
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    suppressClick.current = false;
    if (event.key === "Enter" && event.target === event.currentTarget) {
      event.preventDefault();
      cardRefs.current[activeRef.current]?.click();
      return;
    }
    const direction = ["ArrowDown", "ArrowRight"].includes(event.key) ? 1
      : ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    destination.current = Math.round(destination.current) + direction;
    wake.current();
  };

  return (
    <section id="menu" className="wm-menu-section bg-[var(--cream)] text-[var(--monsoon)]" aria-label="Explore the Wassup Matcha menu">
      <div className="wm-menu-stage-shell">
        <div className="wm-menu-stage" ref={stageRef} tabIndex={0} role="region"
          aria-label="Menu cards. Swipe the centre card or use arrow keys to change drinks. Scroll in the space around the cards to continue through the page."
          onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={event => finishPointer(event)} onPointerCancel={event => finishPointer(event, true)}
          onLostPointerCapture={event => { if (event.target === event.currentTarget) finishPointer(event, true); }}
          onDragStart={event => event.preventDefault()}
          onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
          <div className="wm-menu-stack">
            {drinks.map((drink, index) => (
              <Link key={drink.slug} ref={element => { cardRefs.current[index] = element; }}
                href={`/stories/${drink.slug}`} className="wm-menu-card" draggable={false}
                data-active={index === activeIndex} data-lenis-prevent-touch={index === activeIndex ? "" : undefined}
                aria-hidden={index !== activeIndex} tabIndex={index === activeIndex ? 0 : -1}
                aria-label={`Know more about ${drink.name}`} style={{ opacity: index === 0 ? 1 : 0 }}>
                <img className="wm-menu-card__media" src={drink.image} alt="" draggable={false} loading="eager" />
                <span className="wm-menu-card__shade" aria-hidden="true" />
                <span className="wm-menu-card__caption">
                  <span className="wm-menu-card__name brand-display">{drink.name}</span>
                  <span className="wm-menu-card__action"><span className="wm-menu-card__more">KNOW MORE</span><ArrowUpRight size={21} strokeWidth={1.8} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{drinks[activeIndex].name}</span>
    </section>
  );
}
