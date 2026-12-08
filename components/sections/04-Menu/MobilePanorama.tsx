"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { drinks } from "./content";

const wrap=(n:number)=>((n%drinks.length)+drinks.length)%drinks.length;
export function MobilePanorama(){
 const chapter=useRef<HTMLElement>(null), sticky=useRef<HTMLDivElement>(null), stage=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null);
 const stepRef=useRef<(n:number)=>void>(()=>{});
 const [active,setActive]=useState(0);
 const router=useRouter();
 useEffect(()=>{
  const el=chapter.current!, panel=sticky.current!, surface=stage.current!, cv=canvas.current!;
  const ctx=cv.getContext('2d',{alpha:false}); if(!ctx)return;
  const mobile=matchMedia('(max-width:767px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,pitch=0,cw=0,ch=0,position=0,last=0,raf=0,current=-1,visible=false,dirty=true,disposed=false;
  let drag:{id:number;x:number;y:number;start:number;startY:number;axis:string|null;startScroll:number}|null=null;
  const imgs=drinks.map(d=>{const local=new Image();local.onload=()=>{dirty=true};local.src=`/images/menu-fallback/${d.slug}.jpg`;const remote=new Image();remote.onload=()=>{if(!disposed){local.src=remote.src;dirty=true}};remote.src=d.image;return local});
  const range=()=>Math.max(1,el.offsetHeight-panel.offsetHeight);
  const start=()=>window.scrollY+el.getBoundingClientRect().top;
  const progress=()=>Math.max(0,Math.min(1,-el.getBoundingClientRect().top/range()))*drinks.length;
  const go=(p:number,behavior:ScrollBehavior='auto')=>window.scrollTo({top:start()+Math.max(0,Math.min(drinks.length,p))*range()/drinks.length,behavior});
  function resize(){const r=surface.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx!.setTransform(d,0,0,d,0,0);cw=w*.46;pitch=cw+5;ch=Math.min(cw*1.31,h*.72);dirty=true;}
  // Exact shared-surface deformation and texture sampling from approved HTML.
  function bend(x:number){const t=Math.min(1.2,Math.abs((x-w/2)/(w/2)));const q=Math.pow(Math.max(0,(t-.36)/.64),2.65);return {top:h*.53-ch/2-q*h*.25,bottom:h*.53+ch/2+q*h*.075};}
  function draw(){if(!pitch)return;ctx!.fillStyle='#f9f7f4';ctx!.fillRect(0,0,w,h);const base=Math.floor(position),reach=Math.ceil(w/pitch/2)+2;for(let k=base-reach;k<=base+reach;k++){const left=w/2+(k-position)*pitch-cw/2;if(left>w||left+cw<0)continue;const img=imgs[wrap(k)];if(!img.complete||!img.naturalWidth)continue;const ratio=cw/ch;let sw=img.naturalWidth,sh=img.naturalHeight;if(sw/sh>ratio)sw=sh*ratio;else sh=sw/ratio;const sx=(img.naturalWidth-sw)/2,sy=(img.naturalHeight-sh)/2;const n=Math.ceil(cw/1.4);for(let j=0;j<n;j++){const x=left+j*cw/n,dx=cw/n,b=bend(x+dx/2);ctx!.drawImage(img,sx+j*sw/n,sy,sw/n,sh,x,b.top,dx+.35,b.bottom-b.top);}}const a=wrap(Math.round(position));if(a!==current){current=a;setActive(a);}}
  function tick(now:number){const dt=Math.min(32,now-(last||now));last=now;if(mobile.matches&&visible&&!document.hidden&&w){const target=progress();const next=reduced.matches?target:position+(target-position)*(1-Math.exp(-dt/105));const settled=Math.abs(target-next)<.0005?target:next;if(dirty||settled!==position){position=settled;draw();dirty=false;}}raf=requestAnimationFrame(tick);}
  const ro=new ResizeObserver(resize);ro.observe(surface);resize();const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true});io.observe(el);raf=requestAnimationFrame(tick);
  stepRef.current=n=>go(Math.round(progress())+n,reduced.matches?'auto':'smooth');
  function down(e:PointerEvent){if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.clientX,startY:e.clientY,axis:null,startScroll:progress()};}
  function move(e:PointerEvent){if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.start,dy=e.clientY-drag.startY;if(!drag.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(drag.axis==='x')surface.setPointerCapture(e.pointerId);}if(drag.axis==='x'&&pitch)go(drag.startScroll-dx/pitch);}
  function end(e:PointerEvent){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(e.type!=='pointerup'||d.axis||!pitch)return;const rect=surface.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,k=Math.round(position+(x-w/2)/pitch),b=bend(x);if(Math.abs(x-(w/2+(k-position)*pitch))<=cw/2&&y>=b.top&&y<=b.bottom)router.push(`/stories/${drinks[wrap(k)].slug}`);}
  surface.addEventListener('pointerdown',down);surface.addEventListener('pointermove',move);surface.addEventListener('pointerup',end);surface.addEventListener('pointercancel',end);surface.addEventListener('lostpointercapture',end);
  return()=>{disposed=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();surface.removeEventListener('pointerdown',down);surface.removeEventListener('pointermove',move);surface.removeEventListener('pointerup',end);surface.removeEventListener('pointercancel',end);surface.removeEventListener('lostpointercapture',end);};
 },[router]);
 return <section ref={chapter} className="wm-panorama-chapter" aria-label="Explore the drinks menu"><div ref={sticky} className="wm-panorama-sticky"><div ref={stage} className="wm-panorama-stage" role="region" tabIndex={0} aria-label="Scroll or swipe to browse drinks" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepRef.current(e.key==='ArrowRight'?1:-1)}}}><canvas ref={canvas} aria-hidden="true"/></div><div className="wm-panorama-meta"><Link className="brand-display wm-panorama-name" href={`/stories/${drinks[active].slug}`}>{drinks[active].name}</Link><p>Scroll or swipe to explore</p><div className="wm-panorama-nav"><button type="button" aria-label="Previous drink" onClick={()=>stepRef.current(-1)}>←</button><span>{String(active+1).padStart(2,'0')} / {String(drinks.length).padStart(2,'0')}</span><button type="button" aria-label="Next drink" onClick={()=>stepRef.current(1)}>→</button></div></div></div></section>;
}
