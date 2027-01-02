// Original final-page ZIP media only. The embedded #225 common_ui (#25/#20
// art and #23 frame cue) is not present here; this pack cannot admit the page.
import {createStockCharacterSelectAudio} from "./stock-character-select-audio.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
export const CONGRATULATIONS_ZIP_MANIFEST_SHA256="7d96e11077b3ca85d196fa20f7fa7afd4ba6ebffc5c7fcc391a65a70ae75cb31";
const base=new URL("../assets/stock-congratulations/",import.meta.url),owned=new WeakSet();
export const isOriginalCongratulationsZipMedia=p=>owned.has(p);
export async function loadOriginalCongratulationsZipMedia({signal}={}){
 let atlas=null;
 try{
  async function read(path,mime,limit,pin){const raw=await readWinnerAssetBytes(new URL(path,base),mime,limit,{signal});if(await winnerDigest(raw)!==pin)throw Error("original final ZIP digest");return raw;}
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",16000,CONGRATULATIONS_ZIP_MANIFEST_SHA256)));
  const f=m.font,b=m.music;
  if(m.schema!=="congratulations-zip-media/v1"||m.sourceZip!=="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14")throw Error("source final ZIP");
  const [imageBytes,musicBytes]=await Promise.all([read(f.file,"image/png",100000,f.sha256),read(b.file,"audio/mpeg",b.bytes,b.sha256)]);
  atlas=await createImageBitmap(new Blob([imageBytes],{type:"image/png"}));
  const bgm=await new OfflineAudioContext(b.channels,1,b.sampleRate).decodeAudioData(musicBytes.buffer);
  if(atlas.width!==f.width||atlas.height!==f.height||bgm.length!==b.frames||bgm.numberOfChannels!==b.channels||bgm.sampleRate!==b.sampleRate||signal?.aborted)throw Error("source media dimensions");
  const sourceCanvas=new OffscreenCanvas(f.width,f.height),sourceCtx=sourceCanvas.getContext("2d");
  sourceCtx.drawImage(atlas,0,0);let pixels=sourceCtx.getImageData(0,0,f.width,f.height).data;
  function compose(text){
   if(!owned.has(pack))return null;
   let x=0,cells=[];
   for(const c of text){
    if(c===" "){x+=f.spaceGap;continue;}
    const a=f.cells[c];if(!a)return null;
    const [sx,sy,w,h,yo]=a;cells.push({sx,sy,w,h,x,y:yo-f.baselineMin+f.offsetY});x+=w+f.charGap;
   }
   // BitmapFont.translate uses width + charGap, not xadvance/xoffset.
   const image=new OffscreenCanvas(x-f.charGap,f.bitmapHeight),ctx=image.getContext("2d");
   // Flash copyPixels(mergeAlpha=true), clipped at the same bitmap edge.
   // Canvas native source-over rounds overlapping glyph alpha differently.
   const rgba=ctx.createImageData(image.width,image.height);
   for(const a of cells)for(let row=Math.max(0,-a.y);row<Math.min(a.h,image.height-a.y);row++){
    for(let col=0;col<a.w&&a.x+col<image.width;col++){
     const si=((a.sy+row)*f.width+a.sx+col)*4,di=((a.y+row)*image.width+a.x+col)*4;
     const sa=pixels[si+3],da=rgba.data[di+3];if(!sa)continue;
     const den=sa*255+da*(255-sa);
     for(let c=0;c<3;c++)rgba.data[di+c]=Math.round((pixels[si+c]*sa*255+rgba.data[di+c]*da*(255-sa))/den);
     rgba.data[di+3]=Math.round(den/255);
    }
   }
   ctx.putImageData(rgba,0,0);return image;
  }
  const pack=Object.freeze({
   bgm:()=>owned.has(pack)?bgm:null,
   finalScore:score=>Number.isSafeInteger(score)&&score>=0?compose("FINAL SCORE "+score):null,
   backLabel:()=>compose("BACK"),
   dispose(){if(owned.delete(pack)){atlas.close();pixels=null;}}
  });
  owned.add(pack);return pack;
 }catch{atlas?.close();return null;}
}

// Source CongratulateState.build starts the existing ZIP BGM immediately.
// KyoBGSounder loops it; LogoState does not replace it, MenuState starts op.
// The future real final-route consumer must carry this dedicated owner across
// Logo and call finishAtTitle immediately before starting op. Do not borrow
// the Continue context (its owner closes it on route teardown).
const musicOwners=new WeakSet();
export function createStockCongratulationsMusic(pack,{musicGain=.7}={}){
 if(!isOriginalCongratulationsZipMedia(pack)||musicOwners.has(pack))return null;
 const music=pack.bgm();
 if(!music)return null;
 const audio=createStockCharacterSelectAudio({music},{acceptedCueIds:[],musicGain});
 const finish=()=>audio.destroy();
 musicOwners.add(pack);
 return Object.freeze({unlock:()=>audio.unlock(),start:()=>audio.start(),setMusicGain:gain=>audio.setMusicGain(gain),
  finishAtTitle:finish,dispose:finish});
}
