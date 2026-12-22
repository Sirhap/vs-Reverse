// Ground 招3, first-form #737 only. Loading this resource does not grant a CPU move.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-zhao3/",import.meta.url);
const pin="4e362b821bd62bbf5b9fdd4cb5b436bd484b9d27d9e667142ebb14546ba21378";
const live=new WeakSet();
export const isOriginalNarutoZhao3=pack=>live.has(pack);

export async function loadOriginalNarutoZhao3({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     !globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
  async function read(file,mime,max,hash){
    const bytes=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});
    if(await winnerDigest(bytes)!==hash)throw new Error("Unexpected Naruto 招3 resource");
    return bytes;
  }
  let image;
  try{
    const raw=await read("manifest.json","application/json",12288,pin);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    const png=await read("naruto.png","image/png",8192,m.atlas.sha256);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw new Error("Wrong move atlas");
    const sounds={};
    for(const [id,spec] of Object.entries(m.audio)){
      const bytes=await read(spec.file,"audio/wav",44+2*spec.samples*spec.channels,spec.sha256);
      const pcm=await new OfflineAudioContext(spec.channels,1,spec.rate).decodeAudioData(bytes.buffer);
      if(pcm.length!==spec.samples||pcm.sampleRate!==spec.rate||pcm.numberOfChannels!==spec.channels)
        throw new Error("Wrong stock cue");
      sounds[id]=pcm;
    }
    if(signal?.aborted)throw new Error("Aborted");
    const marker=bound=>{
      const [a,,,d,x,y]=bound,[sx,,,sy,dx,dy]=m.source.outer;
      return Object.freeze({x:(dx+x*sx/65536)/20,y:(dy+y*sy/65536)/20,
        width:1319*a*sx/(65536**2*20),height:810*d*sy/(65536**2*20)});
    };
    const body=marker(m.marker.body),hits={};
    for(const [id,vo] of Object.entries(m.hits))hits[id]=Object.freeze({id,...vo,rect:marker(m.marker[id])});
    const frames=m.frames.map(r=>Object.freeze({...r,body,hit:r.hit?hits[r.hit.id]:null,
      soundId:m.sounds.find(e=>e.frame===r.frame)?.id??null}));
    const pack=Object.freeze({image,frame:n=>live.has(pack)?frames[n-490]??null:null,
      sound:id=>live.has(pack)?sounds[id]??null:null,dispose(){if(live.delete(pack))image.close();}});
    live.add(pack);return pack;
  }catch{image?.close();return null;}
}
