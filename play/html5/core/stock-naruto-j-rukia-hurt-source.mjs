import {STOCK_RUKIA_WALK} from "./stock-rukia-walk-source.mjs";
import {STOCK_NARUTO_J1_CUES} from "./stock-naruto-j1-cues.mjs";
export const stockNarutoJRukiaStandingBody=Object.freeze({x:STOCK_RUKIA_WALK.bounds.x,y:STOCK_RUKIA_WALK.bounds.y,
  width:STOCK_RUKIA_WALK.bounds.w,height:STOCK_RUKIA_WALK.bounds.h});
export const STOCK_NARUTO_J_RUKIA_HURT=Object.freeze({
  victimSymbol:499,attackerSymbol:737,sourceContactFrame:132,nearGap:46,
  hitVO:Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}),
  hurt:Object.freeze({entry:854,firstWarm:855,last:861,hold:12,resumeCallback:13,gap:4,dampingX:.1,dampingY:.5,
    body:Object.freeze({...stockNarutoJRukiaStandingBody,x:-77/20})}),
  effect:STOCK_NARUTO_J1_CUES.hit,
});
