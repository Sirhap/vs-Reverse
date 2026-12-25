// Source-only Mode12 transition rules (GameCtrl.runNext/startNextTeamFight,
// GameRunFighterGroup.getNextFighter, GameEndCtrl.renderEND step 1).
// A rules projection is deliberately NOT a signed combat outcome or admission.
import {isStockTeamReadyReceipt} from "./stock-team-loading.mjs";
const f=Object.freeze;
const seatOK=seat=>seat===1||seat===2;
const finite=n=>Number.isFinite(n);
function memberOK(m){
 return m&&typeof m.id==="string"&&m.id.length>0&&[0,1].includes(m.comicType);
}
function groupOK(g){
 return g?.members?.length===3&&g.members.every(memberOK)&&new Set(g.members.map(m=>m.id)).size===3&&
   Number.isInteger(g.active)&&g.active>=0&&g.active<=2&&g.removed?.length===g.active&&
   g.removed.every((id,i)=>id===g.members[i].id);
}
export function createStockTeamRosterProjection(receipt){
 if(!isStockTeamReadyReceipt(receipt))return null;
 // Retain source identity and selection order. Current fighter1 begins at
 // the first ACTUAL sorted member, NOT the original selection slot.
 return f({mode:12,scope:"team-round-rules-only",battleReady:false,round:1,wins:f([0,0]),lastLoser:null,
  groups:f(receipt.teams.map((team,i)=>f({seat:i+1,active:0,removed:f([]),
    members:f(team.map(m=>f({id:m.id,cacheKey:m.cacheKey,comicType:m.comicType})))})))});
}
// AS3 int assignments truncate fractional Qi, HP and heal values. Typical
// configured HP max is exactly integral, but use the source conversion.
function avmInt(value){return value|0;}
function heal(hp,hpMax,gameTime,gameTimeMax){
 const rate=gameTime===-1?1:gameTime/gameTimeMax;
 const addMax=avmInt(hpMax*.2);
 let add=avmInt(addMax*rate);
 if(add<hpMax*.05)add=avmInt(hpMax*.05);
 const storedHP=avmInt(hp+add); // GameEndCtrl captures BEFORE next round's render clamp.
 return f({add,storedHP,nextClampedHP:Math.max(0,Math.min(hpMax,storedHP)),timeRate:rate});
}
const validGroupState=s=>s?.mode===12&&s.scope==="team-round-rules-only"&&s.battleReady===false&&s.groups?.length===2&&
 s.groups.every(groupOK)&&s.groups.every((g,i)=>g.seat===i+1)&&Number.isInteger(s.round)&&s.round>=1&&s.wins?.length===2&&s.wins.every(w=>Number.isInteger(w)&&w>=0);
const validLoser=m=>m===null||m&&[0,1].includes(m.comicType)&&finite(m.qi)&&m.qi>=0&&m.qi<=300;
function validFighterFrame(frame,g){
 return frame&&frame.id===g.members[g.active].id&&finite(frame.hp)&&finite(frame.hpMax)&&frame.hp>=0&&frame.hpMax>0&&frame.hp<=frame.hpMax&&
   finite(frame.qi)&&frame.qi>=0&&frame.qi<=300;
}
function advanceGroup(g,lastLoser){
 const old=g.members[g.active],next=g.members[g.active+1];
 if(!next)return null;
 const inheritedQi=lastLoser&&lastLoser.comicType===next.comicType?Math.min(300,lastLoser.qi+100):null;
 return f({group:f({...g,active:g.active+1,removed:f([...g.removed,old.id])}),
   change:f({seat:g.seat,removed:old.id,removedCacheKey:old.cacheKey,added:next.id,addedCacheKey:next.cacheKey,
      inheritedQi,inheritance:inheritedQi===null?"new-fighter-own-qi":"last-loser-same-comic-plus100",
      resetHP:true,disposeOld:true})});
}
// This accepts a *hypothetical source observation* for analysis/tests. The
// result is never branded, never used to leave Mode12 loading, and cannot
// authorize a swap before a genuine combat outcome arrives from a future host.
export function projectStockTeamRoundTransition(state,{cause,winner,frames,gameTime,gameTimeMax}={}){
 if(!validGroupState(state)||state.finished||!validLoser(state.lastLoser)||!frames||frames.length!==2||
    !frames.every((v,i)=>validFighterFrame(v,state.groups[i]))||
    !Number.isInteger(gameTime)||!Number.isInteger(gameTimeMax)||(gameTime===-1?gameTimeMax!==-1:gameTime<0||gameTimeMax<=0||gameTime>gameTimeMax))return null;
 if(cause==="ko"){
   if(!seatOK(winner)||frames[winner-1].hp<=0||frames[2-winner].hp!==0)return null;
 }else if(cause==="time-over"){
   if(gameTime!==0||winner!==(frames[0].hp===frames[1].hp?null:frames[0].hp>frames[1].hp?1:2))return null;
 }else return null;
 const groups=[...state.groups],wins=[...state.wins],swaps=[],draw=winner===null;
 let lastLoser=state.lastLoser,healing=null,winnerTeam=winner,matchFinished=false;
 if(draw){
   // drawGame clears lastWinner/lastWinnerTeam, NOT lastLoserData/Qi. Both
   // nextFighter calls can inherit the earlier non-draw loser's captured Qi.
   const hasNext=groups.map(g=>g.active<2);
   if(hasNext[0]!==hasNext[1]){
     winnerTeam=hasNext[0]?1:2;matchFinished=true;
   }else if(hasNext[0]){
     for(let i=0;i<2;i++){const next=advanceGroup(groups[i],lastLoser);groups[i]=next.group;swaps.push(next.change);}
   }
 }else{
   wins[winner-1]++;
   const loser=3-winner,observed=frames[loser-1],member=groups[loser-1].members[groups[loser-1].active];
   lastLoser=f({comicType:member.comicType,qi:avmInt(observed.qi),id:member.id,seat:loser});
   healing=heal(frames[winner-1].hp,frames[winner-1].hpMax,gameTime,gameTimeMax);
   const next=advanceGroup(groups[loser-1],lastLoser);
   if(!next)matchFinished=true;
   else{groups[loser-1]=next.group;swaps.push(next.change);}
 }
 const result=f({mode:12,scope:"team-round-rules-only",battleReady:false,round:state.round+1,wins:f(wins),lastLoser,
    groups:f(groups),finished:matchFinished,winnerTeam:matchFinished?winnerTeam:null});
 return f({scope:"hypothetical-source-rule-projection",combatReceipt:false,battleReady:false,result,
   roundOutcome:f({cause,winner,draw,round:state.round}),healing,swaps:f(swaps),
   continuation:matchFinished?"return-to-select":draw&&!swaps.length?"repeat-current-pair":"start-next-team-fight",
   gameTimeNext:gameTimeMax,lastWinnerHpToRestore:!draw&&!matchFinished?healing.storedHP:null});
}
