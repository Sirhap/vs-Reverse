// Canonical ZIP222 CWS15 tags and first-form FFDec/AS3 reference; no media.
function deepFreeze(object) {
  if (object && typeof object === "object") {
    Object.values(object).forEach(deepFreeze);
    Object.freeze(object);
  }
  return object;
}

export const STOCK_SECOND_J_SOURCE = deepFreeze({
  boundsTwips: [0, 1319, 0, 810],
  ichigo: {
    sourceMember: "assets/fighter/ichigo.swf",
    sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
    actorSymbol: 642,
    outerFrame: 2,
    outerMatrix: [65536, 65536, 20, -479],
    label: "砍2",
    paintedFramesInclusive: [144, 161],
    visibleShapes: [
      [144, 145, 131], [146, 147, 133], [148, 149, 135], [150, 151, 137],
      [152, 158, 139], [159, 161, 141],
    ],
    visibleDepth: 23,
    visibleActorTranslationTwips: [-960, -1125],
    motion: { startFrame: 146, speedRatio: 0.5, stopFrame: 152 },
    grantFrame: 152,
    grants: ["砍技2", "砍3", "超必杀", "招2"],
    endActFrame: 160,
    endedActionState: 40,
    idleCallbackFrame: 162,
    swing: { frame: 148, soundId: 73 },
    k2: {
      framesInclusive: [148, 149],
      markerName: "k2atm",
      markerDepth: 24,
      markerSprite: 16,
      markerShape: 15,
      matrix: [66328, 103888, -46, -968],
      rect: [-1.3, -72.35, 66.74700317382812, 64.2008056640625],
      hitVO: { id: "k2", power: 50, hitType: 1, hitx: 2, hity: 0, hurtTime: 400, hurtType: 0, isBreakDef: false },
      ordinaryEffect: { artwork: "XG_kan2", sound: "snd_kan1", freezeMs: 50, blend: "add", rotate: true },
    },
    body: {
      depth: 28, sprite: 16, shape: 15, matrix: [19817, 72356, -231, -406],
      rect: [-10.55, -44.25, 19.942186737060545, 44.714630126953125],
    },
  },
  naruto: {
    sourceMember: "assets/fighter/naruto.swf",
    sourceSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
    actorSymbol: 737,
    outerFrame: 2,
    outerMatrix: [65536, 65582, -13, -478],
    markerSprite: 9,
    markerShape: 8,
    idle: { frame: 1, depth: 32, matrix: [26443, 72356, -245, -416],
      rect: [-12.9, -44.714599609375, 26.610044097900392, 44.74601551797241] },
    standingHurt: {
      actionState: 21,
      label: "被打",
      enteredFrame: 1033,
      warmedFramesInclusive: [1034, 1040],
      depth: 24,
      matrix: [27927, 84608, -295, -537],
      rect: [-15.4, -50.768846130371095, 28.10341873168945, 52.32283267378807],
      receiveHitGapInitial: 4,
      receivedJ1HurtHoldInitial: 12,
      receivedJ1ResumeOnActualCallback: 13,
      receivedJ2HurtHoldInitial: 15,
      receivedJ2ResumeOnActualCallback: 16,
      clipNextFrameCount: 7,
    },
  },
  worldOrder: [
    "EffectCtrl.render",
    "GameState.render including camera update",
    "GameLogic.fixGameSpritePosition",
    "actor.render then optional renderAnimate (hit gap before geometry)",
    "body push, then optional animation contact",
  ],
  camera: {
    coordinates: "map space before visual viewport transforms",
    targetZoomRange: [1, 2.5],
    tightWallCondition: "moving fighter and target camera zoom === 1",
    tightWallUsesNoTweenRect: true,
  },
});
