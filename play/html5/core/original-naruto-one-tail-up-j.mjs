// Original #1302 砍技2 F254–285 and hit-only 砍技2HIT F287–308, separate source markers.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-up-j/",import.meta.url);
export const isOriginalNarutoOneTailUpJ=p=>owned.has(p);
export async function loadOriginalNarutoOneTailUpJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail up J member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",6857,"8302393b83ecd6d1766365e5e7f7984e92d52fc7e5fa20cfe703de85d2b645be")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",17392,m.atlas.sha256)]));if(image.width!==512||image.height!==193)throw Error("One-tail up J atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vos=Object.fromEntries(Object.entries(m.vos).map(([id,v])=>[id,f({id,...v})]));
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit.rect),vo:vos[v.hit.id]}):null,invisible:v.invisible})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&[261,288].includes(n)?audio[115]:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
