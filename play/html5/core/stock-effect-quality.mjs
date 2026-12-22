// ConfigVO.applyConfig; SetBtnGroup exposes four tiers, not the unused "higher" branch.
// These rates describe native rendering. They do not change combat geometry or scale damage.
const profiles=Object.freeze(Object.fromEntries([
  ["low",30,15,false],["medium",60,30,false],["high",60,30,false],["best",60,60,true],
].map(([id,gameFps,shineFps,smooth])=>[id,Object.freeze({gameFps,shineFps,smooth})])));
const key="bvn33-native-quality";
export function loadStockQuality(storage=()=>globalThis.localStorage){
  try{const value=storage()?.getItem(key);if(Object.hasOwn(profiles,value))return value;}catch{}
  return "medium";
}
export function saveStockQuality(storage,value){
  if(typeof value!=="string"||!Object.hasOwn(profiles,value))return false;
  try{const s=storage();if(!s)return false;s.setItem(key,value);return true;}catch{return false;}
}
export const stockQualityProfile=value=>Object.hasOwn(profiles,value)?profiles[value]:profiles.medium;
// ShineEffectView: renderGap=ceil(gameFps/shineFps)-1; all visible tiers have gap 0 or 1.
// LOW receives only the 30 native game callbacks on our 60Hz outer wall.
export const stockShineLoss=(profile,animation)=>profile.gameFps===60||animation===true?
  Math.ceil(profile.gameFps/profile.shineFps):0;
