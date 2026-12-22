// Terminal zh32 only. The round owner proves DIE, plays the KO card/announcer
// and supplies the source effect callback clock (including while the field is paused).
import {isVerifiedOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {isVerifiedOriginalGroundKoFx} from "./original-ground-ko-fx.mjs";
import {isOriginalZhao3Floor} from "./stock-naruto-zhao3-floor.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
export function createZhao3KoFx({contactPack,koPack,floorPack,ownsFatal,isEffectLaneClear,
  isIchigoVoiceBusy,playEffect,playKo,playFloor,random=Math.random}={}){
  if(!isVerifiedOriginalZhao3ContactFx(contactPack)||!isVerifiedOriginalGroundKoFx(koPack)||
     !isOriginalZhao3Floor(floorPack)||![ownsFatal,isEffectLaneClear,isIchigoVoiceBusy,
       playEffect,playKo,playFloor,random].every(f=>typeof f==="function"))return null;
  const track=createStockHitEffectTrack(m=>{
    if(m.source===543||m.source===261)return floorPack.sample(m);
    const frame=Math.max(1,m.age)-1;
    if(m.source===651){
      const cell=contactPack.frames[651][frame];
      return cell?{image:contactPack.images[651],cell}:null;
    }
    const layout=koPack.layouts["ko-impact"],cell=layout.cells[layout.frameCells[frame]];
    return cell?{image:koPack.images["ko-impact"],cell}:null;
  },{spliceOnExpiry:true,stackShine:true});
  const spent=new WeakSet();let active=false,landings=0;
  function voiceStatus(loser){
    if(active||loser?.id!=="ichigo"||loser.slot!=="p1"||!point(loser)||
       !isVerifiedOriginalZhao3ContactFx(contactPack)||!isOriginalZhao3Floor(floorPack)||
       isEffectLaneClear(loser)!==true)return null;
    const busy=isIchigoVoiceBusy(loser);
    return typeof busy==="boolean"?busy:null;
  }
  function cue(play,id){track.cue(id);play(id);}
  function mark(source,p,rotation=0,add=false){track.mark({source,x:p.x,y:p.y,age:0,rotation,add});}
  function begin(hit,loser){
    if(!hit||ownsFatal(hit)!==true||spent.has(hit)||hit.kind!=="ko"||hit.sourceAction!=="naruto-zhao3"||
       hit.id!=="zh32"||hit.hitType!==3||![504,505].includes(hit.sourceFrame)||hit.hpAfter!==0||
       hit.attacker!=="p2"||hit.target!=="p1"||!point(hit.hitCenter))return false;
    const busy=voiceStatus(loser);
    if(busy===null)return false;
    spent.add(hit);active=true;
    // FighterVoiceCtrler rejects the busy channel BEFORE drawing its probability.
    if(!busy&&random()<=1)cue(playKo,4);
    mark(651,hit.hitCenter,Math.trunc(random()*360),true);cue(playEffect,9);
    track.startShake(6,400);track.flash(.2);
    // Original FightUI.playKO comes after the contact, in GameEndCtrl.render.
    mark(217,loser);track.flash(.5);track.startShakeX(5,1);cue(playKo,2218);
    return true;
  }
  function floor(e){
    if(!active||!point(e)||e.type!=="floor-impact")return false;
    const normal=landings===0&&e.symbolId===543&&e.soundId===16&&e.shakeY===6;
    const low=landings===1&&e.symbolId===261&&e.soundId===22&&e.shakeY===2;
    if(!normal&&!low)return false;
    landings++;mark(e.symbolId,e);cue(playFloor,e.soundId);track.startShake(e.shakeY,500);return true;
  }
  return Object.freeze({isReady:loser=>voiceStatus(loser)!==null,begin,floor,
    advance:track.advance,drawWorld:track.draw,drawShine:ctx=>track.shine(ctx,0),
    shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness,
    reset(){active=false;landings=0;track.reset();}});
}
