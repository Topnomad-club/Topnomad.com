import { forwardRef } from "react";
import Image from "next/image";
import { JOURNEY_BANDS, TOUR_CARDS } from "./gpt_journeyToursData";
import TransitionLink from "./gpt_TransitionLink";

const THERE_BAND = JOURNEY_BANDS.find((band) => band.id === "there")!;

/**
 * Pure markup for Section 04, "Curated African Tours".
 * The THERE frame from Section 03 is transform-moved into card zero
 * by gpt_JourneyToursExperience, then crossfaded to this card's
 * identical image only after both measured frames align. Mobile and
 * reduced-motion modes use this image directly because the shared
 * element handoff is intentionally disabled there.
 */
const CuratedToursSection = forwardRef<HTMLElement>(function CuratedToursSection(_props, ref) {
  return (
    <section id="curated-tours" ref={ref} className="gpt-tours" aria-labelledby="gpt-tours-title">
      <div className="gpt-tours-copy">
        <h2 id="gpt-tours-title">
          <span className="gpt-rise">
            <span className="gpt-rise-i">Curated African Tours</span>
          </span>
        </h2>
        <div className="gpt-tours-actions">
          <TransitionLink id="gpt_plan_tours_cta" href="/plan?type=tour" className="gpt-tours-cta">
            <span>Explore African Tours</span>
          </TransitionLink>
          <TransitionLink id="gpt_plan_custom_cta" href="/plan?type=trip&region=africa" className="gpt-tours-cta-secondary">
            <span>Create a Custom Tour</span>
          </TransitionLink>
        </div>
      </div>

      <ul className="gpt-tours-stage">
        {TOUR_CARDS.map((card, index) => (
          <li className="gpt-tour-card" data-card={index} data-inherited={card.isInherited || undefined} key={card.id}>
            {card.isInherited ? (
              <div className="gpt-tour-media gpt-tour-media-inherited">
                <Image
                  className="gpt-tour-card-zero-photo gpt-band-photo-desktop"
                  src={THERE_BAND.expandedSrc ?? THERE_BAND.desktopSrc}
                  quality={86}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 780px) 92vw, 90vw"
                />
                <Image
                  className="gpt-tour-card-zero-photo gpt-band-photo-mobile"
                  src={THERE_BAND.mobileSrc}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 780px) 92vw, 1px"
                />
              </div>
            ) : (
              <div
                className={`gpt-tour-media${index === TOUR_CARDS.length - 1 ? " gpt-tour-media-final" : ""}`}
              >
                <Image
                  className="gpt-tour-image"
                  src={card.imageSrc!}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 780px) 78vw, 500px"
                />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="gpt-tours-transition-black" aria-hidden="true" />
    </section>
  );
});

export default CuratedToursSection;
