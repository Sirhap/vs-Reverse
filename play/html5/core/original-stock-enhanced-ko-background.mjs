// Original user-authorized effect.swf #712, cached frames 1–4 (not source F5).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-enhanced-ko-background/",import.meta.url);
const manifestPin="e1da33ef550bacd0122b240e19dd98ab44bae4d400d77a16d1b6323d80562c7e";
const atlasPin="1b1afa9a4c7c092fc49fe58bb4739c4492ebfb0220fdd4888c2b8c2a0af4d903";
const records=new WeakMap(),freeze=Object.freeze;
export const isOriginalEnhancedKoBackground=pack=>records.has(pack);
export function readOriginalEnhancedKoBackgroundFrame(pack,index){
 const record=records.get(pack);
 if(!record||!Number.isInteger(index)||index<0||index>=4)return null;
 return freeze({image:record.image,cell:record.cells[index],frame:index+1});
}
export async function loadOriginalEnhancedKoBackground({signal}={}){
 let image=null;
 const read=async(path,mime,limit,pin)=>{
  const data=await readWinnerAssetBytes(new URL(path,base),mime,limit,{signal});
  if(await winnerDigest(data)!==pin||signal?.aborted)throw Error("enhanced KO source digest");
  return data;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",1460,manifestPin)));
  if(m.schema!=="bvn33-enhanced-ko-background/v1"||m.sourceSha256!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||
    m.spriteSha256!=="ddb28bbb50ffba1c0d037e11b572f49dc51cde654bd960773e97cb7229386b33"||
    m.symbol!==712||m.sourceFrames!==5||m.cache.join(",")!=="1,2,3,4"||m.hold!==60||m.actualAnimationCallbacks!==61||
    m.width!==1600||m.height!==1200||m.file!=="atlas.png"||m.byteLength!==213620||m.sha256!==atlasPin||m.cells.length!==4)throw Error("enhanced KO source manifest");
  const cells=m.cells.map((c,index)=>{
   if(c.frame!==index+1||c.shape!==703+2*index||c.sx!==index%2*800||c.sy!==Math.floor(index/2)*600||c.sw!==800||c.sh!==600||c.x!==0||c.y!==0)throw Error("enhanced KO source cell");
   return freeze({...c});
  });
  const bytes=await read(m.file,"image/png",m.byteLength,atlasPin);
  if(bytes.byteLength!==m.byteLength)throw Error("enhanced KO source length");
  image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
  if(image.width!==m.width||image.height!==m.height||signal?.aborted)throw Error("enhanced KO source dimensions");
  const pack=freeze({sourceFrames:5,cacheLength:4,hold:60,actualAnimationCallbacks:61,
   read:index=>readOriginalEnhancedKoBackgroundFrame(pack,index),
   dispose(){if(records.delete(pack))image.close();}});
  records.set(pack,{image,cells:freeze(cells)});
  return pack;
 }catch{image?.close();return null;}
}
