import { forwardRef } from "react";
import Image from "next/image";
import CampaignGlyph from "./gpt_CampaignGlyph";
import { JOURNEY_BANDS } from "./gpt_journeyToursData";

/**
 * Pure markup for Section 03, "The whole journey, handled."
 * Owns no motion of its own. gpt_JourneyToursExperience measures
 * and animates these nodes via scoped selectors inside its single
 * gsap.context. This component only renders the settled, readable
 * DOM that is correct with no JS at all.
 */
const JourneyActsSection = forwardRef<HTMLElement>(function JourneyActsSection(_props, ref) {
  return (
    <section
      id="journeys"
      ref={ref}
      className="gpt-acts"
      aria-labelledby="gpt-acts-title"
    >
      <span id="services" className="gpt-section-anchor" aria-hidden="true" />
      <div className="gpt-acts-intro">
        <h2 id="gpt-acts-title">
          <span className="gpt-rise">
            <span className="gpt-rise-i">The whole journey, handled.</span>
          </span>
        </h2>
        <p className="gpt-acts-lede">
          <span className="gpt-rise">
            <span className="gpt-rise-i">
              From the first question to the final arrival, one team keeps every part moving
              together.
            </span>
          </span>
        </p>
      </div>

      <div className="gpt-acts-connector" aria-hidden="true">
        <span className="gpt-connector-slot" data-slot="0">
          BEFORE
        </span>
        <svg
          className="gpt-connector-arrow"
          data-arrow="0"
          viewBox="0 0 120 8"
          preserveAspectRatio="none"
        >
          <path className="gpt-connector-arrow-line" d="M0 4 H112" />
          <path className="gpt-connector-arrow-head" d="M106 1 L113 4 L106 7" />
        </svg>
        <span className="gpt-mobile-connector-arrow"><CampaignGlyph name="arrow-down" size={20} /></span>
        <span className="gpt-connector-slot" data-slot="1">
          BETWEEN
        </span>
        <svg
          className="gpt-connector-arrow"
          data-arrow="1"
          viewBox="0 0 120 8"
          preserveAspectRatio="none"
        >
          <path className="gpt-connector-arrow-line" d="M0 4 H112" />
          <path className="gpt-connector-arrow-head" d="M106 1 L113 4 L106 7" />
        </svg>
        <span className="gpt-mobile-connector-arrow"><CampaignGlyph name="arrow-down" size={20} /></span>
        <span className="gpt-connector-slot" data-slot="2">
          THERE
        </span>
      </div>

      <div className="gpt-acts-bands">
        {JOURNEY_BANDS.map((band, index) => {
          const isThere = band.id === "there";
          const mediaClassName = isThere ? "gpt-band-media gpt-there-frame" : "gpt-band-media";

          const photos = (
            <>
              <Image
                className="gpt-band-photo gpt-band-photo-desktop"
                src={band.desktopSrc}
                quality={86}
                alt={band.desktopAlt}
                fill
                sizes="100vw"
              />
              {band.expandedSrc && (
                <Image
                  className="gpt-band-photo gpt-band-photo-expanded"
                  src={band.expandedSrc}
                  quality={86}
                  alt={band.desktopAlt}
                  fill
                  sizes="(min-width: 781px) 100vw, 1px"
                />
              )}
              <Image
                className="gpt-band-photo gpt-band-photo-mobile"
                src={band.mobileSrc}
                alt={band.mobileAlt}
                fill
                sizes="(max-width: 780px) 100vw, 1px"
              />
            </>
          );

          return (
            <article className="gpt-band" data-band={band.id} data-index={index} key={band.id}>
              <div className={mediaClassName} data-there-frame={isThere ? "true" : undefined}>
                <div className={isThere ? "gpt-band-imgwrap gpt-there-imgwrap" : "gpt-band-imgwrap"}>
                  {photos}
                </div>
                <div className="gpt-band-scrim" aria-hidden="true" />
              </div>
              <div className="gpt-band-text">
                <h3 className="gpt-band-label">
                  <span className="gpt-band-label-i">{band.label}</span>
                </h3>
                <p className="gpt-band-copy">
                  <span className="gpt-rise">
                    <span className="gpt-rise-i">{band.copy}</span>
                  </span>
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <p className="gpt-acts-promise">
        <span className="gpt-rise">
          <span className="gpt-rise-i">You choose where. We hold the rest.</span>
        </span>
      </p>
    </section>
  );
});

export default JourneyActsSection;
