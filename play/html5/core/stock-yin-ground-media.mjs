import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isYinIchigoGuardEntry} from "./stock-training-yin.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isYinGroundDashReceipt,isYinAirDashReceipt} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isYinGroundClock,yinDirectionPack} from "./stock-yin-ground.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {isOriginalYinChain,isOriginalYinDirection} from "./original-stock-yin.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Type2 remains the shared ordinary first-J painter. Gin's k3/k4 are the
// genuine Type1 slash and k5 the Type6 heavy slash + heavy target reaction.
function shadows(entry){
 const cache=new Map(),rows=[];
 let captures=0,interval=0;
 function capture(q){
  if(cache.has(q.frame))return cache.get(q.frame);
  const bitmap=new OffscreenCanvas(512,512),ctx=bitmap.getContext("2d",{willReadFrequently:true});
  if(!yinDirectionPack(entry,q.group).draw(ctx,q.frame,256,256,1))throw Error("Missing original #435 shadow frame");
  const img=ctx.getImageData(0,0,512,512);
  img.data.set(tintStockGroundDashShadowPixels(img.data,[150,150,150]));ctx.putImageData(img,0,0);cache.set(q.frame,bitmap);return bitmap;
 }
 return {advance(a){
   const q=a?.yinGround;
   if(a?.active==="yin-ground"&&isYinGroundClock(entry,q)&&q.shadow){
    if(++interval===3){interval=0;captures++;rows.push({bitmap:capture(q),x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});}
   }else if(!rows.length)interval=0;
   for(let i=0;i<rows.length;i++)if((rows[i].alpha-=.1)<=0)rows.splice(i,1);
  },
  draw(ctx){for(let i=rows.length-1;i>=0;i--){const r=rows[i];ctx.save();try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.bitmap,-256,-256);}finally{ctx.restore();}}},
  count:()=>captures,dispose(){cache.clear();rows.length=0;}
 };
}
export function createYinGroundMedia(entry,slash,{getSfxGain,rng=Math.random,magicAudio}={}){
 if(entry?.id!=="yin"||!isOriginalYinChain(entry.yinChain)||!isOriginalTentenType6(entry.yinType6)||!isOriginalLaunchImpactMedia(entry.yinLaunch)||!isVerifiedOriginalFirstJFx(slash))return null;
 const {yinLaunch:launch,yinType6:heavy,yinMagic:magic,dash,yinThrowFx:catchFx,yinThrowHeavy:heavy3,yinHurtVoice:voice,yinGuardFx:guardFx,yinHeavyFloor:heavyFloor,yinAirDashClip:airDash}=entry,shadow=shadows(entry);
 if(!isOriginalYinDirection(entry.yinDirectionJ,"direction-j")||!isOriginalYinDirection(entry.yinDirectionU,"direction-u")||!magic||!magicAudio||!isOriginalArcadeCandidateDash(dash,"yin")||!dash?.dust||!dash.audio||!isOriginalNarutoThrow1Contact(catchFx)||!isOriginalStockHeavyContact(heavy3)||!isOriginalIchigoHurtVoice(voice)||!isOriginalStockLightSlashGuard(guardFx)||!isOriginalNarutoAirUFloor(heavyFloor)||!isOriginalAirDashClip(airDash))return null;
 if(!isYinIchigoGuardEntry(entry))return null;
 const opponent=entry.yinIchigoGuard,heavyGuard=entry.yinHeavySlashGuard;
 const dashShadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:r=>isYinGroundDashReceipt(r)||isYinAirDashReceipt(r)});let lastDash=null,dashLaunches=0;
 const track=createStockHitEffectTrack(e=>{
  if(e.guardType===6)return heavyGuard.read(e.age);
  if(e.guardType&&e.guardType!==1)return opponent.frame(e.guardType,e.age);
  if(e.source===603)return guardFx.read(e.age);
  if(e.source===519){const cell=slash.frames[Math.max(0,e.age-1)];return cell?{image:slash.atlas,cell}:null;}
  if(e.source===386)return dash.dust(e.age);
  if(e.source===365)return airDash.read(e.age);
  if(e.source===397)return catchFx.read(e.age);
  if(e.source===651){const cell=heavy3.frames[Math.max(0,e.age-1)];return cell?{image:heavy3.image,cell}:null;}
  if(e.source===690){const cell=magic.frames[Math.max(0,e.age-1)];return cell?{image:magic.image,cell}:null;}
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===507)return heavy.readImpact(e.age);
  if(e.source===280||e.source===246)return readOriginalRukiaAirUFloorEffectFrame(heavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age);
  return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
 },{stackShine:true});
 const sound=createLocalRoundAudio({...voice.audio,25:catchFx.audio,9:heavy3.audio[9],1:slash.audio.hit,4:magicAudio,6:launch.impact.audio,18:dash.audio,19:heavyFloor.audio,29:heavy.voice,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[1,2,3,4,6,9,18,19,25,29,16,22,23],{getSfxGain});
 const guardAudio=createLocalRoundAudio({2:guardFx.audio,...opponent.audio,28:heavyGuard.audio},[2,14,26,28],{getSfxGain});
 const play=n=>{sound.play(n);track.cue(n);};
 return Object.freeze({unlock(){sound.unlock();guardAudio.unlock();},step(animation,contacts,battle,prior,worldRan){
   track.advance(animation);if(animation)shadow.advance(prior.p2);dashShadow.advance(animation,prior.p2);
   const receipt=battle.p2.yinDashReceipt;if(worldRan&&(isYinGroundDashReceipt(receipt)||isYinAirDashReceipt(receipt))&&receipt!==lastDash){lastDash=receipt;dashShadow.consume(receipt);for(const ev of receipt.events)if(ev.type==="dash-launch"){dashLaunches++;track.mark({source:battle.p2.inAir?365:386,x:ev.x,y:ev.y,facing:ev.facing,age:0});play(18);}}
   const a=battle.p2,q=a.yinGround;
   if(worldRan&&q!==prior.p2.yinGround&&isYinGroundClock(entry,q)){
    if(q.dustCue){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});play(18);}
    if(q.shine)track.flash(.3);
   }
   for(const h of contacts)if(h.target==="p2"&&h.id==="k1"&&["block","break"].includes(h.kind)){
    track.mark({source:603,...h.hitCenter,age:0,facing:h.facing,add:true});guardAudio.play(2);track.cue(2);
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:battle.p2.facing,add:true});track.startShakeX(6,400);play(6);}
   }
   for(const h of contacts)if(h.attacker==="p2"&&h.target==="p1"&&["block","break"].includes(h.kind)){
    const type=h.effectType,src={1:603,2:571,3:554,4:678,5:663,6:602}[type],cue={1:2,2:14,3:26,4:14,5:26,6:28}[type];
    if(!src)continue;
    track.mark({source:src,guardType:type,...h.hitCenter,age:0,facing:h.facing,add:true});guardAudio.play(cue);track.cue(cue);
    if([3,5,6].includes(type)){track.flash(type===3?.1:.15);track.startShake(6,400);}
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:battle.p1.facing,add:true});track.startShakeX(6,400);play(6);}
   }
   for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"){
    const type=h.hitType;
    if(type===1&&["k3","k4","kj1","kj21","sh22","sh23","sbs","sbs1"].includes(h.id)){track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(1);}
    if(type===6&&["k5","kj2","tz"].includes(h.id)){track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(29);track.flash();track.startShake(6,400);}
    if(type===11&&["sh1","sh2"].includes(h.id)){track.mark({source:397,...h.hitCenter,age:0});play(25);}
    if(type===3&&h.id==="sh12"){track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(9);track.flash();track.startShake(6,400);
     if(!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
    }
    if(type===4&&["zh1","zh12","zh3","zh31","cbs1","tk"].includes(h.id)){track.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(4);}
    if(type===5&&(h.energyBurst||["zh2","bs","cbs"].includes(h.id))){track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(6);track.flash();track.startShake(6,400);}
   }
   if(worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type==="victim-voice"){if(!sound.isPlaying(23))play(23);}
    else if(e.type==="heavy-floor"){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(e.shakeY*2,500);play(19);}
    else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);}
   }
  },draw:track.draw,drawShadows(ctx){shadow.draw(ctx);for(const row of dashShadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=row.alpha;dash.draw(ctx,row,true);}finally{ctx.restore();}}},drawReaction(ctx,a){
   if(a.slot==="p1"&&a.id==="ichigo"&&a.active==="guard"){const cell=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!cell)return false;
    ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.sw,cell.sh);}finally{ctx.restore();}return true;
   }return drawFirstFormLaunch(ctx,a,launch);
  },
  shiftX:track.shiftX,shiftY:track.shiftY,shine:track.shine,witness:()=>({...track.witness(),captures:shadow.count(),dashShadow:dashShadow.read(),dashLaunches}),dispose(){sound.destroy();guardAudio.destroy();shadow.dispose();dashShadow.clear();}});
}
