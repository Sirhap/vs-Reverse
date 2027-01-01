// SettingState.APPLY saves ConfigVO. This preference is NOT the mission
// singleton's AI_LEVEL. The runtime is updated at successful Arcade init,
// not by saving settings (a cold VS CPU fighter still begins at level six).
export const STOCK_CPU_PREF_KEY="bvn33-native-com-level";
const valid=n=>Number.isInteger(n)&&n>=1&&n<=6;
export function loadStockCpuLevel(storage){
  try{const n=JSON.parse(storage()?.getItem(STOCK_CPU_PREF_KEY));if(valid(n))return n;}catch{}
  return 1;
}
export function saveStockCpuLevel(storage,n){
  if(!valid(n))return false;
  try{const s=storage();if(!s)return false;s.setItem(STOCK_CPU_PREF_KEY,String(n));return true;}catch{return false;}
}
