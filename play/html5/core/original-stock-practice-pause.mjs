import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/",import.meta.url);
const FONT="0667b164298194283b950541017755e2c6c4307df60043a1647bf0f6598fea39";
const ARROW="f9975002c21f4b41897334fda05d16e8440cc1a3460156f1fe212ab984b8e890";
const WORDS=Object.freeze([["GAME TITLE","game-title.png",206],["MOVE LIST","move-list.png",189],["CONTINUE","continue.png",185]]);
const owners=new WeakSet();
export const isVerifiedOriginalStockPracticePause=pack=>owners.has(pack);

export async function loadOriginalStockPracticePause(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  const opened=new Set();
  const cleanup=()=>{for(const image of opened)image.close();opened.clear();};
  const bytes=async(dir,name,mime,max,pin)=>{
    if(!/^[a-z0-9-]+\.(?:json|png)$/.test(name)||!/^[a-f0-9]{64}$/.test(pin))
      throw new Error("Invalid pause media entry");
    const raw=await readWinnerAssetBytes(new URL(dir+"/"+name,ROOT),mime,max);
    if(await winnerDigest(raw)!==pin)throw new Error("Invalid pause media provenance");
    return raw;
  };
  const json=async(dir,pin)=>JSON.parse(new TextDecoder("utf-8",{fatal:true})
    .decode(await bytes(dir,"manifest.json","application/json",24000,pin)));
  const bitmap=async(dir,row)=>{
    const raw=await bytes(dir,row.name,"image/png",65536,row.sha256);
    const image=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    opened.add(image);
    if(image.width!==row.width||image.height!==row.height)throw new Error("Invalid pause image geometry");
    return image;
  };
  try{
    const [font,arrowData]=await Promise.all([json("stock-practice-pause",FONT),json("stock-update-arrow",ARROW)]);
    if(font.schema!=="bvn33-stock-practice-pause-font/v1"||Object.keys(font.words).length!==WORDS.length||
       font.source.charGap!==-8||font.source.offsetY!==-5||font.source.spaceAdvance!==10||
       arrowData.symbol!==8||arrowData.fps!==30||arrowData.frames.length!==14)return null;
    for(const [label,name,width] of WORDS){
      const row=font.words[label];
      if(row?.name!==name||row.width!==width||row.height!==44)return null;
    }
    if(arrowData.frames.some((r,i)=>r.frame!==i+1||r.x!==-29||r.y!==-17.5||r.width!==34||r.height!==37))return null;
    // Original OPTION/UPDATE use this exact signed arrow data too. Load just
    // its bitmaps here, not the Settings background or separate BGM owner.
    const tasks=await Promise.allSettled([
      ...WORDS.map(([label])=>bitmap("stock-practice-pause",font.words[label])),
      ...arrowData.frames.map(r=>bitmap("stock-update-arrow",r)),
    ]);
    if(tasks.some(job=>job.status!=="fulfilled"))throw new Error("Incomplete pause media");
    const results=tasks.map(job=>job.value);
    const words=Object.freeze(Object.fromEntries(WORDS.map(([label],i)=>[label,results[i]])));
    const arrow=Object.freeze(arrowData.frames.map((r,i)=>Object.freeze({frame:r.frame,image:results[WORDS.length+i],
      x:r.x,y:r.y,width:r.width,height:r.height})));
    const owned=Object.freeze({words,arrow,manifest:FONT,dispose(){if(owners.delete(owned))cleanup();}});
    owners.add(owned);
    return owned;
  }catch{cleanup();return null;}
}
