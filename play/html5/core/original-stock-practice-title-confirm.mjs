import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-practice-title-confirm/",import.meta.url);
const PIN="42c35114a8913f3a4359ad2162def4561692b0cd057af6578d19cbe3d3ad076c";
const WORDS=Object.freeze([["BACK TITLE","back-title.png",198],["YES","yes.png",68],["NO","no.png",63]]);
const owners=new WeakSet();
export const isVerifiedOriginalStockPracticeTitleConfirm=pack=>owners.has(pack);

export async function loadOriginalStockPracticeTitleConfirm(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  const opened=new Set();
  const cleanup=()=>{for(const image of opened)image.close();opened.clear();};
  const bitmap=async row=>{
    const raw=await readWinnerAssetBytes(new URL(row.name,ROOT),"image/png",65536);
    if(await winnerDigest(raw)!==row.sha256)throw new Error("Invalid title confirm media provenance");
    const image=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    opened.add(image);
    if(image.width!==row.width||image.height!==row.height)throw new Error("Invalid title confirm dimensions");
    return image;
  };
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",8192);
    if(await winnerDigest(raw)!==PIN)return null;
    const font=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(font.schema!=="bvn33-stock-practice-title-confirm-font/v1"||Object.keys(font.words).length!==WORDS.length||
       font.requestedTitle!=="BACK TITLE?"||font.visibleTitle!=="BACK TITLE"||
       font.source.charGap!==-8||font.source.offsetY!==-5||font.source.spaceAdvance!==10)return null;
    for(const [label,name,width] of WORDS){
      const row=font.words[label];
      if(row?.name!==name||row.width!==width||row.height!==44||!/^[a-f0-9]{64}$/.test(row.sha256))return null;
    }
    const jobs=await Promise.allSettled(WORDS.map(([label])=>bitmap(font.words[label])));
    if(jobs.some(j=>j.status!=="fulfilled"))throw new Error("Incomplete title confirm media");
    const words=Object.freeze(Object.fromEntries(WORDS.map(([label],i)=>[label,jobs[i].value])));
    const owned=Object.freeze({words,manifest:PIN,dispose(){if(owners.delete(owned))cleanup();}});
    owners.add(owned);
    return owned;
  }catch{cleanup();return null;}
}
