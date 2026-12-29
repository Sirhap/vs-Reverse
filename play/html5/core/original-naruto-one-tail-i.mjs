// Original #1302 neutral I F492–582. The body is absent on F495–523;
// one persistent bs1 marker changes its source matrix at F554, then bs2.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-i/",import.meta.url);
export const isOriginalNarutoOneTailI=p=>owned.has(p);
export async function loadOriginalNarutoOneTailI({signal}={}){
 let image,face;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail I source member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16863,"65941389567bc289f53711404fe39556865508bd479daffdd95dca4920584590")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",87220,m.atlas.sha256)]));
  face=await createImageBitmap(new Blob([await read(m.face.file,"image/png",7993,m.face.sha256)]));
  if(image.width!==512||image.height!==845||m.face.symbol!==5||face.width!==169||face.height!==120)throw Error("One-tail I source dimensions");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vos=Object.fromEntries(Object.entries(m.vos).map(([id,v])=>[id,f({id,...v})]));
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:v.body?local(v.body):null,hit:v.hit?f({rect:local(v.hit.rect),vo:vos[v.hit.id]}):null})]));
  signal?.throwIfAborted();const pack=f({face,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)?audio[{507:152,518:75,525:296,551:387}[n]]??null:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack)){image.close();face.close();}}});owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
