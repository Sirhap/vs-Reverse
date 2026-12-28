// #1858 摔1, source catch #386 and distinct Type6 launch. No root StartSound.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-throw1/",import.meta.url);
export const isOriginalNarutoFourTailThrow1=p=>owned.has(p);
export async function loadOriginalNarutoFourTailThrow1({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail throw1 member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2089,"08dc0902a3e2fd889c2795dbd26c8b30da77f75124fa2a943b8de95c1ae194d8")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",6212,m.atlas.sha256)]));if(image.width!==512||image.height!==72)throw Error("Four-tail throw1 atlas");
  const ox=m.outer[4]/20,oy=m.outer[5]/20,vos=Object.fromEntries(Object.entries(m.vo).map(([id,v])=>[id,f({id,...v})]));
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo:vos[v.id]}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
