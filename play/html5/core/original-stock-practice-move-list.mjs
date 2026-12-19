import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-practice-move-list/",import.meta.url);
const PIN="d2e05915ef8a627fb2d971b8d117de4cf8743c461ebf837b851f8bfa75614b07";
const JPEG="03b220462169ce055d61f2fd0c34f0510bf47d9717bce4c1d319e8e3ce3ed58e";
const BACK="8dd660e7b7cbd0d5387a38632f371594cb70a04eb4a18d9890cb7cc532ba497b";
const owners=new WeakSet();
export const isVerifiedOriginalStockPracticeMoveList=pack=>owners.has(pack);

export async function loadOriginalStockPracticeMoveList(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  const opened=new Set();
  const cleanup=()=>{for(const b of opened)b.close();opened.clear();};
  const bitmap=async(row,mime,max)=>{
    const raw=await readWinnerAssetBytes(new URL(row.name,ROOT),mime,max);
    if((row.byteLength!==undefined&&raw.length!==row.byteLength)||await winnerDigest(raw)!==row.sha256)
      throw new Error("Wrong original move-list media bytes");
    const image=await createImageBitmap(new Blob([raw],{type:mime}));
    opened.add(image);
    if(image.width!==row.width||image.height!==row.height)throw new Error("Wrong original move-list geometry");
    return image;
  };
  try{
    const data=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",4096);
    if(await winnerDigest(data)!==PIN)return null;
    const {schema,source,image,back}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    if(schema!=="bvn33-stock-practice-move-list/v1"||source.characterId!==2219||source.tag!==21||
       source.symbolClass!=="movelist_jpg$3c22acb3cd853a5c0e8a636f154cc1bd-1736392622"||
       image.name!=="move-list.jpg"||image.width!==800||image.height!==600||image.x!==0||image.y!==0||
       image.byteLength!==350910||image.sha256!==JPEG||back.label!=="BACK"||back.name!=="back.png"||
       back.width!==103||back.height!==44||back.sha256!==BACK)return null;
    const jobs=await Promise.allSettled([bitmap(image,"image/jpeg",350910),bitmap(back,"image/png",65536)]);
    if(jobs.some(job=>job.status!=="fulfilled"))throw new Error("Incomplete original move-list media");
    const owned=Object.freeze({image:jobs[0].value,back:jobs[1].value,manifest:PIN,
      dispose(){if(owners.delete(owned))cleanup();}});
    owners.add(owned);
    return owned;
  }catch{cleanup();return null;}
}
