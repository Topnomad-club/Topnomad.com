"use client";

import { useEffect, useRef, useState } from "react";
import { createStandardMotion } from "./gpt_standardMotion";
import styles from "./gpt_StandardRecognition.module.css";

const promises = [
  { title: "Vetted & local", copy: "Trusted partners and a team on the ground everywhere we operate." },
  { title: "Responsive", copy: "Fast replies before you travel, and someone reachable while you are there." },
  { title: "Done for you", copy: "Research, bookings and quality control handled on our side, not yours." },
];

const organisations = [
  "FCTA Tourism Department",
  "Pan-African Psychology Union",
  "Overseas Tourism Promotion Ambassador of Liaocheng",
];

export default function StandardRecognitionSection() {
  const rootRef = useRef<HTMLElement>(null);
  const [phone, setPhone] = useState(false);
  const [promiseIndex, setPromiseIndex] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 780px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const organisationList = <ul className={styles.organisations}>
    {organisations.map((name) => <li key={name}><p data-standard-copy>{name}</p></li>)}
  </ul>;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void document.fonts.ready.then(() => {
      if (!cancelled) dispose = createStandardMotion(root);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section id="top-nomad-standard" className={styles.standard} ref={rootRef} aria-labelledby="gpt-standard-heading">
      <div className={styles.inner} data-standard-surface data-chapter-content>
        <h2 id="gpt-standard-heading" className={styles.heading} data-standard-copy data-standard-heading>
          The standard behind every journey.
        </h2>

        <figure className={styles.welcome} data-standard-photo>
          <picture className={styles.semantic}>
            <source media="(max-width: 1100px)" srcSet="/images/gpt_standard_welcome_mobile.webp" />
            <img src="/images/gpt_standard_welcome_desktop.webp" width={1200} height={900}
              alt="An arriving traveller welcomed by an on-the-ground coordinator, with a second team member holding the journey details."
              loading="lazy" decoding="async" />
          </picture>
          <div className={styles.strips} data-standard-strips aria-hidden="true">
            {Array.from({ length: 20 }, (_, index) => (
              <picture key={index} data-standard-strip>
                <source media="(max-width: 1100px)" srcSet="/images/gpt_standard_welcome_mobile.webp" />
                <img src="/images/gpt_standard_welcome_desktop.webp" alt="" width={1200} height={900}
                  loading="lazy" decoding="async" draggable="false" />
              </picture>
            ))}
          </div>
        </figure>

        {phone && <div className={styles.picker} role="group" aria-label="Our standards">
          {promises.map((promise, index) => <button type="button" key={promise.title} aria-controls={`gpt-standard-promise-${index}`} aria-pressed={promiseIndex === index} onClick={() => setPromiseIndex(index)}>{promise.title}</button>)}
        </div>}
        <div className={styles.promises} data-standard-promises data-phone-picker={phone || undefined}>
          {promises.map((promise, index) => (
            <div className={styles.promise} id={`gpt-standard-promise-${index}`} key={promise.title} data-standard-promise data-phone-active={phone ? promiseIndex === index : undefined} aria-hidden={phone && promiseIndex !== index || undefined}>
              <h3 data-standard-copy>{promise.title}</h3>
              <p data-standard-copy>{promise.copy}</p>
            </div>
          ))}
        </div>

        <div className={styles.recognition} data-standard-recognition>
          <h3 className={styles.recognitionHeading} data-standard-copy>We work with</h3>
          {organisationList}
        </div>


      </div>
    </section>
  );
}
