// #1302 upper U F403–431: the two source zh3 rectangles are on opposite sides.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-up-u/",import.meta.url);
export const isOriginalNarutoOneTailUpU=p=>owned.has(p);
export async function loadOriginalNarutoOneTailUpU({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail up U member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",5516,"2b4d1815d2775fe29a17adb2993bdf418703b11934612597e6a062e122a66d2c")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",28457,m.atlas.sha256)]));if(image.width!==512||image.height!==359)throw Error("One-tail up U atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"zh3",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)?n===407?audio[84]:[411,418].includes(n)?audio[115]:null:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
