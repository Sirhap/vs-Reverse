// FighterMcCtrler.doWin on the retained Naruto outer/F3 F1036, not the
// first-form F1198 or a fresh naruto_yw roster selection.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
export function withNarutoFormWinner(victory,current,mission,play){
 const owned=new WeakMap(),seal=(row,p)=>{const r=Object.freeze(row);owned.set(r,p);return r;};
 return {...victory,pose:{...victory.pose,createStockWinnerPose(id,seat){
  const a=current();if(id!=="naruto"||seat!==1||a.actorSymbol!==1302)return victory.pose.createStockWinnerPose(id,seat);
  if(!isArcadeNarutoPlayer(a,mission)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoYwReactions(a.formReactions))throw TypeError("Verified transformed Naruto required");
  return seal({id,seat,outer:3,actorSymbol:1302,actionState:61,frame:1036,child:0,soundId:null},a.formReactions);
 },advanceStockWinnerPose(s,animate){
  const pack=owned.get(s);if(!pack)return victory.pose.advanceStockWinnerPose(s,animate);
  if(!animate)return s;
  const frame=Math.min(1058,s.frame+1),child=frame<1058?0:s.frame<1058?2:s.child%22+1;
  if(frame===1037)play(pack.sound(1037));
  return seal({...s,frame,child},pack);
 }}};
}
