// Prepare native scene re-entry without redefining nonconfigurable witnesses.
// No public setters, test-fixture access, or battle state ownership.
const owned=new WeakMap();
const channels=new Set(["bvnStockTitleEvidence","bvnStockTrainingFightEvidence","bvnLocalDuelEvidence","bvnCharacterSelectEvidence","bvnStockArcadeEvidence","bvnStockCandidateIntro","bvnStockForestIntro","bvnStockRooftopIntro","bvnStockWaterfallIntro","bvnStockUchihaIntro","bvnStockHotSpringsIntro","bvnStockFiveKageIntro","bvnStockMadaraIntro","bvnStockBleachFirstIntro","bvnStockBleachSecondIntro","bvnStockBleachThirdIntro","bvnStockBleachFourthIntro","bvnStockBleachFifthIntro","bvnStockBleachSixthIntro","bvnStockBleachSeventhIntro","bvnStockBleachEighthIntro","bvnStockTeamBattleEvidence"]);
const limit=2;

export function publishStockEvidenceGeneration(target,name,read){
  if(!channels.has(name)||typeof read!=="function"||!target||typeof target!=="object")
    throw new TypeError("An owned native evidence channel is required");
  let session=owned.get(target);
  if(!session)owned.set(target,session=new Map());
  let channel=session.get(name);
  if(channel){
    // Capture exactly once before the prior scene can be released. Reject a
    // failed snapshot instead of replacing the visible provider with a gap.
    const prior=channel.read();
    channel.history=Object.freeze([...channel.history,Object.freeze({generation:channel.generation,receipt:prior})].slice(-limit));
    channel.generation++;
    channel.read=read;
  }else{
    channel={generation:1,read,history:Object.freeze([])};
    Object.defineProperty(target,name,{configurable:false,enumerable:false,get:()=>channel.read()});
    session.set(name,channel);
  }
  return channel.generation;
}

// For trusted host use only. No pointer to a provider or mutable history is
// exposed to browser scripts via a global.
export function readStockEvidenceHistory(target,name){
  const channel=owned.get(target)?.get(name);
  return channel?Object.freeze({generation:channel.generation,past:channel.history}):null;
}
