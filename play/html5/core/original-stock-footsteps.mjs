// SoundCtrl.playAssetSoundRandom("step1","step2","step3"), not an invented character cue.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
const root=new URL("../assets/footsteps/",import.meta.url), packs=new WeakMap();
const tracks=[
  [6167,16128,"7b5abb446ebd3f6b70f3165fb39509bf270f6f0aa5b721893524bddc1c4757da"],
  [5332,13824,"23ac0d55182c48c1d18dad7ef815111500f7802af5d877e1c54220eea89a31e2"],
  [5332,13824,"d1191cc03302d5cd0f82b82821e6dabb44228e2f555899663694cfab546060b8"],
];
export const isOriginalStockFootsteps=p=>packs.has(p);
export const getOriginalStockFootstepBuffers=p=>packs.has(p)?Object.freeze([...packs.get(p)]):null;
export async function loadOriginalStockFootsteps({signal}={}){
  try{
    const decoder=new OfflineAudioContext(2,1,44100);
    const sounds=await Promise.all(tracks.map(async([length,frames,pin],i)=>{
      const raw=await readWinnerAssetBytes(new URL("step"+(i+1)+".mp3",root),"audio/mpeg",length,{signal});
      if(raw.length!==length||await winnerDigest(raw)!==pin)throw Error("Invalid original step bytes");
      const b=await decoder.decodeAudioData(raw.buffer);if(b.sampleRate!==44100||b.numberOfChannels!==2||b.length!==frames)throw Error("Unexpected step PCM");
      return b;
    }));if(signal?.aborted)return null;
    const pack=Object.freeze({dispose(){packs.delete(pack);}});packs.set(pack,sounds);return pack;
  }catch{return null;}
}
// Caller supplies an admitted first-form actor's *actual* per-world walk event. No clocks, AI decisions or further random draws.
const authored=id=>Object.hasOwn(STOCK_WALK_PROFILES,id)?STOCK_WALK_PROFILES[id].footstepFrames:null;
export function createArcadeFootstepVoice({pack,context,getSfxGain,random=Math.random}={}){
  if(!packs.has(pack)||!context?.createBufferSource||typeof getSfxGain!=="function"||typeof random!=="function")return null;
  const last=[-1,-1],voices=new Set();let disposed=false;
  return Object.freeze({step(a,{seat,world,animation}={}){
    if(disposed||!packs.has(pack)||animation!==true||![1,2].includes(seat)||!Number.isSafeInteger(world)||world<=last[seat-1]||
      !(seat===1?a?.id==="ichigo":a?.id!=="ichigo"&&a?.id!=="naruto"&&!!authored(a?.id))||a.pose!=="walk"||a.footstepFrame!==a.frame||
      !authored(a.id)?.includes(a.frame))return null;
    last[seat-1]=world;
    const roll=random();if(typeof roll!=="number"||!(roll>=0&&roll<1))throw RangeError("Invalid original step RNG");
    const index=Math.floor(roll*3),sound=packs.get(pack)[index],n=context.createBufferSource(),g=context.createGain();
    n.buffer=sound;n.loop=false;g.gain.value=getSfxGain();n.connect(g).connect(context.destination);voices.add(n);
    n.onended=()=>{voices.delete(n);n.disconnect();g.disconnect();};n.start();
    return Object.freeze({id:"step"+(index+1),frame:a.frame,world,seat});
  },dispose(){if(disposed)return;disposed=true;for(const n of voices)n.stop();}});
}
