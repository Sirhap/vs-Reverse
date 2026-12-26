import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
// Original #737 必杀 F612–704, including the authored F649 alternative
// timelines, #6 (bsface2), and exact PCM/placement envelopes.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-ground-bisha/",import.meta.url),owned=new WeakSet(),pin="b823494961beed7c1ded488ad7ddb2cd4ef14dd322dd0d826db31933997cda18";
export const isOriginalNarutoGroundBisha=p=>owned.has(p);
export async function loadOriginalNarutoGroundBisha({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto ground bisha source mismatch");return b;}
 let image,face;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",32768,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",180000,m.atlas.sha256)],{type:"image/png"}));
  face=await createImageBitmap(new Blob([await read(m.portrait.file,"image/png",80000,m.portrait.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height||face.width!==169||face.height!==120)throw Error("Naruto ground bisha source art dimensions");
  const audio=await narutoBishaAudio(m.audio,read);
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20,marker=v=>v?f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy}):null,rows={};
  for(const [n,r] of Object.entries(m.rows))rows[n]=f({body:marker(r.body),hit:r.hit?f({rect:marker(r.hit.slice(1)),vo:f({id:r.hit[0],...m.hits[r.hit[0]]})}):null,layers:r.paint.length});
  const pack=f({face,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)?(m.frameSounds[n]??[]).map(i=>audio[i]):[],
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].paint,x,y,d,ox,oy,sy);},dispose(){if(owned.delete(pack)){image.close();face.close();}}
  });owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
