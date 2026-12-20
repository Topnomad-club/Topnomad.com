"use client";

import { useId, useState } from "react";
import { EMAIL_RE, NEWSLETTER } from "@/lib/content";
import s from "./NewsletterForm.module.css";

/* ==========================================================================
   THE NEWSLETTER FORM — one field, shared by both surfaces. Strategy review
   item 17 / founder's revision list item 4.iii (16 Sept): the zero-commitment
   opt-in that sits apart from the full enquiry form (see lib/content.ts
   NEWSLETTER for the copy record and app/api/newsletter/route.ts for what
   happens on submit).

   EMAIL, AND NOTHING ELSE — no name, phone, or topic. That is the one rule
   this component exists to enforce; do not add a second field to it.

   RENDERED TWICE ON THE LANDING PAGE — once inside NewsletterPopup, once
   inline in the Footer — so every id must be unique per mount (`useId`)
   rather than hard-coded, or the two labels would collide.

   `variant` only ever changes colour, never behaviour: "dark" sits on the
   Footer's ink ground, "light" sits on the popup's cream card. Both read
   from the same NEWSLETTER copy and post to the same endpoint. */

export function NewsletterForm({
  variant = "light",
  onSuccess,
}: {
  variant?: "dark" | "light";
  onSuccess?: () => void;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot — mirrors app/api/enquiry's pattern
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (company) {
      setStatus("success");
      onSuccess?.();
      return;
    }
    /* THIS FORM SETS `noValidate` (see the <form> below), which turns off
       the browser's own enforcement of the `required`/`type="email"`
       attributes still on the input — they stay for semantics and for
       assistive tech, but nothing stops a bare click of "Keep me posted" on
       an empty or malformed field from reaching here. Added 18 Sept,
       "on every form enforce validation": this is the one check that used
       to be missing, catching exactly what the two attributes below no
       longer do on their own. */
    if (!EMAIL_RE.test(email.trim())) {
      setError(NEWSLETTER.invalidEmail);
      return;
    }
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
      onSuccess?.();
    } catch {
      setStatus("idle");
      setError(NEWSLETTER.error);
    }
  };

  if (status === "success") {
    return (
      <p className={`${s.success} ${variant === "dark" ? s.dark : ""}`}>
        {NEWSLETTER.success}
      </p>
    );
  }

  return (
    <form
      className={`${s.form} ${variant === "dark" ? s.dark : ""}`}
      onSubmit={onSubmit}
      noValidate
    >
      {/* Honeypot — same convention as app/api/enquiry's `company` field.
          Real visitors never see or fill this. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className={s.hp}
        value={company}
        onChange={(e) => setCompany(e.target.value)}
      />

      <label className={s.field} htmlFor={`${id}-email`}>
        <span className={s.srOnlyLabel}>Email address</span>
        <input
          id={`${id}-email`}
          type="email"
          required
          placeholder={NEWSLETTER.placeholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : NEWSLETTER.cta}
        </button>
      </label>

      {error && <p className={s.error}>{error}</p>}
    </form>
  );
}
