// First-form grounded 砍技1. A deliberate blank pose is a valid frame;
// no frame outside the authored interval inherits a body or a visible cell.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../assets/",import.meta.url),artDir="stock-rukia-down-j",soundDir=artDir+"-audio";
const source="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const artPin="95bac131b06f0dea57005cc487fd8b8c4d75b749d3080adf8fb7d487f85e5dc3";
const soundPin="9a4c19056fa9dbbd247ddf4688eb82ed25fb78361aaad93502a9973881d955e7";
const canon=new WeakSet();
export const isVerifiedOriginalStockRukiaDownJ=pack=>canon.has(pack);

async function read(path,mime,limit,pin,signal){
  const bytes=await readWinnerAssetBytes(new URL(path,base),mime,limit,{signal});
  if(await winnerDigest(bytes)!==pin)throw new Error("Original grounded Down+J digest differs");
  return bytes;
}
async function manifest(dir,pin,signal){
  const bytes=await read(dir+"/manifest.json","application/json",16384,pin,signal);
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(m.source?.sha256!==source||m.source.outerFrame!==2||m.source.actorId!==499)throw new Error("Wrong Rukia form");
  return m;
}
async function audioCue(row,id,signal){
  const [frame,rate,channels,frames]=id===152?[254,44100,2,18432]:[262,22050,1,12691];
  if(row.soundId!==id||row.actorFrame!==frame||row.file!==`rukia-down-j-${id}.wav`||
     row.startSoundInPoint44!==0||row.rate!==rate||row.channels!==channels||row.pcmFrames!==frames)
    throw new Error("Wrong grounded Down+J StartSound");
  const raw=await read(soundDir+"/"+row.file,"audio/wav",row.byteLength,row.sha256,signal);
  const cue=await new OfflineAudioContext(channels,1,rate).decodeAudioData(raw.buffer);
  if(cue.sampleRate!==rate||cue.numberOfChannels!==channels||cue.length!==frames)throw new Error("Wrong grounded Down+J PCM");
  return cue;
}
export async function loadOriginalStockRukiaDownJ({signal}={}){
  if(signal?.aborted||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     !globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
  let image;
  try{
    const [art,sounds]=await Promise.all([manifest(artDir,artPin,signal),manifest(soundDir,soundPin,signal)]);
    const {source:s,layout,asset}=art;
    if(art.schema!=="bvn33-stock-rukia-down-j/v1"||s.start!==251||s.last!==280||s.idleCallback!==281||
       s.label!=="砍技1"||s.noBody.join()!=="257,258,259,260,261"||s.marker.frames.join()!=="266,267"||
       layout.length!==30||asset.path!==artDir+"/rukia.png"||asset.width!==247||asset.height!==1405||
       sounds.schema!=="bvn33-stock-rukia-down-j-audio/v1"||sounds.startSounds.length!==2)return null;
    const noBody=new Set(s.noBody),rows=new Map();
    for(const [i,row] of layout.entries()){
      const frame=i+251,visible=frame<258||frame>260;
      if(frame!==row.frame||row.visible!==visible)return null;
      if(visible&&(row.depth!==23||![row.sx,row.sy,row.sw,row.sh].every(Number.isSafeInteger)||
         ![row.x,row.y].every(Number.isFinite)||row.sx<0||row.sy<0||row.sw<1||row.sh<1||
         row.width!==row.sw||row.height!==row.sh||row.sx+row.sw>asset.width||row.sy+row.sh>asset.height))return null;
      rows.set(frame,Object.freeze(row));
    }
    const [png,voice,swish]=await Promise.all([read(asset.path,"image/png",65536,asset.sha256,signal),
      audioCue(sounds.startSounds[0],152,signal),audioCue(sounds.startSounds[1],82,signal)]);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(signal?.aborted||image.width!==asset.width||image.height!==asset.height)throw new Error("Incorrect sheet or cancelled");
    const pack=Object.freeze({image,manifest:artPin,audioManifest:soundPin,audio:Object.freeze({152:voice,82:swish}),
      find:frame=>rows.get(frame),hasBody:frame=>rows.has(frame)?!noBody.has(frame):undefined,
      dispose(){if(canon.delete(pack)){rows.clear();image.close();}}});
    canon.add(pack);return pack;
  }catch{image?.close();return null;}
}
