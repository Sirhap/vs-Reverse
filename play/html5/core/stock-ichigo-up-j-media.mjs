import {loadOriginalIchigoUpJ,isOriginalIchigoUpJ} from "./original-stock-ichigo-up-j.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const owned=new WeakSet();export const isOriginalIchigoUpJCombat=p=>owned.has(p);
export async function loadOriginalIchigoUpJCombat(){
 const [a,m,g]=await Promise.all([loadOriginalIchigoUpJ(),loadOriginalStockLightMagicHit(),loadOriginalStockLightMagicGuard()]);
 if(!isOriginalIchigoUpJ(a)||!m||!isOriginalStockLightMagicGuard(g)){for(const p of [a,m,g])p?.dispose();return null;}
 const p=Object.freeze({a,m,g,dispose(){if(owned.delete(p))for(const v of [a,m,g])v.dispose();}});owned.add(p);return p;
}
export function createIchigoUpJMedia(pack,{getSfxGain,ichigoFx,narutoFx,guardArt,breakFrame,breakAudio,random=Math.random}={}){
 if(!isOriginalIchigoUpJCombat(pack)||!isVerifiedOriginalFirstJFx(ichigoFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx)||!isVerifiedOriginalNarutoGuardPack(guardArt)||!breakAudio||!breakFrame)return null;
 const {a,m,g}=pack,cell=e=>Math.max(0,e.age-1),track=createStockHitEffectTrack(e=>{
  const i=cell(e);if(e.source===690)return m.frames[i]?{image:m.image,cell:m.frames[i]}:null;
  if(e.source===678)return g.read(e.age);if(e.source===679)return breakFrame(e.age);
  const rows=e.source===519?ichigoFx.frames:guardArt.layout.contact,im=e.source===519?ichigoFx.atlas:guardArt.images.contact;
  return rows[i]?{image:im,cell:rows[i]}:null;
 },{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({...a.audio,27:ichigoFx.audio.hit,3:narutoFx.audio.hit,14:guardArt.audio.contact,6:breakAudio},[221,230,27,3,14,6],{getSfxGain});let shine=0;
 const play=id=>{sound.play(id);track.cue(id);};
 return {unlock:sound.unlock,dispose:sound.destroy,drawActor:(ctx,v)=>v.active==="ichigo-up-j"&&a.draw(ctx,v),
  step(animation,receipt,battle){track.advance(animation);const cue=receipt.worldRan&&battle.p1.upJCue;
   shine=receipt.worldRan&&battle.p1.upJShine?20:Math.max(0,shine-2);if([221,230].includes(cue))play(cue);
   for(const c of receipt.contacts??[])if(c.attacker==="p1"&&(c.id==="kj21"&&c.hitType===1||c.id==="kj2"&&c.hitType===4)){
    const light=c.id==="kj21";
    if(c.kind==="hit"){track.mark({source:light?519:690,...c.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});play(light?27:3);}
    else{track.mark({source:light?571:678,...c.hitCenter,age:0,rotation:0,facing:c.effectFacing,add:true});play(14);
     if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,facing:battle.p2.facing,add:true});play(6);track.startShakeX(6,400);}}
   }
  },draw:track.draw,shine(ctx){if(shine<=5)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#93f6f6";ctx.globalAlpha=shine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},shiftX:track.shiftX,witness:track.witness};
}
