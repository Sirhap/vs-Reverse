import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {isIkkakuAirDashReceipt,isIkkakuGroundDashReceipt} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isIkkakuAir,isIkkakuAirFloorReceipt} from "./stock-ikkaku-air.mjs";
import {isIkkakuDirection,ikkakuDirectionPack} from "./stock-ikkaku-direction.mjs";
import {isOriginalIkkakuDirectionJ,isOriginalIkkakuDirectionU} from "./original-stock-ikkaku.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";

// EffectCtrl.shadow(255,0,-255). Capture the previous actor before its next frame.
function shadows(entry){
 const cache=new Map(),rows=[];
 let captures=0,interval=0;
 function capture(q){
  if(cache.has(q.frame))return cache.get(q.frame);
  const bitmap=new OffscreenCanvas(512,512),ctx=bitmap.getContext("2d",{willReadFrequently:true});
  const pack=isIkkakuAir(entry.ikkakuAir,q)?entry.ikkakuAir:ikkakuDirectionPack(entry,q.group);
  if(!pack.draw(ctx,q.frame,256,256,1))throw Error("Missing #437 source frame");
  const img=ctx.getImageData(0,0,512,512);
  img.data.set(tintStockGroundDashShadowPixels(img.data,[255,0,-255]));
  ctx.putImageData(img,0,0);cache.set(q.frame,bitmap);
  return bitmap;
 }
 return {
  advance(a){
   const q=a?.ikkakuAir??a?.ikkakuDirection;
   if(q?.shadow&&(a?.active==="ikkaku-air"&&isIkkakuAir(entry.ikkakuAir,q)||a?.active==="ikkaku-direction"&&isIkkakuDirection(entry,q))){
    if(++interval===3){
     interval=0;captures++;
     rows.push({bitmap:capture(q),x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});
    }
   }else if(!rows.length)interval=0;
   for(let i=0;i<rows.length;i++)if((rows[i].alpha-=.1)<=0)rows.splice(i,1);
  },
  draw(ctx){
   for(let i=rows.length-1;i>=0;i--){
    const r=rows[i];ctx.save();
    try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.bitmap,-256,-256);}
    finally{ctx.restore();}
   }
  },
  count:()=>captures,dispose(){cache.clear();rows.length=0;}
 };
}
export function createIkkakuGroundMedia(entry,type6,{getSfxGain}={}){
 if(!entry?.ikkakuDirectionJ||!type6||!isOriginalIkkakuDirectionJ(entry.ikkakuDirectionJ)||
    !isOriginalIkkakuDirectionU(entry.ikkakuDirectionU)||!isOriginalStockHeavyContact(entry.ikkakuHeavy)||
    !isOriginalLaunchImpactMedia(entry.ikkakuLaunch))return null;
 const launch=entry.ikkakuLaunch,heavy=entry.ikkakuHeavy,shadow=shadows(entry),fire=entry.ikkakuFire,guardFx=entry.ikkakuGuardFx;
 if(entry.ikkakuSuperBisha&&!isOriginalStockFireImpact(fire)||!isOriginalStockLightSlashGuard(guardFx))return null;
 const dash=entry.dash,airDash=entry.ikkakuAirDashClip,groundDash=entry.ikkakuBishaDust,
  dashShadow=airDash?createStockGroundDashShadow({candidatePack:dash,acceptReceipt:r=>isIkkakuAirDashReceipt(r)||isIkkakuGroundDashReceipt(r)}):null,
  dashAudio=airDash?createLocalRoundAudio({18:dash.audio},[18],{getSfxGain}):null;
 let dust=[],lastDash=null,dashLaunches=0,attached=null;
 const audio=createLocalRoundAudio({2:guardFx.audio,6:launch.impact.audio,9:heavy.audio[9],16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],...(fire?{15:fire.voice}:{})},[2,6,9,16,22,23,...(fire?[15]:[])],{getSfxGain});
 const profile=stockQualityProfile(loadStockQuality());
 const effects=createStockHitEffectTrack(e=>{
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===825)return fire?.read(825,Math.max(0,e.age-1));
  if(e.source===603)return guardFx.read(e.age);
  if(e.source===651){const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;}
  return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
 });
 let flash=0,tint;
 function cue(id){audio.play(id);effects.cue(id);}
 return Object.freeze({
  unlock(){audio.unlock();dashAudio?.unlock();},
  drawShadows(ctx){shadow.draw(ctx);for(const row of dashShadow?.read().paintOrder??[]){ctx.save();try{ctx.globalAlpha*=row.alpha;dash.draw(ctx,row,true);}finally{ctx.restore();}}},
  draw(ctx){effects.draw(ctx);if(attached){const q=fire.read(73,attached.display),r=q?.cell;if(r){
    ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);ctx.drawImage(q.image,r.sx,r.sy,r.sw??r.width,r.sh??r.height,r.x,r.y,r.width??r.sw,r.height??r.sh);}finally{ctx.restore();}
   }}for(const q of dust){const f=(q.airborne?airDash:groundDash).read(q.age),r=f?.cell;if(!r)continue;ctx.save();try{ctx.translate(q.x,q.y);ctx.scale(q.facing,1);ctx.drawImage(f.image,r.sx,r.sy,r.width,r.height,r.x,r.y,r.width,r.height);}finally{ctx.restore();}}},
  shiftY:effects.shiftY,
  drawReaction(ctx,a){ctx.save();try{if(a.slot==="p1"&&attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}finally{ctx.restore();}},
  step(animation,contacts,battle,prior,worldRan){
   effects.advance(animation);
   if(animation){shadow.advance(prior.p2);dust=dust.filter(e=>(e.airborne?airDash:groundDash).read(++e.age));}
   dashShadow?.advance(animation,prior.p2);
   const receipt=battle.p2.ikkakuDashReceipt;
   if(worldRan&&dashShadow&&(isIkkakuAirDashReceipt(receipt)||isIkkakuGroundDashReceipt(receipt))&&receipt!==lastDash){
    lastDash=receipt;dashShadow.consume(receipt);
    for(const event of receipt.events)if(event.type==="dash-launch"){dashLaunches++;dust.push({...event,age:0});dashAudio.play(18);}
   }
   flash=Math.max(0,flash-stockShineLoss(profile,animation));
   for(const h of contacts)if(h.target==="p2"&&h.id==="k1"&&["block","break"].includes(h.kind)){
    effects.mark({source:603,...h.hitCenter,age:0,facing:h.facing,add:true});cue(2);
    if(h.kind==="break"){effects.mark({source:679,...h.hitCenter,age:0,facing:battle.p2.facing,add:true});effects.startShakeX(6,400);cue(6);}
   }
   const v=battle.p1;
   if(attached){
    if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
    if(!attached.finished){attached.x=v.x;attached.y=v.y;}
    if(animation){if(!attached.finished&&attached.next===12)attached.next=1;if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
   }
   for(const h of contacts)if(fire&&h.attacker==="p2"&&h.kind==="hit"&&h.id==="cbs"&&h.hitType===7){
    effects.mark({source:825,...h.hitCenter,age:0,add:true});cue(15);effects.startShake(6,400);flash=20;tint="#ffff67";
    attached={display:0,next:0,finished:false,x:v.x,y:v.y};
   }
   const q=battle.p2.ikkakuDirection;
   if(worldRan&&q?.shine&&q!==prior.p2.ikkakuDirection&&isIkkakuDirection(entry,q)){
    flash=q.shine===16776960?20:30;tint=q.shine===16776960?"#ffff00":"#ffffff";
   }
   if(worldRan&&isIkkakuAirFloorReceipt(battle.p2.ikkakuAir)&&battle.p2.ikkakuAir!==prior.p2.ikkakuAir)effects.startShake(6);
   for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&(h.energyBurst||h.id==="zh1"||h.id==="zh2"||h.id==="tz"||h.id==="sh12"||h.id==="bs"||h.id==="sbs")){
    const sword=h.hitType===3;
    effects.mark({source:sword?651:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
    cue(sword?9:6);if(sword)type6.playHurtVoice();
    effects.flash(.2);effects.startShake(6,400);
   }
   if(worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type==="victim-voice"&&!audio.isPlaying(23))audio.play(23);
    if(e.type==="normal-floor"||e.type==="low-floor"){
     effects.mark({source:e.symbol,x:e.x,y:e.y,age:0});effects.startShake(e.shakeY,500);cue(e.soundId);
    }
   }
  },
  shine(ctx){
   effects.shine(ctx);
   if(flash>5){
    ctx.save();
    try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=flash/100;ctx.fillStyle=tint;ctx.fillRect(0,0,800,600);}
    finally{ctx.restore();}
   }
  },
  witness:()=>({...effects.witness(),captures:shadow.count(),flash,tint,attached:attached?{...attached,tinted:!attached.finished}:null,dashLaunches,dashDust:dust.map(x=>({source:x.airborne?365:386,frame:(x.airborne?airDash:groundDash).read(x.age)?.frame})),dashShadowEvents:dashShadow?.read().events??[],dashShadows:dashShadow?.read().paintOrder.map(x=>x.frame)??[]}),
  dispose(){audio.destroy();shadow.dispose();dashAudio?.destroy();dashShadow?.clear();dust=[];attached=null;}
 });
}
