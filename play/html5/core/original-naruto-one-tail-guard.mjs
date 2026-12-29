// #1302's own guard F777–800 and #1177 nested source clock.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-guard/",import.meta.url);
export const isOriginalNarutoOneTailGuard=p=>owned.has(p);
export async function loadOriginalNarutoOneTailGuard({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail guard member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2140,"f5e32dac138624d9acb1a58f80660fa3e4f5bf60520f7907c8cee6eef18d5512")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",6185,m.atlas.sha256)]));if(image.width!==512||image.height!==69)throw Error("One-tail guard atlas");
  const ox=m.outer[4]/20,oy=m.outer[5]/20,b=m.body,body=f({x:ox+b[4]/20,y:oy+b[5]/20,width:1319/20*b[0]/65536,height:810/20*b[3]/65536});
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)&&m.rows[n]?f({body}):null,
   draw(ctx,n,x,y,dir,child=0){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(dir)||!Number.isInteger(child)||child<0||child>3)return false;
    const r=m.rows[n].layers,layer=m.children[r[0][1]]?.[child];
    return drawNarutoBishaLayers(ctx,image,m.cells,layer?[layer]:r,x,y,dir,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
