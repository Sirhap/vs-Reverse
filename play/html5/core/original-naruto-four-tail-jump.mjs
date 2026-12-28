// #1858's own F48–79 art and source #1344/#1349 nested loops.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-jump/",import.meta.url);
export const isOriginalNarutoFourTailJump=p=>owned.has(p);
export async function loadOriginalNarutoFourTailJump({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail jump member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2531,"8492f75d214650bff2b68a699d280d7e8ef92629c02ffe9304de2bb0485b8819")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",9383,m.atlas.sha256)]));if(image.width!==512||image.height!==141)throw Error("Four-tail jump atlas");
  const ox=m.outer[4]/20,oy=m.outer[5]/20,b=m.body,body=f({x:ox+b[4]/20,y:oy+b[5]/20,width:1319/20*b[0]/65536,height:810/20*b[3]/65536});
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)&&m.rows[n]?f({body}):null,
   draw(ctx,n,x,y,dir,child=0){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(dir)||!Number.isInteger(child)||child<0||child>3)return false;
    const [id,...mat]=m.rows[n],leaf=m.children[id]?.[child]??id;
    return drawNarutoBishaLayers(ctx,image,m.cells,[[23,leaf,...mat]],x,y,dir,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
