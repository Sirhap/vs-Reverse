// Original #1858 W+U. The first three authored contact markers are all
// zh3atm (20), not the unused zh32 definition. Depth-24 tail is black.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-wu/",import.meta.url);
export const isOriginalNarutoFourTailWU=p=>owned.has(p);
export async function loadOriginalNarutoFourTailWU({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail WU member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",6938,"37fab6a1639ce43016779ea95fe488551735531855360930465be9dab9b138b7")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",106327,m.atlas.sha256)]));
  if(image.width!==512||image.height!==1066)throw Error("Four-tail WU atlas");
  const atlas=new OffscreenCanvas(image.width,image.height),ctx=atlas.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,0,0);
  for(const id of m.tail){const [x,y,w,h]=m.cells[id],px=ctx.getImageData(x,y,w,h);for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])px.data[i]=px.data[i+1]=px.data[i+2]=0;ctx.putImageData(px,x,y);}
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20;
  const vos=Object.fromEntries(Object.entries(m.vo).map(([id,v])=>[id,f({id,...v})]));
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const body=local(m.body),rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo:vos[v.id]}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&[446,455,464,473].includes(n)?audio[115]:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,atlas,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
