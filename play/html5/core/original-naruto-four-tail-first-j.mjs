// Purely the F4 #1858 action. The red claw is an extra original layer, not a hit marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owners=new WeakSet(),root=new URL("../assets/naruto-four-tail-first-j/",import.meta.url),f=Object.freeze;
export const isOriginalNarutoFourTailFirstJ=p=>owners.has(p);
export async function loadOriginalNarutoFourTailFirstJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,limit,pin)=>{const bytes=await readWinnerAssetBytes(new URL(path,root),type,limit,{signal});if(await winnerDigest(bytes)!==pin)throw Error("Four-tail J source mismatch");return bytes;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",3251,"d44d90d5bd35be0ec769408a5b260ac840bc9de9e05b9628cd2b442caa993622")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",10267,m.atlas.sha256)]));
  if(image.width!==512||image.height!==112)throw Error("Four-tail J atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"k1",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const clocks=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:local(v.body),hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();
  const pack=f({frame:n=>owners.has(pack)&&Number.isInteger(n)?clocks[n]??null:null,sound:n=>owners.has(pack)&&n===132?audio[58]:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owners.delete(pack))image.close();}
  });owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
