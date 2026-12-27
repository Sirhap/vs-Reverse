// Source F3 #1302 → F4 #1858 of the original Naruto file. #1301 is
// an independent 43-frame child ending in an empty labeled stop.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owners=new WeakSet(),root=new URL("../assets/naruto-four-tail-wankai/",import.meta.url);
export const isOriginalNarutoFourTailWankai=p=>owners.has(p);
export async function loadOriginalNarutoFourTailWankai({signal}={}){
 let image,face;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,limit,pin)=>{const data=await readWinnerAssetBytes(new URL(path,root),type,limit,{signal});if(await winnerDigest(data)!==pin)throw Error("Naruto F4 member mismatch");return data;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",11850,"8ff2d8dd4a94bdb74bdb7d41755a61c8efd1f1297f3de23ac4981966a67868df")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",574563,m.atlas.sha256)]));
  face=await createImageBitmap(new Blob([await read("bsface4.png","image/png",16088,m.face.sha256)]));
  if(image.width!==1024||image.height!==1728||face.width!==169||face.height!==120)throw Error("Wrong cut-in extent");
  const audio=await narutoBishaAudio(m.audio,read);signal?.throwIfAborted();
  const pack=Object.freeze({face,sounds(symbol,frame){return owners.has(pack)?(m.placements[symbol+":"+frame]??[]).map(i=>audio[i]):[];},
   draw(ctx,s,n,x,y,d){if(!owners.has(pack)||![1302,1858].includes(s)||!Number.isInteger(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;
    const layers=m.rows[s][n];if(!layers)return false;const start=s===1302?1118:1025,child=Math.min(43,n-start+2);
    const paint=layers.flatMap(row=>row[1]!==1301?[row]:m.rows[1301][child].map(c=>[row[0],c[1],...row.slice(2)]));
    return drawNarutoBishaLayers(ctx,image,m.cells,paint,x,y,d,m.outer[4]/20,m.outer[5]/20);
   },dispose(){if(owners.delete(pack)){image.close();face.close();}}
  });owners.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
