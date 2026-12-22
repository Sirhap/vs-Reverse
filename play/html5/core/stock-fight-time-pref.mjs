// ConfigVO.fightTime is applied when GameRunDataVO.reset builds a match.
// Keep the original four options; an unrecognized saved value is not a timer.
export const STOCK_FIGHT_TIME_PREF_KEY="bvn33-native-fight-time";
const valid=n=>[30,60,90,-1].includes(n);
export function loadStockFightTime(storage){
  try{const n=JSON.parse(storage()?.getItem(STOCK_FIGHT_TIME_PREF_KEY));if(valid(n))return n;}catch{}
  return 60;
}
export function saveStockFightTime(storage,n){
  if(!valid(n))return false;
  try{const s=storage();if(!s)return false;s.setItem(STOCK_FIGHT_TIME_PREF_KEY,String(n));return true;}catch{return false;}
}
