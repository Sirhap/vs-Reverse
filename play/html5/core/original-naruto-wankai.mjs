// The original selection remains Naruto throughout: outer F2/#737 changes to
// F3/#1302 in the same MovieClip. These two timelines are not roster entries.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const root=new URL("../assets/naruto-wankai/",import.meta.url),owners=new WeakSet(),pin="6493810f5ac5d1fbdee0b0be8d578d30ab6aa03c1d6800bf6d8a534b004bbc56";
export const isOriginalNarutoWankai=p=>owners.has(p);
export async function loadOriginalNarutoWankai({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const bytes=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(bytes)!==digest)throw Error("Wrong Naruto transformation source");return bytes;}
 let image,face;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",21000,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",23000,m.atlas.sha256)]));
  face=await createImageBitmap(new Blob([await read("bsface3.png","image/png",8100,m.face.sha256)]));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height||face.width!==169||face.height!==120)throw Error("Wrong original extent");
  const raw=await read("sound-736.wav","audio/wav",546092,m.audio[737].sha256);
  const audio=await narutoBishaAudio(m.audio,async()=>raw.slice());
  if(signal?.aborted||audio[737].length!==85114||audio[1302].length!==185321)throw Error("Wrong transform cue");
  const pack=Object.freeze({face,
   sound:(s,n)=>owners.has(pack)&&(s===737&&n===1286||s===1302&&n===902)?audio[s]:null,
   draw(ctx,s,n,x,y,d){if(!owners.has(pack)||![737,1302].includes(s)||!Number.isInteger(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;
    const list=m.rows[s][n];if(!list)return false;
    const origin=m.outer[s],age=n-(s===737?1286:902),paint=list.map(row=>row[1]===735?[row[0],m.nested[age%4],...row.slice(2)]:row);
    return drawNarutoBishaLayers(ctx,image,m.cells,paint,x,y,d,origin[4]/20,origin[5]/20,origin[3]/65536);
   },dispose(){if(owners.delete(pack)){image.close();face.close();}}
  });owners.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
