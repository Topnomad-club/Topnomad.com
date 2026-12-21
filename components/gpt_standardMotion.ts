import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Assigned sources: Terrene Copy / FeaturedProjects and Codegrid AnimatedImage.
// No pin here. ChapterPauses owns the brief hold; SectionHandoffs owns the
// outgoing FBM cover to FAQ. Campaigns now live earlier, immediately after Africa.
export function createStandardMotion(root: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const completed = { intro: false, recognition: false, image: false };
  const completedPromises = new Set<number>();
  let context: gsap.Context | undefined;
  let width = window.innerWidth;
  let resizeTimer = 0;

  const build = () => {
    context?.revert();
    context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add({ reduced: "(prefers-reduced-motion: reduce)", phone: "(max-width: 780px)", mobile: "(max-width: 1100px)", desktop: "(min-width: 1101px)" }, (match) => {
        const photo = root.querySelector<HTMLElement>("[data-standard-photo]")!;
        if (match.conditions?.reduced) { photo.dataset.image = "settled"; return () => { delete photo.dataset.image; }; }
        const mobile = Boolean(match.conditions?.mobile);
        const textOffset = match.conditions?.phone ? 0 : 105;
        const splits: SplitText[] = [];
        const copy = new Map<Element, HTMLElement[]>();
        const timelines: gsap.core.Timeline[] = [];
        const lines = (element: Element) => copy.get(element) ?? [];
        let imageSeen = false;
        let recognitionSeen = false;
        let disposed = false;

        try {
          root.querySelectorAll<HTMLElement>("[data-standard-copy]").forEach((element) => {
            if (match.conditions?.phone) { copy.set(element, [element]); return; }
            const split = SplitText.create(element, { type: "lines", mask: "lines", linesClass: "gpt-standard-line" });
            splits.push(split);
            copy.set(element, split.lines as HTMLElement[]);
          });

          const heading = root.querySelector<HTMLElement>("[data-standard-heading]")!;
          const promiseGroups = Array.from(root.querySelectorAll<HTMLElement>("[data-standard-promise]"));
          const promiseCopy = promiseGroups.map(group => Array.from(group.querySelectorAll<HTMLElement>("[data-standard-copy]")));
          const promises = promiseCopy.flat();
          const recognition = root.querySelector<HTMLElement>("[data-standard-recognition]")!;
          const recognitionCopy = Array.from(recognition.querySelectorAll<HTMLElement>("[data-standard-copy]"));
          const strips = Array.from(photo.querySelectorAll<HTMLElement>("[data-standard-strip]"));
          const usedStrips = mobile ? strips.slice(0, 10) : strips;
          const unusedStrips = mobile ? strips.slice(10) : [];

          // Recognition is primary proof in the selected Dossier. Never delay
          // its left column until the photograph has finished opening.
          const tryRecognition = () => { if (recognitionSeen && !disposed) recognitionTimeline.play(); };
          const tryImage = () => { if (imageSeen && !disposed) imageTimeline.play(); };

          const intro = gsap.timeline({ paused: true, onComplete: () => {
            completed.intro = true;
            if (!mobile) promiseGroups.forEach((_, index) => completedPromises.add(index));
            tryImage(); tryRecognition();
          } });
          intro.fromTo(lines(heading), { yPercent: textOffset }, { yPercent: 0, duration: .65, stagger: .06, ease: "power4.out" }, 0);
          if (!mobile) promises.forEach((element, index) => intro.fromTo(lines(element), { yPercent: textOffset }, { yPercent: 0, duration: .55, stagger: .04, ease: "power4.out" }, .08 + index * .055));

          const promiseTimelines = mobile ? promiseGroups.map((group, index) => {
            const timeline = gsap.timeline({ paused: true, onComplete: () => { completedPromises.add(index); } });
            promiseCopy[index].forEach((element, copyIndex) => timeline.fromTo(lines(element), { yPercent: textOffset }, { yPercent: 0, duration: .55, stagger: .04, ease: "power4.out" }, copyIndex * .06));
            timelines.push(timeline);
            ScrollTrigger.create({ trigger: group, start: "top 90%", once: true, onEnter: () => timeline.play() });
            return timeline;
          }) : [];

          const imageTimeline = gsap.timeline({ paused: true, onComplete: () => {
            completed.image = true;
            photo.dataset.image = "settled";
            tryRecognition();
          } });
          usedStrips.forEach((strip, index) => {
            const stripWidth = 100 / usedStrips.length;
            imageTimeline.fromTo(strip,
              { clipPath: `inset(0 ${100 - index * stripWidth}% 0 ${index * stripWidth}%)` },
              { clipPath: `inset(0 ${Math.max(0, (usedStrips.length - index - 1) * stripWidth - .1)}% 0 ${Math.max(0, index * stripWidth - .1)}%)`, duration: .6, ease: "none" }, index * .022);
          });
          imageTimeline.fromTo(usedStrips, { scale: mobile ? 1.1 : 1.18 }, { scale: 1, duration: imageTimeline.duration(), ease: "none" }, 0);

          const recognitionTimeline = gsap.timeline({ paused: true, onComplete: () => {
            completed.recognition = true;
            tryImage();
          } });
          recognitionCopy.forEach((element, index) => recognitionTimeline.fromTo(lines(element), { yPercent: textOffset }, { yPercent: 0, duration: .6, stagger: .05, ease: "power4.out" }, index * .07));
          timelines.push(intro, imageTimeline, recognitionTimeline);

          ScrollTrigger.create({ id: "gpt-standard-intro", trigger: heading, start: "top 90%", once: true, onEnter: () => intro.play() });
          ScrollTrigger.create({ trigger: photo, start: "top 92%", once: true, onEnter: () => { imageSeen = true; tryImage(); } });
          ScrollTrigger.create({ trigger: recognition, start: "top 92%", once: true, onEnter: () => { recognitionSeen = true; tryRecognition(); } });

          // Only establish hidden states after every timeline/trigger exists.
          // The server and any failed setup retain the complete, readable layout.
          if (!completed.intro) gsap.set([heading, ...(!mobile ? promises : [])].flatMap(lines), { yPercent: textOffset });
          if (mobile) promiseCopy.forEach((elements, index) => {
            if (completedPromises.has(index)) promiseTimelines[index].progress(1);
            else gsap.set(elements.flatMap(lines), { yPercent: textOffset });
          });
          if (!completed.recognition) gsap.set(recognitionCopy.flatMap(lines), { yPercent: textOffset });
          if (unusedStrips.length) gsap.set(unusedStrips, { display: "none" });
          photo.dataset.image = completed.image ? "settled" : "pending";
          if (completed.intro) intro.progress(1);
          if (completed.image) imageTimeline.progress(1);
          if (completed.recognition) recognitionTimeline.progress(1);
          root.dataset.motion = "ready";
          ScrollTrigger.refresh();
        } catch (error) {
          timelines.forEach((timeline) => timeline.kill());
          splits.forEach((split) => split.revert());
          photo.dataset.image = "settled";
          root.dataset.motion = "fallback";
          console.warn("Top Nomads standard motion skipped; static content preserved.", error);
        }

        return () => {
          disposed = true;
          timelines.forEach((timeline) => timeline.kill());
          splits.forEach((split) => split.revert());
          delete root.dataset.motion;
          delete photo.dataset.image;
        };
      });
      return () => media.revert();
    }, root);
  };

  build();
  const resize = () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 180);
  };
  window.addEventListener("resize", resize);
  return () => { window.clearTimeout(resizeTimer); window.removeEventListener("resize", resize); context?.revert(); };
}
