// Original #1302 down U F366–385, expanding four source collision rectangles.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-down-u/",import.meta.url);
export const isOriginalNarutoOneTailDownU=p=>owned.has(p);
export async function loadOriginalNarutoOneTailDownU({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail down U member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4271,"acec32992ef75694df2861f3567a987e4130ebf40427bdb633ac4b4c59a4a3b1")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",326797,m.atlas.sha256)]));if(image.width!==512||image.height!==937)throw Error("One-tail down U atlas");
  const atlas=new OffscreenCanvas(image.width,image.height),ctx=atlas.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,0,0);
  // SWF's source RGB multipliers are zero, red add 200, alpha154/256.
  for(const id of m.tints){const [x,y,w,h]=m.cells[id],px=ctx.getImageData(x,y,w,h);for(let i=0;i<px.data.length;i+=4)if(px.data[i+3]){px.data[i]=200;px.data[i+1]=px.data[i+2]=0;}ctx.putImageData(px,x,y);}
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"zh2",...m.vo});
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)?n===370?audio[84]:n===372?audio[296]:null:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(c,atlas,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
