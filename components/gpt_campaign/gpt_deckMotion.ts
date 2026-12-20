// Pure counterpart of Codegrid Emblematica's deal-and-recede calculation.
// Kept independent of the DOM so forward, reverse and boundary states can be tested.
export type DeckPose = {
  xPercent: number;
  yPercent: number;
  rotation: number;
  scale: number;
  visible: boolean;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - (1 - value) ** 2;

export function deckPoses(progress: number, count: number, mobile: boolean): DeckPose[] {
  if (count < 1) return [];
  if (count === 1) return [{ xPercent: -50, yPercent: -50, rotation: 0, scale: 1, visible: true }];
  const transitions = count - 1;
  const scaled = clamp(progress) * transitions;
  const activeTransition = Math.min(Math.floor(scaled), transitions - 1);
  const segmentProgress = scaled - activeTransition;
  const enteringIndex = activeTransition + 1;
  // Preserve the assigned deal, then give touch readers the final 22% of each
  // segment with a level card. No snap, timer or extra scroll distance.
  const dealProgress = mobile ? clamp(segmentProgress / .78) : segmentProgress;
  const enter = easeOut(dealProgress);
  const recession = easeOut(clamp((dealProgress - .3) / .7));
  const travel = mobile ? 145 : 180;
  const rotation = mobile ? 10 : 18;

  return Array.from({ length: count }, (_, index) => {
    const direction = index % 2 === 1 ? 1 : -1;
    if (index >= enteringIndex) {
      const fraction = index === enteringIndex ? enter : 0;
      return {
        xPercent: -50 + travel * direction * (1 - fraction),
        yPercent: -50,
        rotation: rotation * direction * (1 - fraction),
        scale: 1,
        visible: index === enteringIndex && segmentProgress > 0,
      };
    }
    const behind = activeTransition - index + recession;
    return { xPercent: -50, yPercent: -50 - behind * 4, rotation: 0, scale: 1 - behind * .035, visible: true };
  });
}
