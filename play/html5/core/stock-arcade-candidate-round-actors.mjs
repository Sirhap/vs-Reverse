// Paint only the verified fighter's result rows. Ordinary KOs retain their down cel;
// doLose (state 62) and living getup are NOT called by GameEndCtrl on a round loss.
import {isRoundCandidate,isForestRoundCandidate} from "./stock-arcade-round-candidate.mjs";
const win=Object.freeze({
  lee:{start:1158,stop:1180,sound:1161,children:0,ko:[987,994,1015,1024]},
  kakashi:{start:1329,stop:1351,sound:null,children:4,ko:[1164,1171,1193,1200]},
  neji:{start:1158,stop:1172,sound:1161,children:8,ko:[962,969,990,999]},
  sakura:{start:1097,stop:1119,sound:1100},sasuke:{start:969,stop:991,sound:972},
});
const poses=new WeakMap();
function own(entry,state){const s=Object.freeze(state);poses.set(s,entry);return s;}
export function createCandidateRoundWinner(entry){
  if(!isRoundCandidate(entry)||entry.id==="sakura"&&!entry.actor.reactions)return null;
  return own(entry,{id:entry.id,seat:2,actionState:61,frame:win[entry.id].start,child:0,sound:null});
}
export function advanceCandidateRoundWinner(entry,pose,animation){
  if(!isRoundCandidate(entry)||poses.get(pose)!==entry)return null;
  if(!animation)return pose.sound?own(entry,{...pose,sound:null}):pose;
  const p=win[entry.id],frame=Math.min(p.stop,pose.frame+1);
  const count=p.children??4;
  return own(entry,{...pose,frame,child:frame!==p.stop||!count?0:pose.frame<p.stop?2:pose.child%count+1,
    sound:frame!==p.sound?null:isForestRoundCandidate(entry)?(entry.id==="neji"?entry.reactions.sounds(frame)[0]:entry.reactions.sound(frame)):entry.sound(frame)});
}
export function drawCandidateRoundActor(entry,ctx,a){
  if(!isRoundCandidate(entry,a?.id)||!a)return false;
  const {timeline,visualFrame:frame,childFrame=0}=a,p=win[entry.id];
  const ko=p.ko??(entry.id==="sakura"?[932,939,961,968]:[798,805,826,835]);
  if(!(timeline==="victory"&&frame>=p.start&&frame<=p.stop||
    timeline==="hurt"&&frame>=ko[0]&&frame<=ko[1]||timeline==="ko-actor"&&(frame===ko[2]||frame===ko[3])))return false;
  const x=a.renderX??a.x,y=a.renderY??a.y,child=timeline==="victory"?childFrame:0;
  if(timeline==="victory"&&frame===p.stop&&(p.children===0?child!==0:!Number.isInteger(child)||child<1||child>(p.children??4)))return false;
  if(isForestRoundCandidate(entry))return entry.reactions.draw(ctx,frame,x,y,a.facing,entry.id==="neji"?child:Math.max(0,child-1));
  return entry.id==="sakura"?entry.actor.draw(ctx,{frame,child,x,y,facing:a.facing}):
    entry.actor.draw(ctx,frame,x,y,a.facing,child?child-1:0);
}
