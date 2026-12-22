// Mid zh3 and terminal zh32. The round owner proves DIE, plays the KO card/announcer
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
    if(m.source===651||m.source===519){
      const cell=contactPack.frames[m.source][frame];
      return cell?{image:contactPack.images[m.source],cell}:null;
    }
    const layout=koPack.layouts["ko-impact"],cell=layout.cells[layout.frameCells[frame]];
    return cell?{image:koPack.images["ko-impact"],cell}:null;
  },{spliceOnExpiry:true,stackShine:true});
  const spent=new WeakSet();let active=false,mid=false,voiceDue=false,landings=0;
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
    const light=hit?.id==="zh3"&&hit.hitType===1&&[496,497,498].includes(hit.sourceFrame);
    const heavy=hit?.id==="zh32"&&hit.hitType===3&&[504,505].includes(hit.sourceFrame);
    if((!light&&!heavy)||ownsFatal(hit)!==true||spent.has(hit)||hit.kind!=="ko"||hit.sourceAction!=="naruto-zhao3"||
       hit.hpAfter!==0||
       hit.attacker!=="p2"||hit.target!=="p1"||!point(hit.hitCenter))return false;
    const busy=voiceStatus(loser);
    if(busy===null)return false;
    spent.add(hit);active=true;mid=light;voiceDue=light;
    // FighterVoiceCtrler rejects the busy channel BEFORE drawing its probability.
    if(!light&&!busy&&random()<=1)cue(playKo,4);
    mark(light?519:651,hit.hitCenter,Math.trunc(random()*360),true);cue(playEffect,light?27:9);
    if(heavy){track.startShake(6,400);track.flash(.2);}
    // Original FightUI.playKO comes after the contact, in GameEndCtrl.render.
    mark(217,loser);track.flash(.5);track.startShakeX(5,1);cue(playKo,2218);
    return true;
  }
  // The fighter clock (not the front-end effect clock) emits this on its
  // post-decrement hurt timeout. A still-busy voice consumes, not postpones, the attempt.
  function deathVoice(loser){
    if(!active||!voiceDue||loser?.id!=="ichigo"||loser.slot!=="p1")return false;
    voiceDue=false;
    const busy=isIchigoVoiceBusy(loser);
    if(busy===false&&random()<=1)cue(playKo,4);
    return typeof busy==="boolean";
  }
  function floor(e){
    if(!active||!point(e)||e.type!=="floor-impact")return false;
    const direct=mid&&voiceDue&&landings===0&&e.symbolId===261&&e.soundId===22&&e.shakeY===4;
    const normal=!voiceDue&&landings===0&&e.symbolId===543&&e.soundId===16&&e.shakeY===6;
    const low=landings===1&&e.symbolId===261&&e.soundId===22&&e.shakeY===2;
    if(!direct&&!normal&&!low)return false;
    landings=direct?2:landings+1;mark(e.symbolId,e);cue(playFloor,e.soundId);track.startShake(e.shakeY,500);return true;
  }
  return Object.freeze({isReady:loser=>voiceStatus(loser)!==null,begin,floor,deathVoice,
    advance:track.advance,drawWorld:track.draw,drawShine:ctx=>track.shine(ctx,0),
    shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness,
    reset(){active=mid=voiceDue=false;landings=0;track.reset();}});
}
