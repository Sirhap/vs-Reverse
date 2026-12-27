// Retained outer F4 victory clip. F1138 stops root; #1841 child keeps playing.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owners=new WeakSet(),root=new URL("../assets/naruto-four-tail-winner/",import.meta.url),f=Object.freeze;
export const isOriginalNarutoFourTailWinner=p=>owners.has(p);
export async function loadOriginalNarutoFourTailWinner({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail victory member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2501,"37225db182df27107d0083518959629f6e75bd96db56f457092bfaa4382e754d")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",29205,m.atlas.sha256)]));
  if(image.width!==512||image.height!==204)throw Error("Four-tail victory atlas");signal?.throwIfAborted();
  const pack=f({draw(ctx,n,x,y,d,child=1){if(!owners.has(pack)||!Number.isInteger(n)||!Object.hasOwn(m.rows,n)||![x,y].every(Number.isFinite)||![1,-1].includes(d)||!Number.isInteger(child)||child<1||child>22)return false;
   const r=m.rows[n],row=n===1138?[r[0],m.child[child],...r.slice(2)]:r;
   return drawNarutoBishaLayers(ctx,image,m.cells,[row],x,y,d,m.outer[4]/20,m.outer[5]/20);
  },dispose(){if(owners.delete(pack))image.close();}});owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
