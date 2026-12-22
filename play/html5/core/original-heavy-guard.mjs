// Canonical detached Type5 defense spark/voice. A bad optional pair must
// never withhold the already-admitted standing/walking-hit presentation.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/stock-heavy-guard/",import.meta.url);
const manifestPin="c16be1d6e8de6ebab858638602c4cf59a1462509607e1bd5b78f8621043bc4c9";
async function verified(file,mime,limit,pin,signal){
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});
  if(await winnerDigest(raw)!==pin)throw new Error("Original guard media digest mismatch");
  return raw;
}

// Stalled optional decoding must settle before the parent 2500ms admission
// deadline. Aborting does not interrupt native decode; close any late bitmap.
export async function loadOriginalHeavyGuard(signal){
  if(signal?.aborted||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     !globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
  const controller=new AbortController(),stop=()=>controller.abort();
  signal?.addEventListener("abort",stop,{once:true});
  const timer=setTimeout(stop,1500);
  const aborted=new Promise(resolve=>controller.signal.addEventListener("abort",()=>resolve(null),{once:true}));
  const job=(async()=>{
    let image;
    try{
      const raw=await verified("manifest.json","application/json",4096,manifestPin,controller.signal);
      const {symbol,art,audio,removeAt}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
      const [png,wav]=await Promise.all([
        verified(art.file,"image/png",160000,art.sha256,controller.signal),
        verified(audio.file,"audio/wav",29728,audio.sha256,controller.signal),
      ]);
      const buffer=await new OfflineAudioContext(1,1,audio.rate).decodeAudioData(wav.buffer);
      if(controller.signal.aborted||buffer.sampleRate!==audio.rate||buffer.numberOfChannels!==1||buffer.length!==audio.pcmFrames)return null;
      image=await createImageBitmap(new Blob([png],{type:"image/png"}));
      if(controller.signal.aborted||image.width!==art.width||image.height!==art.height){
        image.close();return null;
      }
      const cells=art.cells.map(Object.freeze);
      return Object.freeze({audio:Object.freeze({26:buffer}),
        readGuard(age){
          if(!image||!Number.isSafeInteger(age)||age<0||age>=removeAt)return null;
          const frame=Math.max(1,age);
          return {symbol,frame,image,blendMode:"add",cell:cells[(frame-1)>>1]??null};
        },
        dispose(){image?.close();image=null;},
      });
    }catch{image?.close();return null;}
  })();
  try{return await Promise.race([job,aborted]);}
  finally{clearTimeout(timer);signal?.removeEventListener("abort",stop);}
}
