"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_DIAL_ISO, DIAL_CODES } from "@/lib/content";
import s from "./ContactChannelField.module.css";

/* ==========================================================================
   WhatsApp is a phone number. Telegram is a username. Treating "WhatsApp /
   Telegram" as one plain text field — the original build's own shape —
   asked the visitor to somehow know which format to type into a box that
   gave no hint either way. Client's direction, 27 Aug: a real channel
   picker, a country-code selector for the number case, a proper username
   field for the other, and validation that actually matches which one is
   showing.

   THE FLAG IS COMPUTED, NOT HAND-TYPED. A flag emoji is two Unicode
   regional-indicator characters mapped from the ISO-2 code — see
   `flagOf()` — so DIAL_CODES in lib/content.ts only has to carry
   {iso, name, code} and can't drift out of sync with its own flag. */

function flagOf(iso: string) {
  return String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
}

type Channel = "whatsapp" | "telegram";

const PHONE_MIN = 6;
const PHONE_MAX = 13;
/* Telegram's own public rule: 5-32 characters, starts with a letter,
   letters/digits/underscores only. */
const TELEGRAM_RE = /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/;

function digitsOnly(v: string) {
  return v.replace(/\D/g, "");
}

export function ContactChannelField({
  onChange,
  error,
}: {
  onChange: (v: string) => void;
  error?: boolean;
}) {
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [dialIso, setDialIso] = useState(DEFAULT_DIAL_ISO);
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [touched, setTouched] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const dial = DIAL_CODES.find((d) => d.iso === dialIso) ?? DIAL_CODES[0];
  const phoneDigits = digitsOnly(phone);
  const phoneValid = phoneDigits.length >= PHONE_MIN && phoneDigits.length <= PHONE_MAX;
  const handle = username.replace(/^@/, "").trim();
  const telegramValid = TELEGRAM_RE.test(handle);
  const valid = channel === "whatsapp" ? phoneValid : telegramValid;

  /* The composed value is what the rest of the form (and the email the
     API route sends) actually sees — only written once it is genuinely
     valid, so an in-progress or malformed entry reads to the parent's own
     validator exactly like an empty field rather than a silently wrong
     one. */
  useEffect(() => {
    if (channel === "whatsapp") {
      onChange(phoneValid ? `WhatsApp: +${dial.code} ${phoneDigits}` : "");
    } else {
      onChange(telegramValid ? `Telegram: @${handle}` : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, dial.code, phoneDigits, telegramValid, handle]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = useMemo(
    () =>
      DIAL_CODES.filter(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) || d.code.includes(query)
      ),
    [query]
  );

  const showFormatError = touched && !valid && (channel === "whatsapp" ? phone.length > 0 : username.length > 0);

  return (
    <div className={s.wrap}>
      <div className={s.tabs} role="tablist" aria-label="Contact channel">
        <button
          type="button"
          role="tab"
          aria-selected={channel === "whatsapp"}
          className={s.tab}
          data-active={channel === "whatsapp" || undefined}
          onClick={() => setChannel("whatsapp")}
        >
          WhatsApp
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={channel === "telegram"}
          className={s.tab}
          data-active={channel === "telegram" || undefined}
          onClick={() => setChannel("telegram")}
        >
          Telegram
        </button>
      </div>

      {channel === "whatsapp" ? (
        <div className={s.phoneRow} data-error={(error || showFormatError) || undefined}>
          <div className={s.dialWrap} ref={wrapRef}>
            <button
              type="button"
              className={s.dialTrigger}
              aria-expanded={open}
              onClick={() => {
                setOpen((v) => !v);
                if (!open) requestAnimationFrame(() => searchRef.current?.focus());
              }}
            >
              <span aria-hidden="true">{flagOf(dial.iso)}</span>
              <span>+{dial.code}</span>
              <svg width="10" height="7" viewBox="0 0 10 7" fill="none" className={s.dialChevron} data-open={open || undefined}>
                <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>

            {open && (
              <div className={s.dialDropdown}>
                <input
                  ref={searchRef}
                  type="text"
                  className={s.dialSearch}
                  placeholder="Search country or code…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className={s.dialList}>
                  {filtered.map((d) => (
                    <button
                      type="button"
                      key={d.iso}
                      className={s.dialItem}
                      data-selected={d.iso === dialIso || undefined}
                      onClick={() => {
                        setDialIso(d.iso);
                        setOpen(false);
                        setQuery("");
                      }}
                    >
                      <span aria-hidden="true">{flagOf(d.iso)}</span>
                      <span className={s.dialItemName}>{d.name}</span>
                      <span className={s.dialItemCode}>+{d.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <input
            type="tel"
            className={s.phoneInput}
            placeholder="800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setTouched(true)}
          />
        </div>
      ) : (
        <div className={s.telegramRow} data-error={(error || showFormatError) || undefined}>
          <span className={s.telegramAt} aria-hidden="true">
            @
          </span>
          <input
            type="text"
            className={s.telegramInput}
            placeholder="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setTouched(true)}
          />
        </div>
      )}

      {showFormatError && (
        <p className={s.formatError}>
          {channel === "whatsapp"
            ? "That doesn't look like a full number. Include the area code."
            : "Telegram usernames are 5+ characters, start with a letter, and use only letters, numbers and underscores."}
        </p>
      )}
    </div>
  );
}
