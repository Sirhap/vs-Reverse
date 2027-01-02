import {createArcadeIchigoAirUShot,advanceArcadeIchigoAirUShot,resolveArcadeIchigoAirUContact} from "./stock-arcade-ichigo-air-u.mjs";
import {STOCK_ICHIGO_AIR_U_PROJECTILE} from "./stock-ichigo-air-u.mjs";
// Original neutral #642 U startup, cues and #107 detached flight.
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {enterStockIchigoGroundU,advanceStockIchigoGroundU,createStockGroundProjectile,advanceStockGroundProjectile,resolveStockGroundProjectileContact,STOCK_ICHIGO_GROUND_U} from "./stock-ichigo-ground-u.mjs";
import {STOCK_J_ACTION} from "./stock-j-action.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {createIchigoGroundUShine} from "./stock-ichigo-ground-u-paint.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {beginArcadeGroundUFatal} from "./stock-arcade-ground-u-death.mjs";
import {startArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const profile=STOCK_ICHIGO_GROUND_U.projectile;
const j1=a=>a.active==="attack"&&a.actionLabel===STOCK_J_ACTION.label&&a.strike;
const linked=a=>j1(a)&&a.frame>=STOCK_J_ACTION.grant&&a.frame<=STOCK_J_ACTION.last&&a.strike.read().actionGrants?.zhao1==="招1";
export function createArcadeGroundU(pack,play,entry,rng,{playVoice=play,voiceBusy=()=>false,resources,receipts,mission}={}){
 if(!isOriginalArcadeGroundU(pack))return null;
 let shots=[],airShots=[],contacts=[],shine=createIchigoGroundUShine();
 const fx=createStockHitEffectTrack(m=>m.source===679?pack.readImpact(m.age):pack.readFloor(m.source,m.age),{spliceOnExpiry:true});
 const art=pack.action;
 function paint(ctx,image,cel,x,y,facing){
   if(!cel)throw Error("Missing native ground U cell");
   ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,cel.sx,cel.sy,cel.sw,cel.sh,cel.x,cel.y,cel.width,cel.height);ctx.restore();
 }
 return Object.freeze({
   accepts(a,k,t){return a.active==="ground-u"||t.actionEnabled&&k.skill&&!k.attack&&!k.up&&!k.down&&!k.jump&&!k.dash&&!k.assist&&(["idle","walk"].includes(a.pose)&&!a.strike&&(!k.left&&!k.right||t.allowDirectionalU)||linked(a))&&!a.hurt;},
   pendingJ1(a,k){return j1(a)&&k.skill&&!k.up&&!k.down&&!k.jump&&!k.dash&&!k.assist;},
   step(a,k,t){
     const link=linked(a),moving=advanceStockWalkPosition(a);
     const s=a.active==="ground-u"?advanceStockIchigoGroundU(moving,t):
       enterStockIchigoGroundU(link?{...moving,actionGrants:a.strike.read().actionGrants}:moving,k,{...t,allowJ1Link:link,allowWalk:true});
     if(link&&s)a.strike.retire();
     if(!s)throw Error("Unqualified ground U");
     if(s.cue?.type==="sound")play(art.audio[s.cue.id]);
     if(s.cue?.type==="shine")shine.step(s.cue);
     if(s.cue?.type==="fire")shots.push(createStockGroundProjectile(profile,s,"p1-zh1-"+t.tick));
     return {...s,strike:null,child:s.pose==="idle"?3:0,cachedBodyFrame:t.animation?s.frame:a.cachedBodyFrame};
   },
   stepShine(animation){shine.step(null);fx.advance(animation);},drawShine(ctx){shine.draw(ctx);fx.shine(ctx,0);},
   targets:()=>[...shots,...airShots],
   airCue(a,t){
     if(a.airUCue)play(resources.p1.arcadeAirU.audio[a.airUCue]);
     if(a.airUShine)shine.step(a.airUShine);
     if(a.airUFire){const s=createArcadeIchigoAirUShot(a,t,resources);if(!s)return false;airShots.push(s);}
     return true;
   },
   advance(target,box,pair,t,round,{rejectFatal=false}={}){
     if(pair.ko||pair.contacts?.length){
       if(pair.ko&&airShots.length)return {boundary:true,air:true};
       if(shots.some(s=>s.phase==="flight"))return {boundary:true};
       // A detached AIR shot still moves. Only a real competing overlap
       // is an unsupported contact rather than every unrelated melee.
       airShots=airShots.map(s=>advanceArcadeIchigoAirUShot(s,t,resources)).filter(Boolean);
       for(const s of airShots){if(s.floorImpact)fx.startShake(1,200);if(resolveArcadeIchigoAirUContact(s,target,box,t,resources,{competing:true}))return {boundary:true,air:true};}
       return null;
     }
     shots=shots.map(s=>advanceStockGroundProjectile(s,t)).filter(Boolean);
     airShots=airShots.map(s=>advanceArcadeIchigoAirUShot(s,t,resources)).filter(Boolean);
     for(const s of airShots)if(s.floorImpact)fx.startShake(1,200);
     for(const [index,s] of airShots.entries()){
       const found=resolveArcadeIchigoAirUContact(s,target,box,t,resources,{competing:shots.some(p=>resolveStockGroundProjectileContact(p,{...target,body:box?{left:box.x,right:box.x+box.width,top:box.y,bottom:box.y+box.height}:null,canBeHit:target.isAllowBeHit&&target.hitGap===0},t).contact)});
       if(found?.boundary)return {boundary:true,air:true};
       if(!found)continue;
       airShots[index]=found.shot;const {hit,actor}=found;
       // Sakura's source hurtFly list is empty; the original voice rate
       // draw remains, but no other fighter's voice may be played.
       if(!voiceBusy())rng();
       fx.mark({source:679,...hit.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});fx.flash();fx.startShake(6,400);play(pack.audio[6]);
       const row=Object.freeze({round,tick:t.outerTick,...hit,frame:s.frame,victimFrame:target.frame,targetActionState:target.actionState});
       contacts.push(row);
       return {pair:{...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+hit.ownerQiDelta)},p2:actor,freeze:24,contacts:[row]},row};
     }
     for(const [index,s] of shots.entries()){
       const body=box?{left:box.x,right:box.x+box.width,top:box.y,bottom:box.y+box.height}:null;
       const found=resolveStockGroundProjectileContact(s,{...target,body,canBeHit:target.isAllowBeHit&&target.hitGap===0},t);
       if(found.contact){
         const {hitRect,hitVO}=found.contact,hit={power:hitVO.power,hitType:5,facing:s.facing};
         const center={x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2};
         if(target.hp<=hitVO.power){
           if(airShots.length)return {boundary:true,air:true};
           if(rejectFatal)return {boundary:true};
           const row=Object.freeze({round,tick:t.outerTick,kind:"ko",attacker:"p1",target:"p2",frame:s.frame,hpAfter:0,hitType:5,hitCenter:center,sourceAction:"ground-u",victimFrame:target.frame,targetActionState:target.actionState});
           const ko=beginArcadeGroundUFatal({resources,receipts,mission,entry,victim:target,shot:s,body,t,row});
           if(!ko)return {boundary:true};
           target.hurt?.retire();shots[index]=found.projectile;contacts.push(row);
           return {pair:{...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+hitVO.power*.1)},p2:ko.actor,freeze:24,contacts:[row],ko},row};
         }
         const next=startArcadeGroundUFly(target,hit);
         if(!next)return {boundary:true};
         target.hurt?.retire();shots[index]=found.projectile;
         if(!voiceBusy()){
           // FighterVoiceCtrler rate draw precedes even an empty voice list.
           // Neji's signed pair of living fly clips additionally requires its RNG choice.
           let voice;
           if(target.id==="neji"||target.id==="gaara")voice=entry.reactions.voice("hurtFly",{rate:1,random:rng});
           else{
             rng();
             if(target.id==="lee"||target.id==="temari")voice=entry.reactions.voice("hurtFly");
             else if(target.id==="sasuke")voice=entry.actor.voice("hurtFly");
           }
           if(voice)playVoice(voice,"hurtFly");
         }
         fx.mark({source:679,...center,age:0,rotation:Math.trunc(rng()*360),add:true});fx.flash();fx.startShake(6,400);play(pack.audio[6]);
         const row=Object.freeze({round,tick:t.outerTick,attacker:"p1",target:"p2",frame:s.frame,hpAfter:next.hp,hitType:5,hitCenter:center,sourceAction:"ground-u",victimFrame:target.frame,targetActionState:target.actionState});
         contacts.push(row);
         return {pair:{...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+hitVO.power*.1)},p2:next,freeze:24,contacts:[row]},row};
       }
     }
     return null;
   },
   advanceKoShots(t){shots=shots.map(s=>advanceStockGroundProjectile(s,t)).filter(Boolean);},
   drawActor(ctx,a,x,y){if(a.active!=="ground-u")return false;paint(ctx,art.image,art.frame(a.frame),x,y,a.facing);return true;},
   drawShots(ctx){for(const s of shots)paint(ctx,art.projectileImage,art.projectileFrame(s.frame),s.x,s.y,s.facing);
     for(const s of airShots){const c=art.projectileFrame(s.frame);if(!c)throw Error("Missing native #107 AIR U cell");ctx.save();try{ctx.translate(s.x,s.y);ctx.scale(s.facing,1);ctx.rotate(STOCK_ICHIGO_AIR_U_PROJECTILE.rotation*Math.PI/180);ctx.scale(STOCK_ICHIGO_AIR_U_PROJECTILE.scale,STOCK_ICHIGO_AIR_U_PROJECTILE.scale);ctx.drawImage(art.projectileImage,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}
   },
   floor(symbol,a,sound){fx.mark({source:symbol,x:a.x,y:a.y,age:0,add:false});fx.startShake(symbol===543?6:2,500);play(pack.audio[sound]);},
   drawEffects:ctx=>fx.draw(ctx),shakeY:fx.shiftY,
   clear(){shots=[];airShots=[];contacts=[];shine=createIchigoGroundUShine();fx.reset();},
   read:()=>Object.freeze({shots:shots.map(({x,y,frame,velocity,facing})=>({x,y,frame,velocity,facing})),airShots:airShots.map(s=>({...s})),contacts:[...contacts],effects:fx.witness()}),
 });
}
