// Original Kon assist only. Pure source-timeline witness; caller owns combat
// admission, gravity/map contact, hit geometry, paint, and actual Web Audio.
const frozen=Object.freeze;
const event=(type,data)=>frozen({type,...data});
const changes=(s,next,events=[])=>frozen({...s,...next,events:frozen(events)});

export const STOCK_KON_ASSIST_HIT=frozen({
  id:"atm1",power:10,powerRate:1,hitType:2,hitx:1,hity:0,hurtTime:300,hurtType:0,
  checkDirect:true,isBreakDef:false,
});
export const STOCK_KON_ASSIST_POWER=frozen({delta:.3,seconds:5,ownerRenderTicks:300});
const portal=(state,frame,phase)=>event("kon-portal",{
  frame,phase,symbolId:336,soundId:20,effect:"fz_bleach",ownerId:state.ownerId,
  x:state.x,y:state.y,direct:1,
});

export function createStockKonAssist({ownerId,x,y,direct}={}){
  if(typeof ownerId!=="string"||!ownerId||!Number.isFinite(x)||!Number.isFinite(y)||(direct!==1&&direct!==-1)){
    throw new TypeError("Kon requires an exact owner and signed spawn point");
  }
  const state={
    id:"kon",ownerId,x:x-30*direct,y,direct,frame:2,visible:true,active:true,attacking:true,
    cinematic:false,hitActive:false,parkedFrame:null,
  };
  // FighterEventCtrl draws the portal before Assister.goFight() jumps to F2.
  return changes(state,{},[portal(state,2,"enter")]);
}

export function advanceStockKonAssist(previous,{source="world",animation=false}={}){
  if(!previous.active||!animation||source!==(previous.cinematic?"effect":"world")){
    return changes(previous,{});
  }
  const frame=previous.frame+1, next={frame}, events=[];
  if(frame===15){
    next.cinematic=true;
    events.push(event("kon-cinematic-start",{frame,symbolId:842,soundId:8,effect:"bisha",super:false,
      pauseWorld:true,hitEnabled:false,mapVisible:false,filtersVisible:false,cameraFocus:false,
      x:previous.x,y:previous.y-50,direct:1}));
  }else if(frame===30){
    next.cinematic=false;
    events.push(event("kon-scene-restore",{frame,pauseWorld:false,hitEnabled:true,mapVisible:true,filtersVisible:true,cameraResume:true}));
  }else if(frame===37||frame===62){
    events.push(event("kon-source-sound",frame===37?{frame,soundId:19}:{frame,soundId:44,outPoint44100:70420}));
  }else if(frame===67){
    next.attacking=false;
    events.push(event("kon-attack-end",{frame}));
  }else if(frame===69){
    events.push(event("kon-owner-power",{frame,ownerId:previous.ownerId,...STOCK_KON_ASSIST_POWER,
      startEffect:"buff_effect_power",holdEffect:"buff_power",startSymbolId:159,holdSymbolId:141}));
  }else if(frame===101){
    next.visible=false;next.active=false;next.attacking=false;next.parkedFrame=1;
    events.push(portal(previous,frame,"exit"));
    events.push(event("kon-remove",{frame,parkedFrame:1,ownerId:previous.ownerId}));
  }
  next.hitActive=(next.attacking??previous.attacking)&&frame>=37&&frame<=64;
  return changes(previous,next,events);
}

// FighterBuffCtrler stores the initial resumeValue once per active attack buff.
// Recalls refresh the duration and replace the same delta; they do not stack.
export function applyStockKonPowerBuff(previous,{ownerId,attackRate}={}){
  if(typeof ownerId!=="string"||!ownerId||!Number.isFinite(attackRate)||
      (previous&&!previous.finished&&previous.ownerId!==ownerId)){
    throw new TypeError("Kon's power buff belongs only to the calling fighter");
  }
  const resumeValue=previous&&!previous.finished?previous.resumeValue:attackRate;
  return frozen({ownerId,resumeValue,attackRate:resumeValue+STOCK_KON_ASSIST_POWER.delta,
    remaining:STOCK_KON_ASSIST_POWER.ownerRenderTicks,finished:false});
}

export function stepStockKonPowerBuff(previous,{ownerId,ownerRendered=false}={}){
  if(!previous||previous.finished||ownerId!==previous.ownerId||!ownerRendered)return previous;
  const remaining=previous.remaining-1;
  return frozen({...previous,remaining,finished:remaining===0,
    attackRate:remaining===0?previous.resumeValue:previous.attackRate});
}
