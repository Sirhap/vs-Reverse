// Source-only CongratulateState lifecycle. This does not admit a final page:
// the exact authored long-image height must come from signed #20 artwork.
// Never estimate that height or substitute the embedded #23 cue.
const F=Object.freeze;
const events=(state,...list)=>F({state:F(state),events:F(list.map(F))});
export const STOCK_CONGRATULATIONS_MISSING_UI=F({binary:225,introSymbol:25,longImageSymbol:20,frameSoundSymbol:23});
export function createStockCongratulationsTimeline({score,winAllHeight}={}){
 if(!Number.isSafeInteger(score)||score<0||!Number.isFinite(winAllHeight)||winAllHeight<=0)throw TypeError("Expected original final score and exact #20 height");
 const scoreY=600+winAllHeight+100;
 return F({score,frame:2,phase:"intro",scrollY:0,bgAlpha:0,backEnabled:false,longImageY:600,
   scoreY,scoreHeight:44,exitHeight:scoreY-320,backX:230,backY:scoreY+44+100});
}
export function stepStockCongratulationsTimeline(state,{animation=false,back=false,select=false}={}){
 if(state.phase==="closed")return events(state);
 if(state.phase==="ready"&&select)return events({...state,phase:"closed"},{type:"return-logo"});
 if(!animation)return events(state);
 if(state.phase==="intro"){
  const frame=state.frame+1;
  if(frame===3)return events({...state,frame},{type:"original-frame-cue",frame,symbol:23});
  if(frame===50)return events({...state,frame,phase:"scroll"},{type:"intro-complete",frame,symbol:25},{type:"game-pass-all"});
  return events({...state,frame});
 }
 if(state.phase!=="scroll")return events(state);
 // Original AS3 first jumps to -exitHeight on BACK, then moves another pixel.
 const scrollY=(back?-state.exitHeight:state.scrollY)-1,bgAlpha=Math.min(1,state.bgAlpha+.005);
 const out=scrollY< -state.exitHeight;
 return events({...state,scrollY,bgAlpha:out?1:bgAlpha,phase:out?"ready":"scroll",backEnabled:out},...(back?[{type:"select-sound"}]:[]),...(out?[{type:"back-enabled"}]:[]));
}
