// #1858 original neutral U and separate #1533 with no main marker: Bullet
// samples the first child movie bounds at issuance, not each later cel.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-u/",import.meta.url);
export const isOriginalNarutoFourTailU=p=>owned.has(p);
export async function loadOriginalNarutoFourTailU({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail U member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",3008,"68bf98c6ce749fb349df28c40339935bda8494f31e2c5d9d58286357c686fc55")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",29075,m.atlas.sha256)]));
  if(image.width!==512||image.height!==176)throw Error("Four-tail U atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"zh1",...m.vo}),r=m.body;
  const body=f({x:ox+r[4]/20,y:oy+r[5]/20,width:1319/20*r[0]/65536,height:810/20*r[3]/65536});
  const [x,y,width,height]=m.area.map(n=>n/20),area=f({x,y,width,height}),spawn=f({symbol:1533,x:ox+m.spawn[4]/20,y:oy+m.spawn[5]/20,rawX:m.spawn[4]/20,outerX:ox});
  signal?.throwIfAborted();const valid=(x,y,d)=>[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)&&Object.hasOwn(m.rows,n)?f({body,spawn:n===389?spawn:null}):null,
   bulletArea(x,y,d){if(!owned.has(pack)||!valid(x,y,d))return null;return f({left:x+(d===1?area.x:-area.x-area.width),top:y+area.y,right:x+(d===1?area.x+area.width:-area.x),bottom:y+area.y+area.height});},hitVO:vo,
   sound:n=>owned.has(pack)&&n===389?audio[296]:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||!valid(x,y,d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n],x,y,d,ox,oy);},
   drawBullet(ctx,n,x,y,d){if(!owned.has(pack)||!Number.isInteger(n)||!Object.hasOwn(m.child,n)||!valid(x,y,d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.child[n],x,y,d);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
