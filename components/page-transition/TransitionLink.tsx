"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { usePageTransition } from "./PageTransition";

/* A real link (§35: "Links must be real links"). It keeps its href, so it is
   focusable, middle-clickable, openable in a new tab and crawlable. The
   transition only intercepts a plain left click — every other interaction
   falls through to the browser. */

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  returnToSource?: boolean;
};

export function TransitionLink({ href, children, onClick, returnToSource = false, ...rest }: Props) {
  const { navigate } = usePageTransition();

  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        /* let the browser handle new-tab, download, modified clicks */
        if (
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0 ||
          rest.download !== undefined ||
          rest.target === "_blank"
        ) {
          return;
        }
        if (/^https?:\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:")) {
          return;
        }
        e.preventDefault();
        navigate(href, rest.id ? `#${rest.id}` : undefined, returnToSource);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
