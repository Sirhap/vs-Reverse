// #1858's own airborne J, three authored Type3 marker callbacks and full #58.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-air-j/",import.meta.url);
export const isOriginalNarutoFourTailAirJ=p=>owned.has(p);
export async function loadOriginalNarutoFourTailAirJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail Air J member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2074,"42f610573251d90d2197ca11012069b327fa6338396c26554f7836d1c53b29fa")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",9421,m.atlas.sha256)]));if(image.width!==512||image.height!==93)throw Error("Four-tail Air J atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"tk",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&n===92?audio[58]:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
