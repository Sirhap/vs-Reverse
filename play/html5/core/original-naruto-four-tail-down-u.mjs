// Original #1858 ground 招2: five authored hit rectangles, short steel, native red shine.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-down-u/",import.meta.url);
export const isOriginalNarutoFourTailDownU=p=>owned.has(p);
export async function loadOriginalNarutoFourTailDownU({signal}={}){
 let image,tinted;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail down U member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",3697,"6b8cfea1e1d68c32fd9c75915576d7bc80953868f02330f79ef3dc70f9651d51")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",32703,m.atlas.sha256)]));
  if(image.width!==512||image.height!==621)throw Error("Four-tail down U atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"zh2",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const body=local(m.body),rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  const flashAtlas=()=>{if(tinted)return tinted;const c=new OffscreenCanvas(image.width,image.height),ctx=c.getContext("2d");ctx.drawImage(image,0,0);
   const px=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])for(let n=0;n<3;n++)px.data[i+n]+=150;ctx.putImageData(px,0,0);tinted=c;return c;};
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&n===409?audio[296]:null,
   draw(ctx,n,x,y,d,{steelContactFlash=false}={}){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,steelContactFlash?flashAtlas():image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
