// Original #1858 neutral 必杀 and its independent #1644 bullet. The same
// source symbol carries distinct bs/bs1 HitVOs. Collision bounds are sampled
// from the first child geometry at creation, not from shrinking art.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const f=Object.freeze,owned=new WeakSet(),root=new URL("../assets/naruto-four-tail-i/",import.meta.url);
export const isOriginalNarutoFourTailI=p=>owned.has(p);
export async function loadOriginalNarutoFourTailI({signal}={}){
 let image,face;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(file,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail I member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",11396,"5f9d552d9b982e5f6c341a80676678d43929956794f0cb2b41a939025600117d")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",52624,m.atlas.sha256)]));
  face=await createImageBitmap(new Blob([await read(m.portrait.file,"image/png",100000,m.portrait.sha256)]));if(image.width!==512||image.height!==545||face.width!==169||face.height!==120)throw Error("Four-tail I bounds");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,rawX=m.spawn[4]/20,rawY=m.spawn[5]/20;
  const hits=f(Object.fromEntries(Object.entries(m.vo).map(([id,v])=>[id,f({id,...v})])));
  const area=v=>v?f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}):null;
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:area(v.body),spawn:[631,637,643].includes(+n)?f({symbol:1644,id:v.shot,rawX,rawY,outerX:ox,outerY:oy}):null})]));
  const [x,y,w,h]=m.area.map(v=>v/20),valid=(a,b,d)=>[a,b].every(Number.isFinite)&&[1,-1].includes(d);
  signal?.throwIfAborted();
  const pack=f({face,hits,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)&&[631,637,643].includes(n)?[audio[296]]:[],
   bulletArea(a,b,d){if(!owned.has(pack)||!valid(a,b,d))return null;return f({left:a+(d===1?x:-x-w),right:a+(d===1?x+w:-x),top:b+y,bottom:b+y+h});},
   draw(ctx,n,a,b,d){if(!pack.frame(n)||!valid(a,b,d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].paint,a,b,d,ox,oy);},
   drawBullet(ctx,n,a,b,d){if(!owned.has(pack)||!Number.isInteger(n)||!Object.hasOwn(m.child,n)||!valid(a,b,d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.child[n],a,b,d);},
   dispose(){if(owned.delete(pack)){image.close();face.close();}}});owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
