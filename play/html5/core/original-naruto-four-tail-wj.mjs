// F4 #1858 W+J and its distinct #1612 double claw; source color transform
// belongs only to depths 1/2 (the dark red plates), not the whole actor.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-wj/",import.meta.url);
export const isOriginalNarutoFourTailWJ=p=>owned.has(p);
export async function loadOriginalNarutoFourTailWJ({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail W+J member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",9808,"10dd2f1d5ef9633358f8be8282059631084e03faab6fcbcf7ed553ef960440c2")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",37634,m.atlas.sha256)]));
  if(image.width!==1024||image.height!==311)throw Error("Four-tail W+J atlas");
  const atlas=new OffscreenCanvas(image.width,image.height),ac=atlas.getContext("2d",{willReadFrequently:true});ac.drawImage(image,0,0);
  for(const [id,color] of Object.entries(m.tints)){const [x,y,w,h]=m.cells[id],px=ac.getImageData(x,y,w,h);for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])for(let j=0;j<3;j++)px.data[i+j]=Math.floor(px.data[i+j]*color[j]/256)+color[j+3];ac.putImageData(px,x,y);}
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vos=Object.fromEntries(Object.entries(m.vo).map(([id,z])=>[id,f({id,...z})]));
  const local=(v,x=0,y=0)=>f({x:x+v[4]/20,y:y+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const body=local(m.body,ox,oy),spawn=f({symbol:1612,initX:0,initY:oy+m.spawn[5]/20,end:24});
  const parents=Object.fromEntries(Object.keys(m.rows).map(n=>[n,f({body,spawn:Number(n)===497?spawn:null})]));
  const children=Object.fromEntries(Object.entries(m.child).map(([n,r])=>[n,f({hit:r.hit?f({rect:local(r.hit),vo:vos[r.id]}):null})]));
  const valid=(x,y,d)=>[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?parents[n]??null:null,child:n=>owned.has(pack)&&Number.isInteger(n)?children[n]??null:null,
   sound:n=>owned.has(pack)&&[495,497].includes(n)?audio[1433]:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||!valid(x,y,d))return false;return drawNarutoBishaLayers(ctx,atlas,m.cells,m.rows[n],x,y,d,ox,oy);},
   drawChild(ctx,n,x,y,d){if(!pack.child(n)||!valid(x,y,d))return false;return drawNarutoBishaLayers(ctx,atlas,m.cells,m.child[n].layers,x,y,d);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
