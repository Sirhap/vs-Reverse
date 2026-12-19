// Original ShadowEffectView lifetime for the private #499 Air J slice.
// This is the independent effect-side clock, not fighter animation or raster.
import {isStockRukiaAirJState,isStockRukiaAirJReceipt} from "./stock-rukia-air-j.mjs";

export const STOCK_RUKIA_AIR_J_SHADOW=Object.freeze({
  sourceFrame:87,stopFrame:68,fxDividerGap:1,addGap:1,initialAlpha:.8,alphaLoss:.1,
  rgbOffset:Object.freeze([0,100,255]),playerLayerIndex:0,
});
const S=STOCK_RUKIA_AIR_J_SHADOW,owned=new WeakSet(),empty=Object.freeze([]);
const ev=(type,values={})=>Object.freeze({type,...values});
function own(s){const value=Object.freeze(s);owned.add(value);return value;}
function check(s){if(!owned.has(s))throw new TypeError("Expected owned Rukia Air J shadow clock");}
const matches=(receipt,type,frame)=>isStockRukiaAirJReceipt(receipt)&&
  receipt.events.some(event=>event.type===type&&event.frame===frame);

export function createStockRukiaAirJShadowClock({fxDividerCounter=0}={}){
  if(fxDividerCounter!==0&&fxDividerCounter!==1)throw new RangeError("Invalid 60→30 Hz effect divider");
  return own({active:false,retained:false,fxDividerCounter,fxTick:0,addCounter:0,
    nextId:1,oldestFirst:empty,lastCommandTick:-1});
}

export function beginStockRukiaAirJShadow(clock,receipt){
  check(clock);
  if(!matches(receipt,"swing",S.sourceFrame)||receipt.tick<=clock.lastCommandTick)return clock;
  return own({...clock,active:true,retained:true,addCounter:clock.retained?clock.addCounter:0,lastCommandTick:receipt.tick});
}

export function stopStockRukiaAirJShadow(clock,receipt){
  check(clock);
  if(!clock.retained||!matches(receipt,"land",S.stopFrame)||receipt.tick<=clock.lastCommandTick)return clock;
  return own({...clock,active:false,lastCommandTick:receipt.tick});
}

export function readStockRukiaAirJShadow(clock){
  check(clock);
  return Object.freeze({active:clock.active,retained:clock.retained,fxTick:clock.fxTick,
    oldestFirst:clock.oldestFirst,paintOrder:Object.freeze([...clock.oldestFirst].reverse())});
}

function snapshotActor(actor,fxTick,id){
  if(!isStockRukiaAirJState(actor)||actor.phase!=="air-j"||actor.frame<S.sourceFrame||
     !Number.isInteger(actor.childFrame)||actor.childFrame<1||actor.childFrame>8)return null;
  return Object.freeze({id,sourceFrame:actor.frame,childFrame:actor.childFrame,x:actor.x,y:actor.y,
    facing:actor.facing,sourceTick:actor.tick,capturedAtFx:fxTick,alpha:S.initialAlpha});
}

/** Call before the actor world, even on hitstop, with the previous completed
 * actor state. Manual pause skips EffectCtrl entirely and cannot rephase it. */
export function advanceStockRukiaAirJShadowClock(clock,{outerRan=true,manuallyPaused=false,captureFrame}={}){
  check(clock);
  if(!outerRan||manuallyPaused)return Object.freeze({state:clock,events:empty});
  if(clock.fxDividerCounter<S.fxDividerGap)
    return Object.freeze({state:own({...clock,fxDividerCounter:clock.fxDividerCounter+1}),events:empty});
  const fxTick=clock.fxTick+1;
  let active=clock.active,retained=clock.retained,addCounter=clock.addCounter,nextId=clock.nextId;
  let cels=clock.oldestFirst;
  const events=[];
  if(retained){
    if(!active&&cels.length===0){
      retained=false;
      events.push(ev("shadow-view-remove",{fxTick}));
    }else{
      cels=[...cels];
      if(active&&addCounter++>S.addGap){
        const row=snapshotActor(captureFrame,fxTick,nextId);
        addCounter=0;
        if(row){
          nextId++;
          cels.push(row);
          events.push(ev("shadow-capture",{fxTick,id:row.id,sourceFrame:row.sourceFrame,sourceTick:row.sourceTick}));
        }
      }
      // Literal ShadowEffectView.as post-splice increment intentionally
      // skips the just-shifted successor. No epsilon for source <=0.
      for(let i=0;i<cels.length;i++){
        const row=cels[i],alpha=row.alpha-S.alphaLoss;
        if(alpha<=0){
          const successor=cels[i+1]?.id??null;
          cels.splice(i,1);
          events.push(ev("shadow-bitmap-remove",{fxTick,id:row.id,skippedSuccessor:successor}));
        }else cels[i]=Object.freeze({...row,alpha});
      }
      cels=Object.freeze(cels);
    }
  }
  const state=own({...clock,active,retained,addCounter,nextId,fxDividerCounter:0,fxTick,oldestFirst:cels});
  return Object.freeze({state,events:Object.freeze(events)});
}
