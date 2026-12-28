import {pollUlquiorraWanKai,stepUlquiorraWanKai,isUlquiorraWanKaiClock} from "./stock-ulquiorra-wankai.mjs";
import {createUlquiorraGuirenIdle,stepUlquiorraGuirenEntry} from "./stock-ulquiorra-guiren-entry.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
const F=Object.freeze;
function advance(e,a,s,animation,worldRan){
 const n=stepUlquiorraWanKai(e.wankai,e.opening,s,{animation,worldRan}),actor={...a,...n,qi:a.ulquiorraWanKai?a.qi:s.qi,active:"ulquiorra-wankai",candidateJ:null,ulquiorraWanKai:n,cachedBodyFrame:null};
 return n.pose==="idle"?{...createUlquiorraGuirenIdle(actor),ulquiorraWanKai:null}:actor;
}
export function stepTrainingUlquiorraWanKai(entry,a,b,input,c){
 if(c.mode!==40||a.slot!=="p2"||!entry.guiren)return null;const e=entry.guiren;
 if(a.ulquiorraWanKai)return advance(e,a,a.ulquiorraWanKai,c.animation,true);
 if(a.actorSymbol===814)return stepUlquiorraGuirenEntry(e,a,b,input,c);
 const r=pollUlquiorraWanKai(e.wankai,{...a,actorSymbol:a.actorSymbol??373},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
 if(r?.state)return advance(e,a,r.state,c.animation,true);
 // The matched low-Qi neutral chord consumes the controller poll. Early J
 // must continue its authored active clock, no synthesized J/K.
 if(r?.consumed&&a.active==="move")return {...a,vecX:0};
 return null;
}
export function advanceTrainingUlquiorraWanKai(entry,battle,animation){
 const e=entry?.guiren,a=battle.p2,s=a.ulquiorraWanKai;
 if(!s?.casterOnly||!isUlquiorraWanKaiClock(e?.wankai,s))return null;
 const cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
 return {...battle,camera:stepStockSingleFocus(cam,a),p2:advance(e,a,s,animation,false),outerTick:battle.outerTick+1,animation:false,contacts:F([])};
}
