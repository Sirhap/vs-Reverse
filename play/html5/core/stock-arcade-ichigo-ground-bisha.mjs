// Source #642 neutral I in the signed Sakura village host. The original
// motion and detached projectile reducers remain independent of the arena.
import {enterIchigoGroundBisha,stepIchigoGroundBisha,fireIchigoGroundBishaShot,advanceIchigoGroundBishaShot,isIchigoGroundBishaAction,isIchigoGroundBishaShot,readIchigoGroundBishaShotVO,readIchigoGroundBishaShotOverlap,stopIchigoGroundBishaShot} from "./stock-ichigo-ground-bisha.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {isOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createIchigoGroundUShine} from "./stock-ichigo-ground-u-paint.mjs";
import {beginStockSakuraOrdinaryHurt} from "./stock-arcade-sakura-ordinary-hurt.mjs";
import {startArcadeIchigoGroundBishaFly} from "./stock-arcade-ground-u-fly.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";

const F=Object.freeze,actions=new WeakMap(),hurtOwners=new WeakMap(),arcadeShots=new WeakMap();
const J=STOCK_JUMP_PROFILES.sakura.frames;
function valid(resources,receipts){
 const m=resources?.mission;return resources?.mode===20&&isStockArcadeCandidateFirstStage(m)&&m.p2.fighter==="sakura"&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeCandidateEntry(resources.p2?.candidate,"sakura")&&
   isOriginalIchigoGroundBisha(resources.p1?.arcadeBisha)&&isOriginalStockBishaCutIn(resources.p1?.arcadeBishaCutIn);
}
export function ownsArcadeIchigoGroundBisha(a,resources,mission){
 const s=a?.bishaState,o=actions.get(s);
 return !!o&&!!(resources||mission)&&(!resources||o.resources===resources)&&(!mission||o.resources.mission===mission)&&valid(o.resources,o.receipts)&&
   a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&a.active==="ichigo-ground-bisha"&&a.frame===s.frame&&isIchigoGroundBishaAction(s,o.resources.p1.arcadeBisha);
}
export function ownsArcadeIchigoBishaHurt(a,mission){
 const o=hurtOwners.get(a?.bishaHurt);return !!o&&o.resources.mission===mission&&valid(o.resources,o.receipts)&&a.id==="sakura"&&a.actorSymbol===629&&a.active==="ichigo-bisha-small-hurt"&&
 (a.pose==="hurt"&&a.frame>=932&&a.frame<=939||a.pose==="jump"&&(a.frame===J.fall||a.frame>=J.land&&a.frame<J.landIdleCallback));
}
export function ownsArcadeIchigoGroundBishaShot(s,mission){
 const o=arcadeShots.get(s);return !!o&&o.resources.mission===mission&&valid(o.resources,o.receipts)&&isIchigoGroundBishaShot(s,o.resources.p1.arcadeBisha);
}
export function createArcadeIchigoGroundBisha({resources,receipts,play,rng=Math.random,voiceBusy=()=>false}={}){
 const art=resources?.p1?.arcadeBisha,u=resources?.p1?.arcadeGroundU,common=resources?.kon?.effects;
 if(!valid(resources,receipts)||!isOriginalArcadeGroundU(u)||!isVerifiedOriginalKonEffects(common)||typeof play!=="function")return null;
 const cut=createStockBishaCutInPainter(resources.p1.arcadeBishaCutIn,art),fx=createStockHitEffectTrack(e=>u.readImpact(e.age),{spliceOnExpiry:true}),shine=createIchigoGroundUShine();
 if(!cut)return null;
 let shots=[],face=null,flash=null,events=[];
 const fired=new WeakSet(),record=e=>{events.push(F(e));if(events.length>48)events.shift();};
 function project(a,s,entry,animation){
   if(s.frame===1)return {...a,...s,qi:a.qi,active:"move",pose:"idle",actionLabel:"站立",child:3,bishaState:null,cachedBodyFrame:1};
   actions.set(s,{resources,receipts});
   return {...a,...s,qi:entry?s.qi:a.qi,active:"ichigo-ground-bisha",pose:"attack",actionLabel:"必杀",bishaState:s,child:0,cachedBodyFrame:entry?null:animation?s.frame:a.cachedBodyFrame,strike:null};
 }
 function consume(a,s,other,t){
   if(s.cue){const sound=art.cue(s.cue);if(sound)play(sound);record({type:"bisha-cue",frame:s.cue});}
   if(s.frame===488&&!face){face=startStockBishaCutIn(a.x,other.x,t.camera.zoom);flash={age:0,x:a.x,y:a.y-50};record({type:"bisha-cinema",frame:488});}
   else if(face)face=advanceStockBishaCutIn(face);
   if(s.frame===516&&face){face=null;record({type:"bisha-resume",frame:516});}
   if(s.issuedAt===s.frame&&!fired.has(s)){
     const shot=fireIchigoGroundBishaShot(art,s);if(!shot)return false;
     fired.add(s);shots.push(shot);arcadeShots.set(shot,{resources,receipts});record({type:"bisha-shot",frame:s.frame,symbol:shot.symbol});shine.step({type:"shine",alpha:.2});
   }return true;
 }
 function overlap(shot,v,body){
   if(!v?.alive||v.hitGap!==0||v.isAllowBeHit!==true||!body)return null;
   return readIchigoGroundBishaShotOverlap(art,shot,{left:body.x,right:body.x+body.width,top:body.y,bottom:body.y+body.height});
 }
 return F({
   enter(a,input,t,other){const s=enterIchigoGroundBisha(art,a,input,{enabled:t.actionEnabled,animation:t.animation,constrainedX:a.x});
     if(!s)return null;record({type:"bisha-enter",frame:s.frame,qiBefore:a.qi,qiAfter:s.qi});return project(a,s,true,t.animation);},
   step(a,other,t,constrainedX=a.x){
     if(!ownsArcadeIchigoGroundBisha(a,resources))return null;
     const s=stepIchigoGroundBisha(art,a.bishaState,{animation:t.animation,worldRan:!a.bishaState.casterOnly,constrainedX});
     if(!s||!consume(a,s,other,t))return null;return project(a,s,false,t.animation);
   },
   advanceFx(animation){fx.advance(animation);shine.step(null);if(flash&&animation){flash.age++;if(!readOriginalKonEffectFrame(common,"flash",flash.age))flash=null;}},
   advanceShots(v,body,pair,t){
     const previous=shots;shots=shots.map(s=>advanceIchigoGroundBishaShot(art,s,t)).filter(Boolean);for(const s of previous)arcadeShots.delete(s);for(const s of shots)arcadeShots.set(s,{resources,receipts});
     if(!t.animation)return null;
     const candidates=shots.map((s,i)=>({s,i,rect:overlap(s,v,body)})).filter(x=>x.rect);
     if(!candidates.length)return null;if(candidates.length!==1||pair.contacts?.length||pair.ko||t.timeoutHpLocked)return {boundary:"bisha-competing"};
     const {s,i,rect}=candidates[0],vo=readIchigoGroundBishaShotVO(s),p=vo?.power;
     if(!vo||v.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==resources.map.stage.playerBottom||v.isTouchSide!==false||
       v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hp<=p||
       !["idle","walk","hurt"].includes(v.pose))return {boundary:"bisha-contact"};
     const hit=F({sourceAction:"ichigo-ground-bisha",attacker:"p1",target:"p2",issuedAt:s.issuedAt,frame:s.frame,hitType:vo.hitType,hitVO:vo,hpBefore:v.hp,hpAfter:v.hp-p,
       pushX:vo.hitx*s.facing,hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2})});
     let next;
     if(vo.hurtType===0){
       next=beginStockSakuraOrdinaryHurt(v,{hpAfter:hit.hpAfter,vecX:hit.pushX,vecY:0,hold:33,active:"ichigo-bisha-small-hurt"});
       if(next){const token=F({});hurtOwners.set(token,{resources,receipts});next={...next,bishaHurt:token,qi:Math.min(300,v.qi+6.4)};}
     }else next=startArcadeIchigoGroundBishaFly(v,hit);
     const stopped=stopIchigoGroundBishaShot(art,s);if(!next||!stopped)return {boundary:"bisha-hurt"};
     shots[i]=stopped;arcadeShots.delete(s);arcadeShots.set(stopped,{resources,receipts});v.hurt?.retire();v.strike?.retire();
     if(!voiceBusy())rng();fx.mark({source:679,...hit.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});fx.flash();fx.startShake(6,400);play(u.audio[6]);
     record({type:"bisha-hit",issuedAt:s.issuedAt,hpAfter:hit.hpAfter});
     return {hit,pair:{...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+p*.1)},p2:next,freeze:24}};
   },
   drawActor(ctx,a){return ownsArcadeIchigoGroundBisha(a,resources)&&art.drawActor(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y});},
   drawBack(ctx){return face?cut.draw(ctx,face):false;},
   draw(ctx){for(const s of shots)if(isIchigoGroundBishaShot(s,art))art.drawMissile(ctx,s);
     if(flash){const row=readOriginalKonEffectFrame(common,"flash",flash.age),c=row?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}fx.draw(ctx);},
   shine(ctx){shine.draw(ctx);fx.shine(ctx,0);},shiftY:fx.shiftY,shiftX:fx.shiftX,
   cinematic:()=>!!face,targets:()=>[...shots],hasPending:()=>shots.length>0,
   read:()=>F({face:face?[face.slot,face.frame]:null,shots:[...shots],events:[...events],fx:fx.witness()}),
   clear(){for(const s of shots)arcadeShots.delete(s);shots=[];face=null;flash=null;events=[];fx.reset();}
 });
}
