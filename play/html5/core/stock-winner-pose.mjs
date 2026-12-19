// FighterMcCtrler.doWin() / FighterMC 30 Hz native actor timeline, not the
// independent #187 winner-card child which advances at stage rate.
const PROFILES = Object.freeze({
  ichigo: Object.freeze({ entry: 941, stop: 963, childCount: 24, voiceFrame: 946, voiceId: 535 }),
  naruto: Object.freeze({ entry: 1198, stop: 1220, childCount: 4, voiceFrame: 1203, voiceId: 679 }),
});
export function createStockWinnerPose(id, seat) {
  const p = PROFILES[id];
  if (!p || (seat !== 1 && seat !== 2)) throw new RangeError("Unsupported first-form winner");
  return Object.freeze({ id, seat, actionState: 61, frame: p.entry, child: 0, soundId: null });
}
export function advanceStockWinnerPose(pose, animation) {
  if (!pose || !animation) return pose?.soundId ? Object.freeze({ ...pose, soundId: null }) : pose;
  const p = PROFILES[pose.id];
  if (pose.frame >= p.stop) {
    return Object.freeze({ ...pose, child: (pose.child % p.childCount) + 1, soundId: null });
  }
  const frame = pose.frame + 1;
  return Object.freeze({ ...pose, frame, child: frame === p.stop ? 2 : 0,
    soundId: frame === p.voiceFrame ? p.voiceId : null });
}
