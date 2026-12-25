// SetBtnGroup.LIFE, ConfigVO.fighterHP and GameLogic.resetFighterHP for the
// admitted Mode22 first-form pair (no custom HP or arcade mission factor).
export const stockLifeRates=Object.freeze([.5,1,2,3,5]);
const key="bvn33-native-fighter-life",cap=Symbol("Mode22 fighterHP");
export function loadStockFighterLife(storage){
  try{const n=JSON.parse(storage()?.getItem(key));if(stockLifeRates.includes(n))return n;}catch{}
  return 1;
}
export function saveStockFighterLife(storage,n){
  if(!stockLifeRates.includes(n))return false;
  try{const s=storage();if(!s)return false;s.setItem(key,String(n));return true;}catch{return false;}
}
export function resetStockFighterLife(actor,rate){
  if(!stockLifeRates.includes(rate))throw new RangeError("Unexpected source fighterHP option");
  const hpMax=1000*rate;
  return {...actor,[cap]:hpMax,hp:hpMax,hpMax};
}
// Older Mode22 caller is kept on the same source life-reset kernel.
export const resetMode22FighterLife=resetStockFighterLife;
// Diagnostic / training contact reducers still admit their original fixed
// health profile only, unless the ordinary Mode22 bout issued this capacity.
export const stockFighterHpLimit=actor=>actor?.[cap]??1000;
