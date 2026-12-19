"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function HomeShortcut() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const brand = document.querySelector('a[aria-label="Top Nomads home"], [data-home-link]');
    if (!brand) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio < 0.7);
    }, { threshold: [0, 0.7, 1] });
    observer.observe(brand);
    return () => observer.disconnect();
  }, [pathname]);

  if (!visible && pathname !== "/" && !pathname.endsWith("/gallery")) return null;
  return <a className="gpt-home-shortcut" href={pathname === "/" ? "#top" : "/"}>
    <img src="/brand/gpt_mark_color.png" width="24" height="24" alt="" />
    Home
  </a>;
}

