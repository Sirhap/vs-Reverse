// Presentation only. The authenticated manifest pins exact crop offsets, registration and PCM hashes.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-ichigo-ground-u/",import.meta.url);
const PIN="dd501c617c7960913c888edda4703781656410d2b58f9fe9c00dc61e11e4827b";
const SOURCE="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2";
const owned=new WeakSet();
export const isVerifiedOriginalStockIchigoGroundU=pack=>owned.has(pack);

function layout(rows,first,count,asset){
  if(rows.length!==count||!rows.every((r,i)=>r.frame===first+i&&r.child===0&&
      [r.sx,r.sy,r.sw,r.sh].every(Number.isSafeInteger)&&r.sx>=0&&r.sy>=0&&r.sw>0&&r.sh>0&&
      r.sx+r.sw<=asset.width&&r.sy+r.sh<=asset.height&&r.width===r.sw&&r.height===r.sh&&
      Number.isFinite(r.x)&&Number.isFinite(r.y))) throw new Error("invalid source poses");
  return rows.map(Object.freeze);
}

async function file(name,mime,spec,signal){
  if(spec.path!=="stock-ichigo-ground-u/"+name) throw new Error("invalid asset path");
  const bytes=await readWinnerAssetBytes(new URL(name,ROOT),mime,spec.byteLength,{signal});
  if(bytes.length!==spec.byteLength||await winnerDigest(bytes)!==spec.sha256) throw new Error("asset mismatch");
  return bytes;
}

export async function loadOriginalStockIchigoGroundU({signal}={}){
  if(signal?.aborted||ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function"||!globalThis.OfflineAudioContext) return null;
  const images=[];
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",32768,{signal});
    if(signal?.aborted||await winnerDigest(bytes)!==PIN) return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    const {source,asset,projectileAsset,startSounds}=m;
    if(m.schema!=="bvn33-stock-ichigo-ground-u/v1"||source.sha256!==SOURCE||source.actorId!==642||
       source.projectileId!==107||source.loopAt!==4||source.hitLabel!==5||source.removeAt!==8||
       source.idleAt!==299||source.fps!==30||startSounds.length!==2) return null;
    const actors=layout(m.layout.groundSkill,274,25,asset),bullets=layout(m.layout.projectile,1,8,projectileAsset);
    for(const [i,cue] of startSounds.entries()){
      const [frame,id,length,inPoint]=i===0?[276,84,15868,0]:[279,87,11291,2800];
      if(cue.actorFrame!==frame||cue.soundId!==id||cue.channels!==1||cue.rate!==22050||
         cue.pcmFrames!==length||cue.startSoundInPoint44!==inPoint||cue.byteLength!==44+2*length) return null;
    }
    const payloads=await Promise.all([
      file("ichigo.png","image/png",asset,signal),file("projectile.png","image/png",projectileAsset,signal),
      ...startSounds.map(cue=>file(cue.soundId+".wav","audio/wav",cue,signal)),
    ]);
    if(signal?.aborted) return null;
    for(const [i,spec] of [asset,projectileAsset].entries()){
      const image=await createImageBitmap(new Blob([payloads[i]],{type:"image/png"}));
      images.push(image);
      if(image.width!==spec.width||image.height!==spec.height) throw new Error("atlas size");
    }
    const audio={},ctx=new OfflineAudioContext(1,1,22050);
    for(const [i,cue] of startSounds.entries()){
      const buffer=await ctx.decodeAudioData(payloads[i+2].buffer);
      if(buffer.numberOfChannels!==1||buffer.length!==cue.pcmFrames||buffer.sampleRate!==cue.rate)
        throw new Error("PCM format");
      audio[cue.soundId]=buffer;
    }
    if(signal?.aborted) throw new Error("aborted");
    const pack=Object.freeze({state:"verified",image:images[0],projectileImage:images[1],audio:Object.freeze(audio),
      frame:n=>owned.has(pack)&&Number.isInteger(n)?actors[n-274]:undefined,
      // F4 jumps to F1, F8 removes the sprite before paint: no independent presentation cells.
      projectileFrame:n=>owned.has(pack)&&Number.isInteger(n)&&n!==4&&n!==8?bullets[n-1]:undefined,
      dispose(){if(owned.delete(pack)) images.forEach(image=>image.close());},
    });
    owned.add(pack);
    return pack;
  }catch{
    images.forEach(image=>image.close());
    return null;
  }
}
