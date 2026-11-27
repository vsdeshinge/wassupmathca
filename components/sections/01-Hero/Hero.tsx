"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { MapPin, Instagram, BookOpen, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import "./hero.css";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const opacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.9, 0]);

  return (
    <section ref={ref} id="top" className="wm-hero relative h-[112svh] min-h-[570px] bg-[#1a3d4a] text-[#f9f7f4]">
      <div className="wm-hero-frame sticky top-0 h-[100svh] min-h-[570px] overflow-hidden">
        <div className="absolute inset-0 bg-[#1a3d4a]" />
        <motion.video
          style={{ scale, opacity: videoReady ? 1 : 0 }}
          autoPlay muted playsInline loop preload="metadata"
          poster="/video/hero/wassup-matcha-poster.jpg"
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoReady(false)}
          aria-label="Matcha being prepared"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/video/hero/wassup-matcha-hero.mp4" type="video/mp4" />
        </motion.video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#08161b]/30 via-transparent to-[#08161b]/60" />
        <motion.div style={{ opacity }} className="relative z-10 flex h-full flex-col justify-between px-5 pb-[max(26px,env(safe-area-inset-bottom))] pt-8 md:px-12 md:pb-10 md:pt-10">
          {/* The brand mark is anchored at the top-left, without changing the original asset. */}
          <a href="#top" aria-label="Wassup Matcha home" className="absolute left-5 top-6 z-20 flex w-[148px] items-center sm:w-[192px] md:left-12 md:top-10 md:w-[230px]">
            <Image src="/logo/wassup-matcha-navbar.png" alt="Wassup Matcha" width={851} height={452} priority className="h-auto w-full object-contain brightness-0 invert drop-shadow-[0_4px_16px_rgba(0,0,0,.28)]" />
          </a>
          {/* Mobile reserves a column for each group; actions stack at the right. */}
          <div className="wm-hero-footer absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-5 right-5 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:left-8 sm:right-8 md:bottom-10 md:left-12 md:right-12">
            <div className="wm-hero-hours min-w-0 text-left drop-shadow-md">
              <p className="text-[9px] tracking-[.07em] text-white/85 sm:text-[11px]">OPEN EVERY DAY</p>
              <p className="mt-1 text-[11px] font-semibold tracking-wide sm:text-sm md:text-base">11 AM – 9 PM</p>
            </div>
            <a href="#visit" className="wm-hero-location flex min-w-0 max-w-[32vw] items-center justify-center gap-1.5 text-center text-[10px] leading-tight text-white drop-shadow-md sm:text-xs md:max-w-[36vw] md:text-sm" aria-label="Visit us at 344, 6th Main Road, Sector 6, HSR Layout, Bengaluru">
              <MapPin size={17} className="shrink-0" strokeWidth={1.8}/><span className="wm-hero-address hidden sm:inline">344, 6th Main Road, Sector 6, HSR Layout</span><span className="wm-hero-location-label sm:hidden">Location</span>
            </a>
            <div className="wm-hero-actions flex min-w-0 items-center justify-end gap-1 sm:gap-2 md:gap-3">
              <a href="https://www.instagram.com/wassupmatcha_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="wm-hero-icon-action grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/55 bg-white/10 backdrop-blur-md transition-all hover:bg-white/25 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-10 sm:w-10"><Instagram size={17}/></a>
              <a href="#menu" aria-label="View menu" className="wm-hero-icon-action grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/55 bg-white/10 backdrop-blur-md transition-all hover:bg-white/25 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-10 sm:w-10"><BookOpen size={17}/></a>
              <a href="#gallery" className="wm-hero-discover inline-flex shrink-0 items-center gap-1 rounded-full border border-white/35 bg-black/15 px-2 py-2 text-[10px] backdrop-blur-sm transition-colors hover:bg-white/20 sm:px-3 sm:text-xs md:px-4 md:text-sm">Discover <ChevronDown size={14}/></a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
