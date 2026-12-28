// Original #1858 maximum-energy super. Seven intermittent cbs2 source
// markers and four cbs3 markers are hit windows, never automatic damage.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
const f=Object.freeze,owned=new WeakSet(),root=new URL("../assets/naruto-four-tail-si/",import.meta.url);
export const isOriginalNarutoFourTailSI=p=>owned.has(p);
export async function loadOriginalNarutoFourTailSI({signal}={}){
 let image,face;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(file,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail SI member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",17254,"56e12f52fdddfdf86f9205d0e1a8b3bbef967f17f8ed4ef3ab1322fb889e441d")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",495476,m.atlas.sha256)]));
  face=await createImageBitmap(new Blob([await read(m.portrait.file,"image/png",59603,m.portrait.sha256)]));if(image.width!==1024||image.height!==2444||face.width!==170||face.height!==121)throw Error("Four-tail SI bounds");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,hits=f(Object.fromEntries(Object.entries(m.vo).map(([id,v])=>[id,f({id,...v})])));
  // The source marker is rotated; transform all four corners into one AABB.
  const area=v=>{if(!v)return null;const [a,b,c,d,tx,ty]=v,xx=[],yy=[];for(const x of [0,1319/20])for(const y of [0,810/20]){xx.push(ox+tx/20+(a*x+c*y)/65536);yy.push(oy+ty/20+(b*x+d*y)/65536);}
   const left=Math.min(...xx),top=Math.min(...yy);return f({x:left,y:top,width:Math.max(...xx)-left,height:Math.max(...yy)-top});};
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body:area(v.body),hit:v.hit?f({vo:hits[v.hit[0]],rect:area(v.hit.slice(1))}):null,layers:v.paint.length,hiddenChild:m.hidden.includes(+n)})]));
  signal?.throwIfAborted();
  const pack=f({face,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)?(m.frameSounds[n]??[]).map(i=>audio[i]):[],
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n].paint,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack)){image.close();face.close();}}});owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
