import type { ButtonHTMLAttributes } from "react";

// Firefox can restore a button's dynamic disabled state before React hydrates.
// Opt out of that restoration while retaining native disabled semantics.
const RESTORATION_ATTRIBUTES = { autoComplete: "off" } as const;

export default function PlanButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} {...RESTORATION_ATTRIBUTES} />;
}
