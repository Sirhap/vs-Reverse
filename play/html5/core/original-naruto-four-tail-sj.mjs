// #1858 ground S+J. F312–327 has no authored body; F318–324 is truly blank.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-sj/",import.meta.url);
export const isOriginalNarutoFourTailSJ=p=>owned.has(p);
export async function loadOriginalNarutoFourTailSJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail SJ member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4162,"95fb700802d26c1ec5f81ec70556bfcf7b97d12fcaa5fa5967976f14aff6c888")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",47628,m.atlas.sha256)]));if(image.width!==512||image.height!==409)throw Error("Four-tail SJ atlas");
  const ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"kj2",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({visible:v.layers.length>0,body:v.body?body:null,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
