// Original #1302 砍技1 F224–241. Recovery F235–240 has no authored BDMN.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-down-j/",import.meta.url);
export const isOriginalNarutoOneTailDownJ=p=>owned.has(p);
export async function loadOriginalNarutoOneTailDownJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail down J member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",3796,"99b53b55252bb4c12483dc1a25aea0fa2d1c183996c4834e7accef63b060c0e0")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",23453,m.atlas.sha256)]));if(image.width!==512||image.height!==125)throw Error("One-tail down J atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"kj1",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:v.body?body:null,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)&&n===229?f([audio[84],audio[115]]):f([]),
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
