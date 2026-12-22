import {readWinnerAssetBytes as bytes,winnerDigest as digest} from "./original-winner-actors.mjs";
const root = new URL("../original-assets/",import.meta.url);
const unavailable=()=>Object.freeze({state:"unavailable"});
const owned=new WeakSet();
const effectsPin="94778f4c565894e1a0146b9c85930bb37cb3589274b85311fb745457e165ca1b";
const audioRows=[
  [2218,"normal-ko-audio/ko-impact.wav",57152,"9a36b9bcf74a0f846706d009ca6b2881c553e16bb2c1eabc4a3332ca60aa3b02"],
  [2216,"normal-ko-audio/ko.wav",19264,"91c57b7961a3bec2ba9e77033b410d1621ee425933cfd2751bf9bca9af2a5405"],
  [22,"normal-ko-effects/ko-floor-low.wav",15296,"671149596cb69a2124df622adad085a81fa92c3e6d00c4beef0f8eb1b5a0715a"],
  [4,"ko-victim-voices/ichigo-death.wav",70905,"b87f982eff652514e779542b46992ca2d0007a14e26e965a5fd3ed1838ba3557"],
  [1,"ko-victim-voices/naruto-death.wav",10944,"672a664bbc2f5aee68f125f5ba14b686a6fa0114c4f0baf820934a3cef00ea72"],
];
const effects={
  "ko-impact":{id:217,n:22,crops:10,w:3210,h:1444,sha:"bd1ced51d37004819c6266ba77e83bcc9929eb3e66aa923345be4d918cb89d47"},
  "ko-floor-low":{id:261,n:12,crops:6,w:582,h:300,sha:"aa1bb3b2e3f528111d83f9e65514bd0c891966aa1fe245a4a3906dba787bf860"},
};
async function read(path,type,max,hash,signal) {
  const data=await bytes(new URL(path,root),type,max,{signal});
  if(await digest(data)!==hash)throw new Error("KO source verification failed");
  return data;
}
const json=async(path,hash,signal)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read(path,"application/json",24000,hash,signal)));
export function isVerifiedOriginalGroundKoFx(pack){return owned.has(pack);}
async function readEffectArt(manifest,key,e,signal){
  const d=manifest.effects[key];
  if(d.symbolId!==e.id||d.lastVisibleSourceFrame!==e.n||d.frameCells.length!==e.n||
    d.art.cells.length!==e.crops||d.art.file!==key+".png")throw new Error("KO effect selector");
  for(const cell of d.art.cells){
    if (![cell.sx,cell.sy,cell.width,cell.height].every(Number.isInteger)||cell.sx<0||cell.sy<0||
        cell.width<=0||cell.height<=0||cell.sx+cell.width>e.w||cell.sy+cell.height>e.h||
        ![cell.x,cell.y].every(Number.isFinite))throw new Error("KO effect crop");
    Object.freeze(cell);
  }
  if(!d.frameCells.every(i=>Number.isInteger(i)&&i>=0&&i<e.crops))throw new Error("KO effect frame");
  const data=await read("normal-ko-effects/"+key+".png","image/png",512000,e.sha,signal);
  const image=await createImageBitmap(new Blob([data],{type:"image/png"}));
  if(image.width!==e.w||image.height!==e.h){image.close();throw new Error("KO effect atlas dimensions");}
  const layout=Object.freeze({symbol:e.id,cells:Object.freeze(d.art.cells),frameCells:Object.freeze(d.frameCells)});
  return Object.freeze({image,layout});
}

/** Shared stock floor-low visual, independently of KO cards or actor voices. */
export async function loadOriginalGroundKoLowFloorArt({signal}={}){
  if(!globalThis.crypto?.subtle||root.origin!==globalThis.location?.origin)return null;
  try{
    const f=await json("normal-ko-effects/normal-ko-effects.json",effectsPin,signal);
    if(f.schema!=="bvn33-normal-ko-effects/v1")return null;
    return await readEffectArt(f,"ko-floor-low",effects["ko-floor-low"],signal);
  }catch{return null;}
}
async function decodeCue(path,n,hash,signal){
  const raw=await read(path,"audio/wav",44+n*2,hash,signal);
  const buffer=await new OfflineAudioContext(1,1,22050).decodeAudioData(raw.buffer);
  if(buffer.sampleRate!==22050||buffer.numberOfChannels!==1||buffer.length!==n)throw new Error("KO cue dimensions");
  return buffer;
}
// #737 also uses this exact snd_hurt1 cue for its living Type-5 reaction.
export async function loadOriginalNarutoHurtVoice({signal}={}){
  if(signal?.aborted||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext||root.origin!==globalThis.location?.origin)return null;
  try{
    const [,path,n,hash]=audioRows.find(([id])=>id===1);
    return await decodeCue(path,n,hash,signal);
  }catch{return null;}
}
export async function loadOriginalGroundKoFx(){
  if(!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext||root.origin!==globalThis.location?.origin)return unavailable();
  const images=Object.create(null), audio=Object.create(null), layouts=Object.create(null);
  try{
    const [a,f,v]=await Promise.all([
      json("normal-ko-audio/normal-ko-audio.json","961c9c57c55ff4dc58511f58802563f2d99c1f0c9ab13f7188282cf97e8e723b"),
      json("normal-ko-effects/normal-ko-effects.json",effectsPin),
      json("ko-victim-voices/ko-victim-voices.json","4efe53457b4a78e6c35c1d36979f0c830388444e4196ca71b5f29ea60fddb8d9"),
    ]);
    if(a.schema!=="bvn33-normal-ko-audio/v1"||f.schema!=="bvn33-normal-ko-effects/v1"||v.schema!=="bvn33-ko-victim-voices/v1")return unavailable();
    for(const [id,path,n,hash] of audioRows){
      audio[id]=await decodeCue(path,n,hash);
    }
    for(const [key, e] of Object.entries(effects)){
      const {image,layout}=await readEffectArt(f,key,e);
      images[key]=image;layouts[key]=layout;
    }
    const pack=Object.freeze({state:"verified",images:Object.freeze(images),audio:Object.freeze(audio),layouts:Object.freeze(layouts)});
    owned.add(pack);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return unavailable();
  }
}
