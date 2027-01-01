import {getOriginalGarraAudioBuffers,ORIGINAL_GARRA_AUDIO_IDS} from "./original-garra-audio.mjs";
import {getOriginalGarraHitAudioBuffer,isVerifiedOriginalGarraHitAudio} from "./original-garra-hit-audio.mjs";
import {isStockGarraStandingContact} from "./stock-garra-assist-contact.mjs";
import {isVerifiedStockBattleResources} from "./stock-loading-fighter-executor.mjs";
import {isStockTrainingGarraReceipt} from "./stock-training-world.mjs";
import {isStockRukiaTrainingGarraReceipt} from "./stock-rukia-naruto-practice.mjs";
import {garraAuthoredAudioId} from "./stock-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";

const keys=new Set(["Escape","KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO","Numpad6"]);
const pointers=new Set(["pointerdown","pointerup","touchstart","click"]);
const cueIds=Object.freeze([...ORIGINAL_GARRA_AUDIO_IDS,6]);

function isTrainingType5Contact(contact){
  return isStockGarraStandingContact(contact)&&contact.kind==="hit"&&contact.id==="atm1"&&
    contact.attacker==="garra"&&contact.target==="p1"&&contact.hitType===5&&
    (contact.sourceFrame===7||contact.sourceFrame===8||contact.sourceFrame===9)&&
    Number.isFinite(contact.hpBefore)&&contact.hpAfter>0&&contact.hpAfter===contact.hpBefore-50;
}

/** P2-only Mode40 source audio. Receipt branding is owned by the training
 * engine, and all PCM is owned by the same admitted loading resource bundle. */
export function createStockTrainingGarraVoices(resources,{getSfxGain,sharedAudio=null}={}){
  if(!isVerifiedStockBattleResources(resources)||resources.mode!==40)
    throw new TypeError("Verified Mode40 battle resources required");
  const source=getOriginalGarraAudioBuffers(resources.garra?.audio);
  const hitPack=resources.garra?.hitAudio,hit=getOriginalGarraHitAudioBuffer(hitPack);
  if(!source||!hit||(getSfxGain!==undefined&&typeof getSfxGain!=="function"))
    throw new TypeError("Verified original Gaara actor and type-5 contact audio required");
  const audio=createLocalRoundAudio({...source,6:hit},cueIds,{getSfxGain,sharedAudio});
  const consumed=new WeakSet(),played=new WeakSet();
  let closed=false;
  return Object.freeze({
    unlock(event){
      if(closed||event?.isTrusted!==true||
         !(event.type==="keydown"?keys.has(event.code)&&!event.repeat:pointers.has(event.type)))return false;
      audio.unlock();
      return true;
    },
    consume(receipt){
      if(closed||!isVerifiedStockBattleResources(resources)||
         !(isStockTrainingGarraReceipt(receipt,resources)||isStockRukiaTrainingGarraReceipt(receipt,resources))||consumed.has(receipt))return null;
      consumed.add(receipt);
      const cues=[];
      for(const event of receipt.events){
        const id=garraAuthoredAudioId(event);
        if(id===null||played.has(event))continue;
        played.add(event);
        audio.play(id);
        cues.push(id);
      }
      const contact=receipt.contact;
      // Detached sand F44 only spawns the actor. It never plays this cue.
      if(isVerifiedOriginalGarraHitAudio(hitPack)&&isTrainingType5Contact(contact)&&!played.has(contact)){
        played.add(contact);
        audio.play(6);
        cues.push(6);
      }
      return Object.freeze(cues);
    },
    dispose({preserveTails=true}={}){
      if(closed)return;
      closed=true;
      if(preserveTails)audio.retire();
      else audio.destroy();
    },
  });
}
