// Original root F2→F3 handoff: #499 and #952 have overlapping frame numbers.
// An actor identity is mandatory. The old F1097 never paints an old-form cel.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockRukiaSuperBishaAudio,isOriginalStockRukiaSuperBishaAudio} from "./original-stock-rukia-super-bisha-audio.mjs";
const dir=new URL("../assets/stock-rukia-wankai/",import.meta.url),owned=new WeakSet(),freeze=Object.freeze,empty=freeze([]);
export const isOriginalStockRukiaWankai=value=>owned.has(value);
export async function loadOriginalStockRukiaWankai({signal,superAudio}={}){
  if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
  let image;
  try{
    const read=async(file,mime,max,pin)=>{
      const b=await readWinnerAssetBytes(new URL(file,dir),mime,max,{signal});
      if(await winnerDigest(b)!==pin)throw Error("Unexpected original form media");return b;
    };
    const raw=await read("manifest.json","application/json",3600,"0e2a151f7e3314c26d553bfb18bd083922b408648ce018daa0f6288e46373fca");
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-rukia-wankai/v1"||m.old.actor!==499||m.new.actor!==952||m.new.standingChild!==509||
      m.oldFrames.length!==20||m.newFrames.length!==61||m.idleFrames.length!==12||m.cells.length!==14)throw Error("Unexpected original forms");
    const [shared,png,wav]=await Promise.all([superAudio===undefined?loadOriginalStockRukiaSuperBishaAudio({signal}):superAudio,
      read("forms.png","image/png",108000,m.art.sha256),read("form.wav","audio/wav",26454,m.sound.sha256)]);
    if(!isOriginalStockRukiaSuperBishaAudio(shared))throw Error("Expected original shared voices");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==253||image.height!==1509)throw Error("Unexpected transformation sheet");
    const form=await new OfflineAudioContext(1,1,11025).decodeAudioData(wav.buffer);
    if(signal?.aborted||form.sampleRate!==11025||form.length!==13205||form.numberOfChannels!==1)throw Error("Unexpected form PCM");
    const sounds=new Map([[651,form],[330,shared.cue(726).buffer],[4,shared.cue(729).buffer]]);
    const cues=m.cues.map(([actor,frame,id,a,b])=>[actor,frame,freeze({id,buffer:sounds.get(id),offset:a/44100,duration:(b-a)/44100})]);
    const cells=m.cells.map(({sx,sy,sw,sh,x,y})=>freeze({sx,sy,sw,sh,x,y,width:sw,height:sh}));
    const pack=freeze({image,
      find(actor,frame,child=1){
        if(!owned.has(pack)||!Number.isInteger(frame))return null;
        const i=actor===499?m.oldFrames[frame-1077]:actor!==952?undefined:frame===1&&Number.isInteger(child)?m.idleFrames[child-1]:m.newFrames[frame-1035];
        return cells[i]??null;
      },
      sound:id=>owned.has(pack)?sounds.get(id)??null:null,
      cue:(actor,frame)=>owned.has(pack)?freeze(cues.filter(([a,f])=>a===actor&&f===frame).map(([, ,s])=>s)):empty,
      dispose(){if(owned.delete(pack))image.close();}
    });owned.add(pack);return pack;
  }catch{image?.close();return null;}
}
