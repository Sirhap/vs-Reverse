import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/stock-title-menu/",import.meta.url);
// Pinned to the private offline extraction, never a URL-supplied hash.
const PIN="c074c74f6498444a9d4900086c32388bca672fee8f1954dbfb7f820c74fbcdc3";
const groups=Object.freeze({enter:49,opener:11,"title-hold":120,"menu-hold":120});
const owned=new WeakSet();
export const isVerifiedOriginalStockTitleMenu=pack=>owned.has(pack);

export async function loadOriginalStockTitleMenu(){
  if(base.origin!==globalThis.location?.origin||!globalThis.OfflineAudioContext||!globalThis.crypto?.subtle)return null;
  let cancelled=false;
  const pictures=new Map(),encoded=new Map(),requests=new Map(),buttons={},voices={};
  const read=async(path,type,max,hash)=>{
    const data=await readWinnerAssetBytes(new URL(path,base),type,max);
    if(await winnerDigest(data)!==hash)throw new Error("Unrecognized original stock title media");
    return data;
  };
  const bitmap=async(row,w,h)=>{
    let raw=encoded.get(row.name);
    if(!raw){
      raw=await read(row.name,"image/png",1600000,row.sha256);
      if(!cancelled)encoded.set(row.name,raw);
    }
    const out=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    if(cancelled||out.width!==w||out.height!==h){out.close();throw new Error("Title bitmap bounds");}
    return out;
  };
  const wipe=()=>{
    cancelled=true;
    for(const b of [...pictures.values(),...Object.values(buttons)])b.close();
    pictures.clear();encoded.clear();requests.clear();
  };
  try{
    const meta=await read("manifest.json","application/json",90000,PIN);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(meta));
    if(m.schema!=="bvn33-stock-title-menu/v1"||m.titleBinary!=="e445ab1bade01415c52395aafae13d10cb14b987d5ab036b0a63570ce3fa4a8f")return null;
    for(const [key,n] of Object.entries(groups)){
      if(!Array.isArray(m.frames[key])||m.frames[key].length!==n)throw new Error("Missing original title phase");
      for(const [i,row] of m.frames[key].entries()){
        if(row.name!==key+"-"+i+".png"||!/^[0-9a-f]{64}$/.test(row.sha256))throw new Error("Unexpected title cell");
        Object.freeze(row);
      }
      Object.freeze(m.frames[key]);
    }
    for(const key of ["menu-glow","submenu-glow"]){
      const row=m.buttons[key];
      if(row.name!==key+".png"||![row.x,row.y].every(Number.isFinite)||
        ![row.width,row.height].every(n=>Number.isInteger(n)&&n>0&&n<600))throw new Error("Unexpected title glow");
      buttons[key]=await bitmap(row,row.width,row.height);
      Object.freeze(row);
    }
    for(const [key,rate,channels,length,path] of [["music",16000,2,893952,"op.mp3"],["opener",22050,1,37216,"opener.wav"]]){
      const row=m.audio[key];if(!row||row.name!==path)throw new Error("Unrecognized title cue name");
      const bytes=await read(path,key==="music"?"audio/mpeg":"audio/wav",256000,row.sha256);
      const snd=await new OfflineAudioContext(1,1,rate).decodeAudioData(bytes.buffer);
      if(snd.numberOfChannels!==channels||snd.sampleRate!==rate||snd.length!==length)throw new Error("Title cue format");
      voices[key]=snd;
    }
    function request(name,i){
      const row=m.frames[name]?.[i];
      if(!row||cancelled)return Promise.resolve(null);
      const key=row.name;
      if(pictures.has(key))return Promise.resolve(pictures.get(key));
      if(requests.has(key))return requests.get(key);
      const pending=bitmap(row,800,600).then(image=>{
        if(cancelled){image.close();return null;}
        pictures.set(key,image);
        return image;
      }).catch(()=>null).finally(()=>requests.delete(key));
      requests.set(key,pending);return pending;
    }
    function keep(keys){
      for(const name of pictures.keys())if(!keys.has(name))pictures.delete(name);
      for(const name of encoded.keys())if(!keys.has(name))encoded.delete(name);
    }
    const pack=Object.freeze({request,keep,buttons:Object.freeze(buttons),buttonLayout:Object.freeze(m.buttons),
      voices:Object.freeze(voices),dispose(){if(owned.delete(pack))wipe();}});
    if(!await pack.request("enter",0)){wipe();return null;}
    owned.add(pack);return pack;
  }catch{
    wipe();return null;
  }
}
