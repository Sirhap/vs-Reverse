// #1858 摔2, source catch #386 and distinct Type3 fly. No root StartSound.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-throw2/",import.meta.url);
export const isOriginalNarutoFourTailThrow2=p=>owned.has(p);
export async function loadOriginalNarutoFourTailThrow2({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail throw2 member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4097,"9c0223aea50328170e0c1d9216fd91a76b7f5d14015b2ecbc03732ae2feb415d")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",25859,m.atlas.sha256)]));if(image.width!==512||image.height!==309)throw Error("Four-tail throw2 atlas");
  const atlas=new OffscreenCanvas(image.width,image.height),ctx=atlas.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,0,0);
  // Source depth 24 additive CXFORM (+255,-160,-255), keep alpha.
  for(const sid of m.tint){const [x,y,w,h]=m.cells[sid],p=ctx.getImageData(x,y,w,h);for(let i=0;i<p.data.length;i+=4)if(p.data[i+3]){p.data[i]=255;p.data[i+1]=Math.max(0,p.data[i+1]-160);p.data[i+2]=0;}ctx.putImageData(p,x,y);}
  const ox=m.outer[4]/20,oy=m.outer[5]/20,vos=Object.fromEntries(Object.entries(m.vo).map(([id,v])=>[id,f({id,...v})]));
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo:vos[v.id]}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,atlas,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
