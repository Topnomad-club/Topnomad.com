"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { capturePageview, initializePosthog } from "./gpt_posthogClient";

export default function PostHogAnalytics() {
  const pathname = usePathname();
  useEffect(() => {
    let active = true;
    void initializePosthog().then(() => { if (active && pathname) capturePageview(pathname); }).catch(() => {});
    return () => { active = false; };
  }, [pathname]);
  return null;
}
