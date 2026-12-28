// #1858's own airborne U, looping Type3 marker and source #75 stereo envelope.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-air-u/",import.meta.url);
export const isOriginalNarutoFourTailAirU=p=>owned.has(p);
export async function loadOriginalNarutoFourTailAirU({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail Air U member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2692,"8daf8943ef239347d4e5e8cc97716ba58c8fa3fa2c0f8c48ef9f5233db480ddf")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",12362,m.atlas.sha256)]));if(image.width!==512||image.height!==92)throw Error("Four-tail Air U atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"tz",...m.vo});
  const red=new OffscreenCanvas(image.width,image.height),rc=red.getContext("2d",{willReadFrequently:true});rc.drawImage(image,0,0);const px=rc.getImageData(0,0,image.width,image.height);
  for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])px.data[i]=255;rc.putImageData(px,0,0);
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&n===109?audio[75]:null,
   draw(ctx,n,x,y,d,{shadowed=false}={}){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,shadowed?red:image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
