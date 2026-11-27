"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { galleryStories, type GalleryStory } from "./content";

export function StoryVisual({ story, className = "", playVideo = true, priority = false }: { story: GalleryStory; className?: string; playVideo?: boolean; priority?: boolean }) {
  const [failedSlug, setFailedSlug] = useState<string | null>(null);
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[var(--cream)] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={story.media.image} alt={story.media.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {playVideo && story.media.type === "video" && story.media.video && failedSlug !== story.slug && (
        <video key={story.slug} src={story.media.video} poster={story.media.image} muted autoPlay loop playsInline preload="metadata"
          onError={() => setFailedSlug(story.slug)} className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
      )}
    </div>
  );
}

// Stable editorial size variants: larger portrait frames without hover-to-hover jitter.
export function galleryMediaDimensions(story: GalleryStory | null, availableWidth: number, availableHeight: number) {
  const sizes = [440, 420, 360, 400, 300, 320];
  const storyIndex = story ? galleryStories.findIndex(item => item.slug === story.slug) : 2;
  const preferred = sizes[Math.max(0, storyIndex) % sizes.length];
  // One calculation supplies BOTH frame dimensions and the placement bounds.
  // Resize and story changes therefore cannot position a new frame using the
  // previous story's smaller dimensions.
  const width = Math.max(0, Math.min(preferred, availableWidth, availableHeight * 3 / 4));
  return { width, height: width * 4 / 3 };
}

export type GalleryPreviewLimits = {
  minX: MotionValue<number>;
  maxX: MotionValue<number>;
  minY: MotionValue<number>;
  maxY: MotionValue<number>;
};

export function FloatingStoryMedia({ story, x, y, visible, direction, dimensions, limits }: {
  story: GalleryStory | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
  visible: boolean;
  direction: 1 | -1;
  dimensions: { width: number; height: number };
  limits: GalleryPreviewLimits;
}) {
  const springX = useSpring(x, { stiffness: 180, damping: 26, mass: .75 });
  const springY = useSpring(y, { stiffness: 180, damping: 26, mass: .75 });
  const reducedMotion = Boolean(useReducedMotion());
  const wasVisible = useRef(false);
  // Clamp the rendered spring too, not only its destination: during scroll or
  // resize an easing tail must not carry the enlarged frame past the viewport.
  const boundedX = useTransform<number, number>([springX, limits.minX, limits.maxX], ([value, min, max]) => Math.max(min, Math.min(value, max)));
  const boundedY = useTransform<number, number>([springY, limits.minY, limits.maxY], ([value, min, max]) => Math.max(min, Math.min(value, max)));
  useLayoutEffect(() => {
    if (visible && !wasVisible.current) {
      springX.jump(x.get());
      springY.jump(y.get());
    }
    wasVisible.current = visible;
  }, [visible, springX, springY, x, y]);
  // Position-following and entrance motion are separate layers: the media must
  // visibly fly in from its side rather than pop into place beside the cursor.
  const distance = 260 * direction;
  return (
    <motion.div aria-hidden="true" className="wm-gallery-cursor pointer-events-none absolute left-0 top-0 z-20 hidden lg:block"
      style={{ x: reducedMotion ? x : boundedX, y: reducedMotion ? y : boundedY }} initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: reducedMotion ? 0 : .17 }}>
      <div className="wm-gallery-preview-frame relative" style={{ width: dimensions.width, height: dimensions.height }}>
        <AnimatePresence mode="sync" initial={false}>
          {story && visible && (
            <motion.div key={story.slug} className="absolute inset-0 origin-center overflow-hidden rounded-none shadow-[0_20px_70px_rgba(26,61,74,.16)]"
              initial={{ opacity: 0, x: reducedMotion ? 0 : distance, scale: reducedMotion ? 1 : .30, rotate: reducedMotion ? 0 : 3 * direction }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, x: reducedMotion ? 0 : -distance * .7, scale: reducedMotion ? 1 : .4, rotate: reducedMotion ? 0 : -2 * direction }}
              transition={{ duration: reducedMotion ? 0 : .68, ease: [0.16, 1, 0.3, 1] }}>
              <StoryVisual story={story} priority/>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
