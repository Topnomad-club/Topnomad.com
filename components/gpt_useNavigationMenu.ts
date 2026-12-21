"use client";

import { useEffect, useRef, useState } from "react";

/** One focus owner for the responsive navigation, with native page scrolling. */
export function useNavigationMenu() {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const header = headerRef.current;
    if (!header) return;
    const mobileMenu = header.querySelector<HTMLElement>(".gpt-mobile-menu")
      ?? header.parentElement?.querySelector<HTMLElement>(".gpt-mobile-menu");
    const contains = (node: Node | null) => header.contains(node) || Boolean(mobileMenu?.contains(node));
    const toggle = header.querySelector<HTMLButtonElement>(".gpt-nav-right .gpt-menu-button");
    const close = () => {
      setMenuOpen(false);
      toggle?.focus({ preventScroll: true });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key !== "Tab") return;
      const controls = [...Array.from(header.querySelectorAll<HTMLElement>("a[href], button, summary")),
        ...(mobileMenu && !header.contains(mobileMenu) ? Array.from(mobileMenu.querySelectorAll<HTMLElement>("a[href], button, summary")) : [])]
        .filter(node => {
          if (node.tabIndex < 0 || !node.getClientRects().length) return false;
          for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) {
            const style = getComputedStyle(ancestor);
            if (style.visibility === "hidden" || style.opacity === "0") return false;
          }
          return true;
        });
      if (!controls.length) return;
      // The homepage menu follows hero content in DOM order. Own every Tab,
      // not just the end stops, so the underlying hero CTA cannot take focus.
      event.preventDefault();
      const index = controls.indexOf(document.activeElement as HTMLElement);
      const next = index < 0 ? (event.shiftKey ? controls.length - 1 : 0)
        : (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
      controls[next].focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!contains(event.target as Node)) setMenuOpen(false);
    };
    const breakpoint = window.matchMedia("(max-width: 780px)");
    const onBreakpoint = () => close();
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    breakpoint.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      breakpoint.removeEventListener("change", onBreakpoint);
    };
  }, [menuOpen]);

  return { headerRef, menuOpen, setMenuOpen };
}
