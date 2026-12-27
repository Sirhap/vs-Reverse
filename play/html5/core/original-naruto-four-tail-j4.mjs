// Original Fourth claw: parent #1858 and independently detached #1460.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const owned=new WeakSet(),f=Object.freeze,root=new URL("../assets/naruto-four-tail-j4/",import.meta.url);
export const isOriginalNarutoFourTailJ4=p=>owned.has(p);
export async function loadOriginalNarutoFourTailJ4({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,limit,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,limit,{signal});if(await winnerDigest(b)!==pin)throw Error("Four-tail J4 source mismatch");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",5963,"5c90e834b164059396746b0fbab763286a19b2fd69ea3fee288c36c369c413cb")));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",16038,m.atlas.sha256)]));
  if(image.width!==1024||image.height!==99)throw Error("Four-tail J4 atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:"k3",...m.vo});
  const local=(v,x=0,y=0)=>f({x:x+v[4]/20,y:y+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536});
  const body=local(m.body,ox,oy),spawn=f({symbol:1460,initY:oy+m.spawn[5]/20,initX:0,end:16});
  const parent=Object.fromEntries(Object.keys(m.rows).map(n=>[n,f({body,hit:null,spawn:Number(n)===208?spawn:null})]));
  const child=Object.fromEntries(Object.entries(m.child).map(([n,v])=>[n,f({hit:v.hit?f({vo,rect:local(v.hit)}):null})]));
  signal?.throwIfAborted();
  const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?parent[n]??null:null,child:n=>owned.has(pack)&&Number.isInteger(n)?child[n]??null:null,
   sound:n=>owned.has(pack)&&n===201?audio[1433]:null,
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.rows[n],x,y,d,ox,oy);},
   drawChild(ctx,n,x,y,d){if(!pack.child(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;return drawNarutoBishaLayers(ctx,image,m.cells,m.child[n].layers,x,y,d);},
   dispose(){if(owned.delete(pack))image.close();}
  });owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
