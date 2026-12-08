"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { drinks } from "./content";
import "./menu-stack.css";
import { MobilePanorama } from "./MobilePanorama";

const slots = [-3,-2,-1,0,1,2,3,4];
const wrap = (n:number) => ((n % drinks.length) + drinks.length) % drinks.length;
function projection(a:number) {
  const s=Math.sin(a), c=Math.cos(a);
  const x=500+350*s, y=300+96*c;
  const scale=.88+.12*c;
  const width=Math.max(.035,Math.abs(c))*scale;
  const shear=-.29*s*Math.sign(c||1);
  return {transform:`matrix(${width},${shear},0,${scale},${x-100*width},${y-65*scale-100*shear})`,zIndex:1000+Math.round(c*100)};
}
export function MenuPreview() {
  const section=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const position=useRef(0);
  const [phase,setPhase]=useState(0);
  const [scale,setScale]=useState(.65);
  // One complete cycle through the nine drinks, controlled by page scroll.
  // The existing eight-panel projection and card design are unchanged.
  const step=(dir:number)=>{
    const el=section.current;
    if(!el)return;
    const range=Math.max(1,el.offsetHeight-el.firstElementChild!.getBoundingClientRect().height);
    const next=Math.max(0,Math.min(drinks.length,Math.round(position.current)+dir));
    window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+range*next/drinks.length,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  useEffect(()=>{
    const el=stage.current, chapter=section.current;
    if(!el||!chapter)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const resize=()=>setScale(Math.min(el.clientWidth/1000,el.clientHeight/620));
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    let visible=false;
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;},{threshold:0});io.observe(chapter);
    let last=0,raf=0;
    const animate=(now:number)=>{
      const dt=Math.min(50,now-(last||now));last=now;
      if(visible&&!document.hidden){
        const range=Math.max(1,chapter.offsetHeight-chapter.firstElementChild!.getBoundingClientRect().height);
        const target=Math.max(0,Math.min(1,-chapter.getBoundingClientRect().top/range))*drinks.length;
        const next=reduced.matches?target:position.current+(target-position.current)*(1-Math.exp(-dt/85));
        const settled=Math.abs(next-target)<.001?target:next;
        if(Math.abs(settled-position.current)>.0001){position.current=settled;setPhase(settled);}
      }
      raf=requestAnimationFrame(animate);
    };
    raf=requestAnimationFrame(animate);
    return()=>{ro.disconnect();io.disconnect();cancelAnimationFrame(raf);};
  },[]);
  // Recycle only at the rear of the ring. Eight physical panels; all nine source stories remain available.
  const base=Math.floor(phase), fraction=phase-base;
  return <div id="menu"><section ref={section} className="wm-ring-chapter wm-desktop-menu" aria-label="Explore the Wassup Matcha menu">
    <div className="wm-ring-section">
    <div ref={stage} className="wm-ring-stage" role="region" aria-label="Circular drinks menu. Scroll or use arrow controls to browse." onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}}}>
      <div className="wm-ring-space" style={{transform:`translate(-50%, -50%) scale(${scale})`}}>
        {slots.map(slot=>{
          const offset=slot;
          const index=base+offset;
          const drink=drinks[wrap(index)];
          return <Link key={((index%8)+8)%8} href={`/stories/${drink.slug}`} className="wm-ring-card" style={projection((offset-fraction)*Math.PI/4)} aria-label={`Explore ${drink.name}`} draggable={false}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={drink.image} alt={drink.name} draggable={false} className="wm-ring-card__image"/>
            <span className="wm-ring-card__overlay"><span className="wm-ring-card__category">{drink.category}</span><span className="wm-ring-card__title brand-display">{drink.name}</span><span className="wm-ring-card__cta">Explore story <ArrowUpRight size={14}/></span></span>
          </Link>;
        })}
      </div>
    </div>
    <div className="wm-ring-controls" aria-label="Menu navigation"><button type="button" onClick={()=>step(-1)} aria-label="Previous drink"><ArrowLeft size={23}/></button><button type="button" onClick={()=>step(1)} aria-label="Next drink"><ArrowRight size={23}/></button></div>
    </div>
  </section><MobilePanorama/></div>;
}
