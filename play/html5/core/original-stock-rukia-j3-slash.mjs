import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

// These offline source-derived composites preserve the original visible
// actor/slash display-list order and authored affine/CxForm at F211–215.
const base=new URL("../original-assets/stock-rukia-third-j-proof/",import.meta.url);
const pin="cd3c4618344c5624427e495088e3051a0873af91741d4b37491a787b468ca3bf";
export async function loadOriginalStockRukiaJ3Slash(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const cells=new Map();
  const dispose=()=>{for(const row of cells.values())row.image.close();cells.clear();};
  try{
    const m=await readWinnerAssetBytes(new URL("proof.json",base),"application/json",24576);
    if(await winnerDigest(m)!==pin)return null;
    const p=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(m));
    if(p.size?.[0]!==304||p.size?.[1]!==323||p.actorOrigin?.[0]!==163.9||p.actorOrigin?.[1]!==175.5||p.frames?.length!==5)return null;
    for(const [i,entry] of p.frames.entries()){
      const f=211+i,r=entry.composite;
      if(entry.frame!==f||r.name!=="composite-"+f+".png"||r.x!==-163.9||r.y!==-175.5)throw new Error("Invalid original J3 slash registration");
      const bytes=await readWinnerAssetBytes(new URL(r.name,base),"image/png",240000);
      if(await winnerDigest(bytes)!==r.sha256)throw new Error("Invalid original J3 slash digest");
      const image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(image.width!==304||image.height!==323){image.close();throw new Error("Invalid J3 composite dimensions");}
      cells.set(f,Object.freeze({image,sx:0,sy:0,sw:304,sh:323,x:r.x,y:r.y,width:304,height:323}));
    }
    return Object.freeze({manifest:pin,find:frame=>cells.get(frame),dispose});
  }catch{dispose();return null;}
}
