// Hot-loop observer for the *existing* native, same-document ordinary result
// fixture. Intro/loading/Winner/media/physical-input acceptance still reads
// its original full witnesses. This read has no actor, source clock or result
// setters and cannot mint/restore authorization; do not use after navigation.
// Serializable as one Playwright evaluate: no captured module variables.
export function projectArcadeResultObservation(stage,target=globalThis.window){
 const channels={
  2:["r2","bvnStockBleachSecondIntro"],
  3:["r3","bvnStockBleachThirdIntro"],
  4:["r4","bvnStockBleachFourthIntro"],
  5:["r5","bvnStockBleachFifthIntro"],
  6:["r6","bvnStockBleachSixthIntro"],
  7:["r7","bvnStockBleachSeventhIntro"],
  8:["r8","bvnStockBleachEighthIntro"],
 };
 if(!Number.isInteger(stage)||!Object.hasOwn(channels,stage)||!target)throw TypeError("Known active ordinary arcade observation required");
 const a=target.bvnStockArcadeEvidence;
 // Check the actual route before touching even an unrelated paused provider.
 if(a?.mode!==20||a.mission?.index!==stage-1||a.mission.p1?.fighter!=="naruto")throw Error("Wrong current arcade stage observation");
 const [key,channel]=channels[stage],intro=target[channel],ground=intro?.ground;
 if(!ground||intro.index!==stage-1||intro.id!==a.mission.p2?.fighter||intro.map!==a.mission.map||
   ground.p1?.id!=="naruto"||ground.p2?.id!==intro.id||
   !Array.isArray(ground.contacts)||!Array.isArray(ground.decisions))
  throw Error("Missing or stale exact current arcade combat observation");
 // The existing result driver collects every real ring contact, both
 // actors, clock, KO/settlement frames, final score and receipt. Its only
 // use of the CPU decision history in this hot loop is the last 5 on error;
 // the full source sample/media evidence is separately read after the match.
 return {a:{phase:a.phase,loaded:a.loaded,mission:a.mission,series:a.series,seriesClock:a.seriesClock},
  [key]:{ground:{...ground,decisions:ground.decisions.slice(-5)}}};
}

export function createArcadeResultObserver(page,stage){
 if(!page||typeof page.evaluate!=="function")throw TypeError("Live page observation required");
 return ()=>page.evaluate(projectArcadeResultObservation,stage);
}
