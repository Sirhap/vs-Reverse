import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../assets/",import.meta.url),folder="zhao3-contact-fx/";
const pins={manifest:"1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586",
  first:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",
  guard26:"9e2554ff2c09d43ae2e4ba0d3783e7eaf013c3bf93c9a7f3867a25cab22279b2"};
const packs=new WeakSet();
export const isVerifiedOriginalZhao3ContactFx=pack=>packs.has(pack);

export async function loadOriginalZhao3ContactFx({signal}={}){
  const opened=[];
  async function read(path,type,hash){
    const bytes=await readWinnerAssetBytes(new URL(path,root),type,400000,{signal});
    if(await winnerDigest(bytes)!==hash)throw new Error("Z3 contact asset digest");
    return bytes;
  }
  async function json(path,hash){return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read(path,"application/json",hash)));}
  async function bitmap(path,spec){
    const raw=await read(path,"image/png",spec.sha256);
    const image=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    opened.push(image);
    if(image.width!==spec.width||image.height!==spec.height)throw new Error("Z3 atlas dimensions");
    return image;
  }
  async function decode(path,{sha256,rate,samples}){
    const raw=await read(path,"audio/wav",sha256);
    const buffer=await new OfflineAudioContext(1,1,rate).decodeAudioData(raw.buffer);
    if(buffer.sampleRate!==rate||buffer.numberOfChannels!==1||buffer.length!==samples)throw new Error("Z3 audio dimensions");
    return buffer;
  }
  try{
    const m=await json(folder+"manifest.json",pins.manifest),first=await json("effects/first-j-manifest.json",pins.first);
    const audio={},frames={},images={};
    for(const [id,spec] of Object.entries(m.art)){
      images[id]=await bitmap(folder+spec.file,spec);
      const last=id==="651"?15:id==="603"?13:18;
      frames[id]=Object.freeze(Array.from({length:last},(_,i)=>{
        if(id==="554"&&i>=10)return null; // Retained but transparent after original F11 removal.
        const cell=spec.cells.findLast(c=>c.sourceFrame<=i+1);
        return Object.freeze({...cell,sw:cell.width,sh:cell.height});
      }));
    }
    images[519]=await bitmap(first.assets.atlas.path,first.assets.atlas);
    frames[519]=Object.freeze(first.frames.map(Object.freeze));
    for(const [id,cue] of Object.entries(m.sound))audio[id]=await decode(folder+cue.file,cue);
    audio[26]=await decode("stock-heavy-guard/guard.wav",{sha256:pins.guard26,rate:22050,samples:14842});
    const hit=first.assets.hit;
    audio[27]=await decode(hit.path,{...hit,rate:hit.sampleRate});
    signal?.throwIfAborted();
    const pack=Object.freeze({images:Object.freeze(images),frames:Object.freeze(frames),audio:Object.freeze(audio),
      dispose(){if(packs.delete(pack))for(const image of opened)image.close();}});
    packs.add(pack);return pack;
  }catch{for(const image of opened)image.close();return null;}
}
