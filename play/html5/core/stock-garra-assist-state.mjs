// Original assist ID `garra` (Gaara), not the playable fighter. This pure
// clock places source commands; it never claims a detached attacker hit.
const freeze=Object.freeze;
const cue=(type,details)=>freeze({type,...details});
const patch=(s,details,events=[])=>freeze({...s,...details,events:freeze(events)});
const validDir=d=>d===1||d===-1;
const portal=(state,frame,phase)=>cue("garra-portal",{frame,phase,symbolId:776,soundId:10,
  x:state.x,y:state.y,direct:1});

export const STOCK_GARRA_ASSIST_MARKER=freeze({id:"atm1",power:50,hitType:5,hitx:0,hity:0,hurtTime:2000,hurtType:0,isBreakDef:false});

export function createStockGarraAssist({ownerId,x,y,direct}={}){
  if(typeof ownerId!=="string"||!ownerId||!validDir(direct)||![x,y].every(Number.isFinite))
    throw new TypeError("Gaara assist requires authenticated owner coordinates");
  const state={id:"garra",ownerId,x:x-30*direct,y,direct,frame:2,active:true,visible:true,cinematic:false};
  return patch(state,{},[portal(state,2,"enter")]);
}

export function advanceStockGarraAssist(previous,{source="world",animation=false,target=null}={}){
  if(!previous.active||!animation||source!==(previous.cinematic?"effect":"world"))return patch(previous,{});
  const frame=previous.frame+1,next={frame},events=[];
  if(frame===16){
    next.cinematic=true;
    events.push(cue("garra-cinematic-start",{frame,symbolId:842,soundId:8,super:false,
      pauseWorld:true,hitEnabled:false,mapVisible:false,cameraFocus:false,
      x:previous.x,y:previous.y-50,direct:1}));
  }else if(frame===38){
    next.cinematic=false;
    events.push(cue("garra-scene-restore",{frame,pauseWorld:false,hitEnabled:true,mapVisible:true,cameraResume:true}));
  }else if(frame===43||frame===47){
    events.push(cue("garra-source-sound",{frame,soundId:frame===43?27:53}));
  }else if(frame===44){
    events.push(cue("garra-shine",{frame,color:9461816}));
    // FighterAttacker.init starts at owner X when no live target exists;
    // moveToTargetX with offset zero affects only the initial horizontal
    // position. The authored child Y is kept relative to the assist, and
    // applyG=false does not move the floor/sprite registration.
    events.push(cue("garra-detach",{frame,child:"atmmc",symbolId:50,ownerId:previous.ownerId,
      x:Number.isFinite(target?.x)?target.x:previous.x,y:previous.y-89.15,
      direct:previous.direct,applyG:false,followTargetX:false,followTargetY:false}));
  }else if(frame===84){
    next.visible=false;next.active=false;next.parkedFrame=1;
    events.push(portal(previous,frame,"exit"),cue("garra-remove",{frame,parkedFrame:1}));
  }
  return patch(previous,next,events);
}

export function createStockGarraDetached(event){
  if(event?.type!=="garra-detach"||event.symbolId!==50||event.frame!==44||event.applyG!==false||
    !validDir(event.direct)||![event.x,event.y].every(Number.isFinite))
    throw new TypeError("An original Gaara detached spawn is required");
  return freeze({x:event.x,y:event.y,direct:event.direct,frame:1,active:true,visible:true,hitActive:false});
}

export function advanceStockGarraDetached(previous,{animation=false}={}){
  if(!previous.active||!animation)return previous;
  const frame=previous.frame+1, active=frame<30;
  return freeze({...previous,frame,active,visible:active,hitActive:frame>=7&&frame<=9});
}
