import {isOriginalNarutoFourTailWinner} from "./original-naruto-four-tail-winner.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
// FighterMcCtrler.doWin on the retained Naruto outer/F3 F1036, not the
// first-form F1198 or a fresh naruto_yw roster selection.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
export function withNarutoFormWinner(victory,current,mission,play){
 const owned=new WeakMap(),seal=(row,p)=>{const r=Object.freeze(row);owned.set(r,p);return r;};
 return {...victory,pose:{...victory.pose,createStockWinnerPose(id,seat){
  const a=current();if(id!=="naruto"||seat!==1||![1302,1858].includes(a.actorSymbol))return victory.pose.createStockWinnerPose(id,seat);
  if(a.actorSymbol===1858){
   if(!isArcadeNarutoPlayer(a,mission)||!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailWinner(a.fourWinner))throw TypeError("Verified fourth form required");
   return seal({id,seat,outer:4,actorSymbol:1858,actionState:61,frame:1116,child:0,soundId:null},a.fourWinner);
  }
  if(!isArcadeNarutoPlayer(a,mission)||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isOriginalNarutoYwReactions(a.formReactions))throw TypeError("Verified transformed Naruto required");
  return seal({id,seat,outer:3,actorSymbol:1302,actionState:61,frame:1036,child:0,soundId:null},a.formReactions);
 },advanceStockWinnerPose(s,animate){
  const pack=owned.get(s);if(!pack)return victory.pose.advanceStockWinnerPose(s,animate);
  if(!animate)return s;
  const end=s.actorSymbol===1858?1138:1058,frame=Math.min(end,s.frame+1),child=frame<end?0:s.frame<end?2:s.child%22+1;
  if(s.actorSymbol===1302&&frame===1037)play(pack.sound(1037));
  return seal({...s,frame,child},pack);
 }}};
}
