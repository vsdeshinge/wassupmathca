import {ArrowUpRight, MapPin} from "lucide-react";
const address="344, 6th Main Road, Sector 6, HSR Layout, Bengaluru, Karnataka, India";
const mapsUrl="https://share.google/HojfgdjLI0c70EGTD";
const embed="https://www.google.com/maps?q="+encodeURIComponent(address)+"&output=embed";
export function Location(){return <section id="visit" className="bg-[#f9f7f4] px-5 py-24 text-[#1a3d4a] md:px-10 md:py-32"><div className="mx-auto max-w-[1500px]"><p className="text-xs uppercase tracking-[.25em] opacity-60">Find us</p><h2 className="brand-display mt-5 text-[clamp(3.1rem,8.5vw,7.2rem)] leading-[.95]">COME SAY WASSUP.</h2><div className="mt-12 grid gap-9 lg:grid-cols-2 lg:items-stretch"><div className="relative min-h-[380px] overflow-hidden border border-[#1a3d4a]/15 bg-[#dce5dc]">
  <iframe title="Interactive map showing Wassup Matcha in HSR Layout" src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full min-h-[420px] w-full border-0 opacity-90 [filter:grayscale(.65)_sepia(.12)_hue-rotate(65deg)_saturate(.65)_contrast(.92)]"/>
  <div className="pointer-events-none absolute left-4 top-4 rounded-none border border-[#1a3d4a]/15 bg-[#f9f7f4]/95 px-4 py-3 shadow-lg backdrop-blur-md sm:left-6 sm:top-6">
    <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#1a3d4a]/60">Find your matcha</p>
    <p className="brand-display mt-1 text-xl leading-tight text-[#1a3d4a]">WASSUP MATCHA</p>
    <p className="mt-1 text-xs text-[#1a3d4a]/75">HSR Layout · Bengaluru</p>
  </div>
  <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-[#1a3d4a] px-4 py-3 text-xs tracking-wide text-[#f9f7f4] shadow-lg sm:bottom-6 sm:right-6">Get directions <ArrowUpRight size={16}/></a>
</div><div className="flex flex-col justify-between border-t border-[#1a3d4a]/20 pt-6"><div><MapPin size={25}/><h3 className="brand-display mt-6 text-4xl">HSR LAYOUT, BENGALURU</h3><p className="mt-4 max-w-md text-lg leading-8">{address}</p></div><a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-12 inline-flex w-fit items-center gap-3 border-b border-current pb-2 text-sm uppercase tracking-widest">Open directions <ArrowUpRight size={18}/></a></div></div></div></section>}
