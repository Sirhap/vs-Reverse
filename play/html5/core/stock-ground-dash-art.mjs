import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/stock-ground-dash/",import.meta.url);
const manifestPin="b60e3affdbbbad28cf27b5312d0e0b30cce0c3aefdeccd76d52d51cbe72254bb";
const pins=Object.freeze({
  ichigo:Object.freeze([642,76,193,"e121b8ca8856bbd3798d5067f3c3f3e4c52801f4046dcd707ca81f04d0782a53"]),
  naruto:Object.freeze([737,54,203,"71cd7c9109dd69b5664e6f6dc238f104b5da594118c773011e9dfedb9b83b9ba"]),
});
const owners=new WeakSet();
const freeze=Object.freeze;
export const isVerifiedOriginalStockGroundDashArt=pack=>owners.has(pack);
export function findOriginalStockGroundDashCell(pack,fighter,frame){
  return owners.has(pack)&&Object.hasOwn(pins,fighter)&&Number.isInteger(frame)&&frame>=34&&frame<=48
    ?pack.cells[fighter][frame-34]:null;
}

export async function loadOriginalStockGroundDashArt({signal}={}){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
      typeof globalThis.createImageBitmap!=="function")return null;
  const opened=new Set(),images={},cells={};
  const close=()=>{for(const image of opened)image.close();opened.clear();};
  const read=async(name,mime,limit,expected)=>{
    signal?.throwIfAborted();
    const bytes=await readWinnerAssetBytes(new URL(name,root),mime,limit,signal);
    if(await winnerDigest(bytes)!==expected)throw new Error("Unexpected F34–48 pack digest");
    signal?.throwIfAborted();
    return bytes;
  };
  try{
    const raw=await read("manifest.json","application/json",32768,manifestPin);
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    for(const [fighter,[symbol,w,h,pin]] of Object.entries(pins)){
      const entry=manifest[fighter],name=fighter+".png",frames=entry?.layout?.dash;
      if(entry?.source?.actorId!==symbol||entry.source.outerFrame!==2||entry.source.fps!==30||
          entry?.asset?.path!=="stock-ground-dash/"+name||entry.asset.sha256!==pin||
          entry.asset.width!==w||entry.asset.height!==h||frames?.length!==15||
          !frames.every((c,i)=>c.frame===34+i&&c.sx===1&&c.sy>0&&c.sh>0&&c.sw>0&&
            c.sy+c.sh<h&&c.sx+c.sw<w&&[c.x,c.y,c.width,c.height].every(Number.isFinite)))
        throw new Error("Unexpected dash atlas layout");
      const png=await read(name,"image/png",8192,pin);
      const image=await createImageBitmap(new Blob([png],{type:"image/png"}),
        {imageOrientation:"none",colorSpaceConversion:"none"});
      opened.add(image);
      if(image.width!==w||image.height!==h)throw new Error("Unexpected dash atlas size");
      images[fighter]=image;
      cells[fighter]=freeze(frames.map(freeze));
    }
    signal?.throwIfAborted();
    const pack=freeze({images:freeze(images),cells:freeze(cells),dispose(){if(owners.delete(pack))close();}});
    owners.add(pack);return pack;
  }catch{close();return null;}
}
