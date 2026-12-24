import {getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {isStockGarraStandingContact} from "./stock-garra-assist-contact.mjs";

// Only a freshly applied source contact can consume this native one-shot.
// Suspended/unavailable contexts are silent: never queue stale hit audio.
export function createStockGarraHitAudio(pack,{getSfxGain}={}){
  const buffer=getOriginalGarraHitAudioBuffer(pack);
  if(!buffer)throw new TypeError("Original Gaara Type-5 hit audio required");
  const used=new WeakSet(), voices=new Set();
  let context=null, pending=null, closed=false;
  function release(source,gain){
    source.onended=null;
    source.disconnect();gain.disconnect();
  }
  return Object.freeze({
    unlock(){
      const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
      if(closed||!Audio)return Promise.resolve(false);
      try{
        context??=new Audio();
        if(context.state==="running")return Promise.resolve(true);
        if(pending)return pending;
        pending=context.resume().then(()=>!closed&&context?.state==="running")
          .catch(()=>false).finally(()=>{pending=null;});
        return pending;
      }catch{return Promise.resolve(false);}
    },
    playHit(receipt){
      if(closed||!isStockGarraStandingContact(receipt)||used.has(receipt)||receipt.id!=="atm1"||receipt.kind!=="hit"||
          receipt.attacker!=="garra"||receipt.target!=="p1"||receipt.hitType!==5||![7,8,9].includes(receipt.sourceFrame)||
          !Number.isFinite(receipt.hpBefore)||!(receipt.hpAfter>0)||receipt.hpAfter!==receipt.hpBefore-50)return false;
      used.add(receipt);
      if(context?.state!=="running")return false;
      const source=context.createBufferSource(), gain=context.createGain(), voice={source,gain};
      source.buffer=buffer;
      const level=getSfxGain?.();
      gain.gain.value=Number.isFinite(level)&&level>=0&&level<=1?level:.7;
      source.connect(gain).connect(context.destination);
      source.onended=()=>{voices.delete(voice);release(source,gain);};
      source.start();voices.add(voice);
      return true;
    },
    destroy(){
      if(closed)return;
      closed=true;
      for(const {source,gain} of voices){release(source,gain);source.stop();}
      voices.clear();
      if(context&&context.state!=="closed")void context.close().catch(()=>{});
      context=null;
    },
  });
}
