import {getOriginalKonAudioBuffers,ORIGINAL_KON_AUDIO_IDS} from "./original-kon-audio.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {isVerifiedStockBattleResources} from "./stock-loading-fighter-executor.mjs";
import {isStockTrainingKonReceipt} from "./stock-training-world.mjs";
import {isStockRukiaTrainingKonReceipt} from "./stock-rukia-naruto-practice.mjs";
import {konAuthoredAudioId} from "./stock-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";

const menuKeys=new Set(["Escape","KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
const pointerEvents=new Set(["pointerdown","pointerup","touchstart","click"]);

function isStockKonNormalContact(contact){
  return contact?.kind==="hit"&&contact.id==="atm1"&&contact.attacker==="kon"&&
    contact.target==="p2"&&contact.hitType===2&&contact.sourceFrame>=37&&contact.sourceFrame<=64;
}

/** Mode40's assist audio adapter only. The engine owns simulation admission
 * and receipts; the host owns trusted menu gestures and routes other sounds. */
export function createStockTrainingKonVoices(resources,{getSfxGain,narutoJ1Fx=null,sharedAudio=null}={}){
  if(!isVerifiedStockBattleResources(resources)||resources.mode!==40)
    throw new TypeError("Verified Mode40 battle resources required");
  const source=getOriginalKonAudioBuffers(resources.kon?.audio);
  if(!source||(getSfxGain!==undefined&&typeof getSfxGain!=="function")||
     (narutoJ1Fx!==null&&!isVerifiedOriginalNarutoJ1Fx(narutoJ1Fx)))
    throw new TypeError("Verified original Kon and optional type-2 audio required");
  const impact=narutoJ1Fx?.audio.hit;
  const ids=impact?[...ORIGINAL_KON_AUDIO_IDS,3]:ORIGINAL_KON_AUDIO_IDS;
  const output=createLocalRoundAudio(impact?{...source,3:impact}:source,ids,{getSfxGain,sharedAudio});
  const consumed=new WeakSet(),played=new WeakSet();
  let closed=false;
  return Object.freeze({
    unlock(event){
      if(closed||event?.isTrusted!==true||
         !(event.type==="keydown"?menuKeys.has(event.code)&&!event.repeat:pointerEvents.has(event.type)))return false;
      output.unlock();
      return true;
    },
    consume(receipt){
      if(closed||!isVerifiedStockBattleResources(resources)||
         !(isStockTrainingKonReceipt(receipt,resources)||isStockRukiaTrainingKonReceipt(receipt,resources))||consumed.has(receipt))return null;
      consumed.add(receipt);
      const cues=[];
      // Keep original source order, then the independently admitted contact
      // pass. Receipt.event identity survives visual HUD/readback projection.
      for(const event of receipt.events){
        const id=konAuthoredAudioId(event);
        if(id===null||played.has(event))continue;
        played.add(event);
        output.play(id);
        cues.push(id);
      }
      const contact=receipt.contact;
      if(impact&&isVerifiedOriginalNarutoJ1Fx(narutoJ1Fx)&&
         isStockKonNormalContact(contact)&&!played.has(contact)){
        played.add(contact);
        output.play(3);
        cues.push(3);
      }
      return Object.freeze(cues);
    },
    dispose({preserveTails=true}={}){
      if(closed)return;
      closed=true;
      if(preserveTails)output.retire();
      else output.destroy();
    },
  });
}
