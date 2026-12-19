// Source oracle, not runtime rules. Canonical CWS15 SHA-256 inputs below.
// Read root F2 "mc", then the actor display list at each ShowFrame. Marker
// placements are PlaceObject2 -> one-frame DefineSprite -> identity DefineShape3
// rectangle. The geometry is independent of painted fighter pixels.
// Action values/callbacks were cross-checked against fresh FFDec 26.6.0 output.
const deepFreeze = (value) => {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
};

export const STOCK_FIRST_J_SOURCE = deepFreeze({
  // Rectangle expressed as [min x, max x, min y, max y], in SWF twips.
  markerShapeTwips: [0, 1319, 0, 810],
  // Full-width positive overlap is required on both axes, not edge tangency.
  collision: "positive-area-intersection",
  actionLabel: "砍1",
  hitId: "k1",
  markerName: "k1atm",
  fighters: {
    ichigo: {
      sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
      sourceMember: "assets/fighter/ichigo.swf",
      sourceClass: "ichigo_fla.一护全动作_1",
      actorSymbol: 642,
      outerFrame: 2,
      // [scaleX fixed16, scaleY fixed16, translateX twips, translateY twips].
      outerMatrix: [65536, 65536, 20, -479],
      actionFramesInclusive: [127, 138],
      motion: { startFrame: 129, speedRatio: 0.25, stopFrame: 135 },
      grants: { frame: 135, labels: ["砍2", "招1", "必杀"] },
      returnToIdleCallbackFrame: 139,
      attack: {
        framesInclusive: [131, 132],
        depth: 24,
        markerSprite: 16,
        markerShape: 15,
        matrix: [62403, 45476, -392, -201],
        rect: [-18.6, -34, 62.79720840454102, 28.103302001953125],
      },
      swing: { frame: 131, soundId: 73 },
      body: {
        depth: 28,
        markerSprite: 16,
        markerShape: 15,
        // Callback F139 immediately jumps to F1; no F139 recovery pose.
        placements: [{ framesInclusive: [127, 138], matrix: [19817, 72356, -231, -406] }],
        idleFrame: 1,
        idleMatrix: [19817, 72356, -231, -406],
      },
      hitVO: { power: 40, hitType: 1, hitx: 3, hity: 0, hurtTime: 300, hurtType: 0, isBreakDef: false },
      ordinaryContact: {
        effect: "XG_kan2", sound: "snd_kan1", blendMode: "add", randRotate: true, freezeMs: 50,
      },
    },
    naruto: {
      sourceSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
      sourceMember: "assets/fighter/naruto.swf",
      sourceClass: "naruto_fla.鸣人全动作_1",
      actorSymbol: 737,
      outerFrame: 2,
      outerMatrix: [65536, 65582, -13, -478],
      actionFramesInclusive: [128, 139],
      motion: { startFrame: 130, speedRatio: 0.25, stopFrame: 134 },
      grants: { frame: 134, labels: ["砍2", "招1", "必杀"] },
      returnToIdleCallbackFrame: 140,
      attack: {
        framesInclusive: [132, 133],
        depth: 24,
        markerSprite: 9,
        markerShape: 8,
        matrix: [38192, 40426, 93, -416],
        rect: [4, -44.714599609375, 38.43326416015625, 25.000033491756767],
      },
      swing: { frame: 132, soundId: 58 },
      body: {
        depth: 32,
        markerSprite: 9,
        markerShape: 8,
        placements: [
          { framesInclusive: [128, 132], matrix: [26944, 72356, -205, -416] },
          { framesInclusive: [133, 139], matrix: [25460, 72356, -136, -416] },
        ],
        idleFrame: 1,
        idleMatrix: [26443, 72356, -245, -416],
      },
      hitVO: { power: 20, hitType: 2, hitx: 2, hity: 0, hurtTime: 300, hurtType: 0, isBreakDef: false },
      ordinaryContact: {
        effect: "XG_qdj", sound: "snd_hit2", blendMode: "add", randRotate: true, freezeMs: 50,
      },
    },
  },
  // Defaults for alive, unguarded, non-steel, grounded fighter targets.
  // HitVO power is raw HP, not UI percent. The local and world rectangles
  // retain source units even when the browser viewport scales the picture.
  normalHurt: {
    defaultRawHpMax: 1000,
    defaultPowerRate: 1,
    defaultDefenseRate: 1,
    defaultFlatDefense: 0,
    attackerQiPerPower: 0.17,
    attackerQiLimit: 15,
    victimQiPerPower: 0.08,
    victimQiLimit: 20,
    hurtState: 21,
    hurtHoldFramesInitial: 12,
    hurtAnimationLabel: "被打",
    hurtAnimationPlayFrames: 7,
    hurtDamping: [0.1, 0.5],
    receiveHitGapInitial: 4,
    normalGameFps: 60,
    actorFps: 30,
  },
});

// Compose the axis-aligned invariant of these three known layers: parent mc,
// marker placement and an identity inner rectangle. Output [x, y, w, h].
export function stockFirstJSourceRect(outer, marker) {
  const fixed = 65536;
  const twips = 20;
  const [oa, od, ox, oy] = outer;
  const [a, d, x, y] = marker;
  const [, width, , height] = STOCK_FIRST_J_SOURCE.markerShapeTwips;
  return [
    (ox + oa * x / fixed) / twips,
    (oy + od * y / fixed) / twips,
    oa * a * width / (fixed * fixed * twips),
    od * d * height / (fixed * fixed * twips),
  ];
}
