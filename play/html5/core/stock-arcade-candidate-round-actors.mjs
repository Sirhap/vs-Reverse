// Paint only the verified fighter's result rows. Ordinary KOs retain their down cel;
// doLose (state 62) and living getup are NOT called by GameEndCtrl on a round loss.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
const win=Object.freeze({
  sakura:{start:1097,stop:1119,sound:1100},sasuke:{start:969,stop:991,sound:972},
});
const poses=new WeakMap();
function own(entry,state){const s=Object.freeze(state);poses.set(s,entry);return s;}
export function createCandidateRoundWinner(entry){
  if(!isOriginalArcadeCandidateEntry(entry)||entry.id==="sakura"&&!entry.actor.reactions)return null;
  return own(entry,{id:entry.id,seat:2,actionState:61,frame:win[entry.id].start,child:0,sound:null});
}
export function advanceCandidateRoundWinner(entry,pose,animation){
  if(!isOriginalArcadeCandidateEntry(entry)||poses.get(pose)!==entry)return null;
  if(!animation)return pose.sound?own(entry,{...pose,sound:null}):pose;
  const p=win[entry.id],frame=Math.min(p.stop,pose.frame+1);
  return own(entry,{...pose,frame,child:frame!==p.stop?0:pose.frame<p.stop?2:pose.child%4+1,
    sound:frame===p.sound?entry.sound(frame):null});
}
export function drawCandidateRoundActor(entry,ctx,a){
  if(!isOriginalArcadeCandidateEntry(entry,a?.id)||!a)return false;
  const {timeline,visualFrame:frame,childFrame=0}=a,p=win[entry.id];
  const ko=entry.id==="sakura"?[932,939,961,968]:[798,805,826,835];
  if(!(timeline==="victory"&&frame>=p.start&&frame<=p.stop||
    timeline==="hurt"&&frame>=ko[0]&&frame<=ko[1]||timeline==="ko-actor"&&(frame===ko[2]||frame===ko[3])))return false;
  const x=a.renderX??a.x,y=a.renderY??a.y,child=timeline==="victory"?childFrame:0;
  if(timeline==="victory"&&frame===p.stop&&(!Number.isInteger(child)||child<1||child>4))return false;
  return entry.id==="sakura"?entry.actor.draw(ctx,{frame,child,x,y,facing:a.facing}):
    entry.actor.draw(ctx,frame,x,y,a.facing,child?child-1:0);
}
