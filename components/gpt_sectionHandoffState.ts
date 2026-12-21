const clamp = (value: number) => Math.max(0, Math.min(1, value));

// Same sequence as HeroAfricaExperience: FBM cream consumption, outgoing
// content disappears only under full cover, then the cover releases. The
// shorter boundary uses native scroll; it adds no hold, pin or wheel handler.
export function sectionHandoffState(progress: number) {
  const p = clamp(progress);
  return {
    active: p > 0 && p < 1,
    cover: clamp(p / .5),
    shaderProgress: clamp(p / .5) * 1.3,
    coverOpacity: 1 - clamp((p - .62) / .38),
    outgoingOpacity: 1 - clamp((p - .5) / .1),
  };
}
