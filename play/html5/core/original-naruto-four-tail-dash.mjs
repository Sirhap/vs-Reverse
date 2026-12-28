// Original #1858 ground dash: root F32–42, embedded #1337 seven-frame loop.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-dash/",import.meta.url);
export const isOriginalNarutoFourTailDash=p=>owned.has(p);
export async function loadOriginalNarutoFourTailDash({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail dash member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",1070,"736aeb50c889ea41d7b2518a6638c09f56ab4476e527d30906937c83f861bb2e")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",3818,m.atlas.sha256)]));if(image.width!==512||image.height!==74)throw Error("Four-tail dash atlas");
  const red=new OffscreenCanvas(image.width,image.height),rc=red.getContext("2d",{willReadFrequently:true});rc.drawImage(image,0,0);const px=rc.getImageData(0,0,image.width,image.height);
  for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])px.data[i]=255;rc.putImageData(px,0,0);
  const ox=m.outer[4]/20,oy=m.outer[5]/20,b=m.body,body=f({x:ox+b[4]/20,y:oy+b[5]/20,width:1319/20*b[0]/65536,height:810/20*b[3]/65536});
  const rows=m.child.map(([id,a,b,c,d,tx,ty])=>[[23,id,a,b,c,d,tx+m.place[4],ty+m.place[5]]]);
  const valid=(n,c)=>owned.has(pack)&&Number.isInteger(n)&&n>=32&&n<=42&&Number.isInteger(c)&&c>=0&&c<7;
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)&&n>=32&&n<=42?f({body}):null,
   draw(ctx,n,x,y,dir,child,{shadow=false}={}){if(!valid(n,child)||![x,y].every(Number.isFinite)||![1,-1].includes(dir))return false;
    ctx.save();try{ctx.globalAlpha*=m.alpha/256;return drawNarutoBishaLayers(ctx,shadow?red:image,m.cells,rows[child],x,y,dir,ox,oy);}finally{ctx.restore();}},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
