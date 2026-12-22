// Rukia first form, 招2, and its ordinary type-11 contact. Guard bypass
// dispatches the same catch hit, never the defense or break_def effect.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),known=new WeakSet();
const art="stock-rukia-down-u/",sounds="stock-rukia-down-u-audio/",fx="stock-catch-hit/";
const actor="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const artPin="3af734d76d29d74f404276020011a094a4a7e7b0f35896f1af60587d486c9e1d";
const cuePin="debd06c1d5f050092ee11460da39071ab7e02b668023cf559e5ecb8a50c58fec";
const hitPin="ae6ef37d60dddb03beaa3f654a4d5f492715ced264824e9b1a56c3a412e223ce";
export const isOriginalStockRukiaDownU=p=>known.has(p);

async function bytes(path,mime,max,sha,signal){
  const raw=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});
  if(await winnerDigest(raw)!==sha)throw new Error("Wrong original Down+U file: "+path);
  return raw;
}
async function manifest(dir,pin,signal){
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes(dir+"manifest.json","application/json",16000,pin,signal)));
}
async function picture(dir,a,signal){
  const data=await bytes(dir+a.file,"image/png",80000,a.sha256,signal);
  const bitmap=await createImageBitmap(new Blob([data],{type:"image/png"}));
  if(bitmap.width!==a.width||bitmap.height!==a.height){bitmap.close();throw new Error("Invalid Down+U sheet");}
  return bitmap;
}
async function wav(dir,row,signal){
  const raw=await bytes(dir+row.file,"audio/wav",44+row.channels*row.pcmFrames*2,row.sha256,signal);
  const b=await new OfflineAudioContext(row.channels,1,row.rate).decodeAudioData(raw.buffer);
  if(b.sampleRate!==row.rate||b.length!==row.pcmFrames||b.numberOfChannels!==row.channels)
    throw new Error("Incorrect source PCM");
  return b;
}

export async function loadOriginalStockRukiaDownU({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     !globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
  let image,impact;
  try{
    const [a,s,e]=await Promise.all([manifest(art,artPin,signal),manifest(sounds,cuePin,signal),manifest(fx,hitPin,signal)]);
    if(a.schema!=="bvn33-stock-rukia-down-u/v1"||a.source.sha256!==actor||a.source.actor!==499||a.source.outerFrame!==2||
       a.source.sourceFrames.join()!=="385,416"||a.source.end!==408||a.source.idle!==417||a.frames.length!==32||
       a.art.file!=="rukia.png"||a.art.width!==75||a.art.height!==705||s.schema!=="bvn33-stock-rukia-down-u-audio/v1"||
       s.sourceSha256!==actor||s.actor!==499||s.cues.length!==2||e.schema!=="bvn33-stock-catch-hit/v1"||
       e.sourceSha256!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||
       e.symbol!==397||e.symbolClass!=="xg_catch_hit"||e.cells.length!==5||e.sound.id!==25||
       e.sound.symbolClass!=="snd_hit_cache"||e.sound.file!=="catch-hit.wav"||e.sound.pcmFrames!==5344||
       e.sound.rate!==22050||e.sound.channels!==1||e.art.file!=="catch-hit.png"||e.art.width!==134||e.art.height!==630||
       e.removeAtCallback!==10||e.freezeMs!==400||e.blendMode!=="normal")return null;
    const rows=new Map();
    for(const [i,r] of a.frames.entries()){
      const f=385+i,expectedDepth=f>=391&&f<=401?24:23;
      if(r.frame!==f||r.layers.length!==1||r.layers[0][0]!==expectedDepth||r.layers[0][1]===5||
         ![r.sx,r.sy,r.sw,r.sh].every(Number.isSafeInteger)||![r.x,r.y].every(Number.isFinite)||
         r.sx<0||r.sy<0||r.sw<1||r.sh<1||r.width!==r.sw||r.height!==r.sh||r.sx+r.sw>a.art.width||r.sy+r.sh>a.art.height)return null;
      rows.set(f,Object.freeze({...r,layers:Object.freeze([Object.freeze(r.layers[0])])}));
    }
    const cells=e.cells.map((r,i)=>{
      if(r.frame!==2*i+1||r.shape!==388+2*i||r.x!==-65.55||r.y!==-63.2||r.sx!==1||r.sy!==1+126*i||r.sw!==132||r.sh!==124)
        throw new Error("Incorrect #397 source cell");
      return Object.freeze({...r,width:r.sw,height:r.sh});
    });
    const specs=[[387,222,44100,2,28800],[402,229,22050,1,31552]];
    if(s.cues.some((c,i)=>[c.frame,c.soundId,c.rate,c.channels,c.pcmFrames].join()!==specs[i].join()||
        c.startSoundInPoint44!==0||c.file!=="rukia-down-u-"+c.soundId+".wav"))return null;
    // Hold all results until sibling loads settle, even if one fails.
    const parts=await Promise.allSettled([picture(art,a.art,signal),picture(fx,e.art,signal),wav(sounds,s.cues[0],signal),
      wav(sounds,s.cues[1],signal),wav(fx,e.sound,signal)]);
    [image,impact]=parts.map(r=>r.value);
    if(parts.some(r=>r.status!=="fulfilled")||signal?.aborted)throw new Error("Incomplete or cancelled Down+U");
    const pack=Object.freeze({manifest:artPin,audioManifest:cuePin,impactManifest:hitPin,image,find:f=>rows.get(f),
      audio:Object.freeze({222:parts[2].value,229:parts[3].value,25:parts[4].value}),
      readImpact(age){
        if(!known.has(pack)||!Number.isInteger(age)||age<0||age>=10)return null;
        const frame=Math.max(1,age);
        return {source:397,frame,image:impact,cell:cells[Math.floor((frame-1)/2)]};
      },dispose(){if(known.delete(pack)){rows.clear();image.close();impact.close();}}});
    known.add(pack);return pack;
  }catch{image?.close();impact?.close();return null;}
}
