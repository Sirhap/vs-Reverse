// Source-only pair. #737's local anchor is not #518's battle position:
// FighterMC.addAttacker consumes the source target-X snapshot at F791.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const root=new URL("../assets/naruto-up-bisha/",import.meta.url),owned=new WeakSet(),pin="357ce3d9fce87cc34e627ae1e4e61f0c7697a8517a8eb0cbc2405892c9cdf8d7";
export const isOriginalNarutoUpBisha=p=>owned.has(p);
export async function loadOriginalNarutoUpBisha({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Up bisha original media mismatch");return b;}
 let image,face;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",48000,pin))),f=Object.freeze;
  image=await createImageBitmap(new Blob([await read("move.png","image/png",24000,m.atlas.sha256)],{type:"image/png"}));
  face=await createImageBitmap(new Blob([await read("bsface1.png","image/png",24000,m.portrait.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height||face.width!==169||face.height!==120)throw Error("Up bisha original art bounds");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,sy=m.outer[3]/65536,rows={737:{},518:{}};
  if(signal?.aborted)throw Error("Aborted");
  for(const s of [737,518]){
   const x=s===737?ox:0,y=s===737?oy:0,ys=s===737?sy:1,area=v=>v?f({x:x+v[4]/20,y:y+ys*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*ys}):null;
   for(const [n,r] of Object.entries(m.rows[s]))rows[s][n]=f({body:area(r.body),hit:r.hit?f({vo:f({id:r.hit[0],...m.hits[r.hit[0]]}),rect:area(r.hit.slice(1))}):null,
    spawn:r.spawn?f({symbol:r.spawn[0],initY:y+r.spawn[6]/20,x:x+r.spawn[5]/20,y:y+ys*r.spawn[6]/20}):null,layers:r.paint.length});
  }
  const pack=f({face,frame:(s,n)=>owned.has(pack)&&Number.isInteger(n)?rows[s]?.[n]??null:null,sounds:(s,n)=>owned.has(pack)?(m.frameSounds[s]?.[n]??[]).map(i=>audio[i]):[],
   draw(ctx,s,n,x,y,d){if(!pack.frame(s,n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[s][n].paint,x,y,d,s===737?ox:0,s===737?oy:0,s===737?sy:1);},
   dispose(){if(owned.delete(pack)){image.close();face.close();}}
  });owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
