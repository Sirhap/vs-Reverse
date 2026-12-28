import test from "node:test";
import assert from "node:assert/strict";
import {enterIchigoDownU,advanceIchigoDownU} from "../core/stock-ichigo-down-u.mjs";
import {enterLocalIchigoGroundU,isStockIchigoGroundUAction} from "../core/stock-ichigo-ground-u.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

test("F328–340 native S+U has the neutral U grant independently of J1",()=>{
 const context={mode:40,stage:XIANSHI_STAGE,actionEnabled:true,animation:false};
 for(const facing of [-1,1]){
  const a={id:"ichigo",fighterId:"ichigo",actorSymbol:642,slot:"p1",active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",x:400,y:570,facing,alive:true,grounded:true,vecX:0,vecY:0,energy:100,qi:50};
  let s=enterIchigoDownU(a,{down:true,skill:true},{enabled:true});
  while(s.frame!==1){
   const live=s.frame>=328&&s.frame<=340;
   for(const input of [{skill:true},{skill:true,attack:true},{skill:true,left:true},{skill:true,jump:true},{skill:true,dash:true}]){
    const next=enterLocalIchigoGroundU(s,input,context);
    assert.equal(!!next,live,"F"+s.frame+" "+JSON.stringify(input));
    if(next){assert(isStockIchigoGroundUAction(next));assert.deepEqual([next.frame,next.qi,next.energy,next.vecX,next.facing,next.x],[274,s.qi,s.energy,0,facing,s.x]);}
   }
   assert(!enterLocalIchigoGroundU(s,{skill:true,up:true},context));
   if(live){
    const forged=JSON.parse(JSON.stringify(s));assert(!enterLocalIchigoGroundU(forged,{skill:true},context));
    assert(!enterLocalIchigoGroundU(s,{skill:true},{...context,mode:22}));
    assert(!enterLocalIchigoGroundU({...s,inAir:true,grounded:false},{skill:true},context));
   }
   s=advanceIchigoDownU(s,{animation:true});
  }
 }
});
