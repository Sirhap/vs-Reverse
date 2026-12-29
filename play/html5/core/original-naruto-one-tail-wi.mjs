// Original #1302 ground W+I F590 and the distinct aerial F591 entry share
// authored F592–638 art. Rotation and two source color transforms are exact.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-one-tail-wi/",import.meta.url);
export const isOriginalNarutoOneTailWI=p=>owned.has(p);
export async function loadOriginalNarutoOneTailWI({signal}={}){
 let image,face;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail upper super source member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8572,"6fada566abe4558625a4543aa4f8d03e2812e5003bf4d5612708b2155d78d7b5")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",360375,m.atlas.sha256)]));face=await createImageBitmap(new Blob([await read(m.face.file,"image/png",7961,m.face.sha256)]));
  if(image.width!==512||image.height!==1282||m.face.symbol!==3||face.width!==169||face.height!==120)throw Error("One-tail upper super dimensions");
  const tinted=(ids,rgb)=>{const atlas=new OffscreenCanvas(image.width,image.height),c=atlas.getContext("2d",{willReadFrequently:true});c.drawImage(image,0,0);for(const id of ids){const [x,y,w,h]=m.cells[id],p=c.getImageData(x,y,w,h);for(let i=0;i<p.data.length;i+=4)if(p.data[i+3]){p.data[i]=rgb[0];p.data[i+1]=rgb[1];p.data[i+2]=rgb[2];}c.putImageData(p,x,y);}return atlas;};
  const atlases=[image,tinted(m.red,[200,0,0]),tinted(m.white,[255,255,255])],audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"sbs",...m.vo});
  const local=([a,b,c,d,tx,ty])=>{const p=[[0,0],[1319,0],[1319,810],[0,810]].map(([x,y])=>[ox+(tx+(a*x+c*y)/65536)/20,oy+(ty+(b*x+d*y)/65536)/20]),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);const x=Math.min(...xs),y=Math.min(...ys);return f({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y});};
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:v.body?local(v.body):null,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({face,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.has(pack)&&n===607?audio[1073]:null,
   draw(c,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;for(const layer of m.rows[n].layers)drawNarutoBishaLayers(c,atlases[layer[9]],m.cells,[layer],x,y,d,ox,oy);return true;},
   dispose(){if(owned.delete(pack)){image.close();face.close();}}});owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
