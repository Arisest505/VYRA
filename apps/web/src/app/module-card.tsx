"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { X, ZoomIn, Smartphone, MonitorPlay, Gamepad2, SlidersHorizontal, Palette, Crown } from "lucide-react";
const icons={Conexión:Smartphone,Video:MonitorPlay,Mapeador:Gamepad2,Perfiles:SlidersHorizontal,Apariencia:Palette,"Ryses Plus":Crown};
type Props={title:string;body:string;image:string;icon:string};
export function ModuleCard({title,body,image,icon}:Props){
 const Icon=icons[icon as keyof typeof icons] ?? Smartphone;
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);document.body.style.overflow="hidden";return()=>{window.removeEventListener("keydown",close);document.body.style.overflow=""}},[open]);
 return <><button type="button" onClick={()=>setOpen(true)} aria-label={`Ampliar captura de ${title}`} className="group overflow-hidden rounded-2xl border border-white/[.08] bg-white/[.025] text-left transition hover:border-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><div className="relative aspect-[16/10] overflow-hidden bg-[#111214]"><Image src={image} alt={`Captura del módulo ${title} de Ryses`} fill sizes="(max-width: 640px) 100vw, 40vw" className="object-contain p-1 transition duration-500 group-hover:scale-[1.02]"/><span className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-black/70 p-2 text-white/75 opacity-0 transition group-hover:opacity-100"><ZoomIn size={14}/></span></div><div className="p-4"><div className="mb-3 flex items-center gap-2 text-white/50"><Icon size={15}/><h3 className="text-sm font-medium text-white/90">{title}</h3></div><p className="text-xs leading-5 text-white/45">{body}</p></div></button>{open&&<div role="dialog" aria-modal="true" aria-label={`Captura de ${title}`} onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"><div className="relative flex max-h-full max-w-6xl items-center justify-center"><Image src={image} alt={`Captura ampliada del módulo ${title} de Ryses`} width={1920} height={1080} className="max-h-[88vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"/><button autoFocus type="button" onClick={()=>setOpen(false)} aria-label="Cerrar imagen" className="absolute -right-2 -top-2 rounded-full border border-white/20 bg-[#171719] p-3 text-white shadow-xl transition hover:bg-white hover:text-black sm:-right-4 sm:-top-4"><X size={18}/></button></div></div>}</>;
}


