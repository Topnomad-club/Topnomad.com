"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { usePageTransition } from "./gpt_PageTransitionProvider";

export default function TransitionLink({ href, onClick, children, returnToSource = false, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; returnToSource?: boolean }) {
  const { navigate } = usePageTransition();
  function activate(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === "_blank") return;
    event.preventDefault();
    navigate(href, props.id ? `#${props.id}` : undefined, returnToSource);
  }
  return <a {...props} href={href} onClick={activate}>{children}</a>;
}
