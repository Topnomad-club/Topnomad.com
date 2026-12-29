"use client";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import TransitionLink from "./gpt_TransitionLink";

/** Reuse the site's menu mark, colours, labels, and destinations. */
export function CompactNavMenu({ onLeave, compact = false, returnLink }: { onLeave?: () => boolean; compact?: boolean; returnLink?: ReactNode } = {}) {
  const id=useId(), wrap=useRef<HTMLDivElement>(null), toggle=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  const pathname=usePathname();
  useEffect(()=>{setOpen(false)},[pathname, compact]);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!wrap.current?.contains(e.target as Node))setOpen(false)};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();setOpen(false);toggle.current?.focus({preventScroll:true})}};
    document.addEventListener("pointerdown",outside);window.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",outside);window.removeEventListener("keydown",escape)};
  },[open]);
  const go=(e:MouseEvent)=>{
    if(onLeave&&!onLeave()){e.preventDefault();return}
    setOpen(false);
  };
  return <div className="gpt-compact-menu" ref={wrap} data-compact={compact || undefined}>
    <button ref={toggle} className="gpt-menu-button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls={id} type="button" onClick={()=>setOpen(x=>!x)}><span/><span/></button>
    {open&&<div className="gpt-mobile-menu gpt-compact-menu-panel" id={id} data-open>
      <p className="gpt-menu-label">Explore Top Nomads</p>
      <nav className="gpt-menu-primary" aria-label="Site menu">
        {returnLink}
        <TransitionLink href="/campaigns" onClick={go}>Trips</TransitionLink>
        <TransitionLink href="/services" onClick={go}>Services</TransitionLink>
        <a href="/#about" onClick={go}>About</a>
      </nav>
      <TransitionLink className="gpt-menu-cta" href="/plan" onClick={go}>Plan My Trip</TransitionLink>
    </div>}
  </div>;
}

/** A small duplicate only appears when the original header is no longer usable.
 * No page heights, transitions, or normal page headers are changed. */
export default function PersistentNavigation(){
  const pathname=usePathname();
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    if (pathname === "/plan") { setVisible(false); return; }
    let frame=0;
    const check=()=>{
      frame=0;
      if(document.querySelector('[data-gallery-viewer]')){setVisible(false);return}
      if(pathname==="/"){
        const hero=document.querySelector<HTMLElement>(".gpt-hero");
        if(hero){setVisible(window.scrollY>0&&hero.getBoundingClientRect().bottom<=0);return}
      }
      const headers=[...document.querySelectorAll<HTMLElement>(".gpt-nav,[data-gpt-nav-access]")];
      const usable=headers.some(header=>{
        if(header.closest("[inert]"))return false;
        const box=header.getBoundingClientRect();
        if(box.bottom<44||box.top>Math.min(110,window.innerHeight/3))return false;
        for(let el:HTMLElement|null=header;el;el=el.parentElement){const style=getComputedStyle(el);if(style.visibility==="hidden"||Number(style.opacity)<.55||style.display==="none")return false}
        return true;
      });
      setVisible(!usable);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(check)};
    check();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    window.addEventListener("gpt:scroll-restored",schedule);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("gpt:scroll-restored",schedule)};
  },[pathname]);
  if(!visible||pathname==="/plan")return null;
  const home=(e:React.MouseEvent)=>{if(pathname==="/"){e.preventDefault();window.scrollTo({top:0,behavior:"instant"})}};
  return <header className="gpt-persistent-nav" aria-label="Quick navigation">
    <a className="gpt-quick-home" href="/" aria-label="Top Nomads home" onClick={home}><img src="/brand/gpt_mark_color.png" width="29" height="30" alt=""/></a>
    <CompactNavMenu compact/>
  </header>;
}
