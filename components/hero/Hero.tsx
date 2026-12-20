import s from "./Hero.module.css";

/* THE HERO IS NOW VIDEO, NOT A PHOTOGRAPH — client-provided footage, 26 Aug
 * (public/video/hero_vid.MOV). Two things about the source mattered before
 * it could just be dropped in:
 *
 * SIZE. An 85MB HEVC .MOV at 844×474/60fps — a codec many browsers do not
 * decode in <video> at all, and a bitrate (16.5 Mbps) wildly disproportionate
 * to that resolution. Delivered here as H.264 at the source's own
 * resolution, 30fps, two tiers; nothing is upscaled past what the footage
 * actually contains. The 85MB master stays local (see .gitignore) rather
 * than in the repo — the same "masters aren't delivery files" rule
 * next.config.ts already states for the image pipeline.
 *
 * CONTENT. This is not raw B-roll — it is a produced multi-scene reel (an
 * overwater deck, an aerial mosque, a beach, a canyon overlook, zebras, and
 * more) that opens with a baked-in "Africa Handled" title card fading in
 * over the first scene. That card would have sat directly under this
 * file's own HTML headline, which now says almost the same thing — a
 * duplicate title, not a design choice. The delivered files are trimmed to
 * start at 3.0s, exactly past where that card finishes crossfading into the
 * second scene, so the loop never shows it.
 *
 * Every remaining scene also carries its own baked-in location tag
 * ("Nigeria.", "South Africa", …) in the same fixed top-left position —
 * which is exactly where the nav's own hamburger sits. A `.scrimCorner`
 * blur patch tried to suppress that; once its `backdrop-filter` bug was
 * fixed (it had been silently compiling out of the bundle, so the patch
 * was never actually blurring anything in the build being reviewed) the
 * patch itself turned out to read as its own defect — a static dark
 * smudge sitting over the corner of every scene, cut off hard rather than
 * blending, worse than the tag it was hiding. Removed on the client's
 * direction, 26 Aug. Flagged, not silently dropped: the location tags are
 * still there on every scene, and a watermark-free source is still the
 * real fix.
 *
 * No separate mobile composition exists the way HERO-01-M was a
 * separately-shot 4:5 photograph — one continuous clip, object-fit: cover
 * with object-position doing the work at narrow widths instead.
 *
 * THE HERO CARRIES NO TEXT — client brief, 16 Sept, merge of / and /start:
 * "The hero carries no text. No headline, no subheadline, no button. Video
 * and the brand mark only." HeroText.tsx is UNMOUNTED, not deleted — see
 * that file's own header for where its headline role went (the new OFFER
 * section, components/offer/Offer.tsx, the first thing below the fold) and
 * why the file is kept rather than removed. */
export function Hero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.shot}>
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/video/hero-video-poster.webp"
          aria-hidden="true"
        >
          <source
            media="(max-width: 760px)"
            src="/video/hero-video-480.mp4"
            type="video/mp4"
          />
          <source src="/video/hero-video-844.mp4" type="video/mp4" />
        </video>
      </div>

      {/* A constant ambient dim, not scroll-linked — this is a cut-heavy,
          varied-brightness reel (bright beach one moment, a dark canyon
          silhouette the next), not one calm exposure, so the white nav and
          headline need a floor of contrast that holds across every scene
          rather than one gradient tuned for a single photograph. */}
      <div className={s.ambient} aria-hidden="true" />

      {/* Scroll-linked colour fade — §11's takeover reads as a physical
          surface rising; this is the second, separate cue the client asked
          for on top of it: the footage drains toward the brand's darkest
          ground as the reader commits to scrolling, rather than staying at
          full colour right up to the moment the sheet's edge reaches it.
          Driven by the same --k HeroTakeover already writes. */}
      <div className={s.scrollFade} aria-hidden="true" />

      <div className={s.scrimT} aria-hidden="true" />

      {/* THE NAV IS NO LONGER RENDERED HERE — see app/page.tsx, which mounts
          it as a sibling of the whole takeover. Founder's revision list item
          2, 15 Sept: the bar has to stay reachable for the life of the page.
          `.hero` is `position: sticky`, and a sticky box ALWAYS establishes a
          stacking context, so a nav mounted inside it had its `z-index: 40`
          scoped to that context — the cream `.sheet` (z-index 5, a sibling of
          `.heroTrack`) then painted straight over it, and the menu button
          stopped being hittable the moment the sheet arrived. Making the bar
          `position: fixed` was necessary but not sufficient; fixed escapes
          `overflow: hidden`, it does not escape a stacking context. Mounting
          it outside the hero is what actually fixes it. */}
    </section>
  );
}

export { s as heroStyles };
