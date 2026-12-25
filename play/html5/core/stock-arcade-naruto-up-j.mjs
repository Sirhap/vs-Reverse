// Original first-form #737 砍技2 and independently rendered FighterAttacker clones.
// A clone has no body marker; it is neither a bullet nor a fighter target.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakMap(),spawned=new WeakSet();
const seal=(p,v)=>{v=f(v);owners.set(v,p);return v;};
export const isArcadeNarutoClone=(p,v)=>isOriginalNarutoUpJ(p)&&owners.get(v)===p;
export function canEnterNarutoUpJ(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.up&&input.attack&&!input.down&&!input.jump&&!input.left&&!input.right&&!input.super&&!input.assist&&
  (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.actionLabel==="砍2"&&a.actionGrants?.skill2==="砍技2"&&a.frame>=154&&a.frame<=162));
}
export function advanceNarutoUpJ(pack,a,{enter=false,animation=false}={}){
 if(!isOriginalNarutoUpJ(pack))throw Error("Signed Naruto W+J source required");
 let v={...a,upJCue:null,upJSpawn:false};
 if(enter)v={...v,active:"naruto-up-j",pose:"naruto-up-j",frame:290,actionState:11,actionLabel:"砍技2",actionGrants:f({}),vecX:0,vecY:0,dampingX:0,dampingY:0};
 if(!animation)return v;
 const frame=v.frame+1;
 if(frame===328)return {...v,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0};
 const event={294:{vecX:4*v.facing,dampingX:0},303:{dampingX:.8},308:{upJSpawn:true},313:{upJSpawn:true}};
 return {...v,...event[frame],frame,upJCue:pack.sounds(737,frame).length?frame:null};
}
export function spawnNarutoClone(pack,a,mission){
 if(!isArcadeNarutoPlayer(a,mission)||!isOriginalNarutoUpJ(pack)||a.active!=="naruto-up-j"||!a.upJSpawn||spawned.has(a))return null;
 const pos=pack.spawn(a.frame,a.x,a.y,a.facing);if(!pos)return null;
 spawned.add(a);
 return seal(pack,{...pos,facing:pos.d,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,allowCrossMapXY:false,allowCrossMapBottom:false,isAttacking:false});
}
export function advanceNarutoClone(pack,a,{animation=false,stage,speedPlus=.5}={}){
 if(!isArcadeNarutoClone(pack,a)||!stage)return null;
 let v=stepStockJumpPhysics(a,{stage,speedPlus});
 if(!animation)return seal(pack,{...v,cue:null});
 const frame=v.frame+1,first=v.symbol===236;
 // Source removes on totalFrames-1 irrespective of endAct. 236 has 36
 // frames, 249 has 42. The visible smoke lasts through F34/F39.
 if(frame===(first?35:41))return null;
 if(frame===2)v={...v,vecX:15*v.facing};
 if(frame===(first?7:15))v={...v,dampingX:first?2:4};
 return seal(pack,{...v,frame,cue:pack.sounds(v.symbol,frame).length?frame:null});
}
export function sampleNarutoClone(pack,a,body){
 if(!isArcadeNarutoClone(pack,a)||!body)return null;
 const hit=pack.frame(a.symbol,a.frame)?.hit,rect=hit&&stockSecondJIntersection(stockSecondJWorldRect(hit.rect,a),body);
 return rect?f({hitVO:hit.vo,contact:rect}):null;
}
