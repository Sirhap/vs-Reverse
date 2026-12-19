import {readWinnerAssetBytes as readBytes,winnerDigest as digest} from "./original-winner-actors.mjs";
export const TRANSITION_PIN="bb0e7aa30e41c63f28725859674348b421cb107fd5b86812cf21f56c7517c389";
const base=new URL("../original-assets/settlement-transition/",import.meta.url);
const definitions={
  incoming:{start:10,sha:"d2e7da6a4480d288cc369fa642e92891d7c4bc136fdec429208eda8a40558bed"},
  outgoing:{start:45,sha:"915f250e92378213dcb671964e59855753c6047bf7b21249ee1c8f9e96fb404f"},
};
const owned=new WeakSet(), fail=()=>Object.freeze({state:"unavailable"});
export function isVerifiedStockSettlementTransition(value){return owned.has(value);}
export function findStockSettlementTransition(pack,direction,frame){
  if(!owned.has(pack)||!Object.hasOwn(definitions,direction))return null;
  return pack.rows[direction][frame-definitions[direction].start]??null;
}
export async function loadStockSettlementTransition(expectedManifestSha256){
  if(expectedManifestSha256!==TRANSITION_PIN||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return fail();
  const images=Object.create(null), rows=Object.create(null);
  try{
    const read=(path,mime,bytes)=>readBytes(new URL(path,base),mime,bytes);
    const raw=await read("manifest.json","application/json",32000);
    if(await digest(raw)!==TRANSITION_PIN)return fail();
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(data.schema!=="bvn33-stock-settlement-transition/v1"||data.view.width!==800||data.view.height!==600)return fail();
    for(const [id,p] of Object.entries(definitions)){
      const art=data.assets[id], layout=data.layout[id];
      if(art.path!==id+".png"||art.sha256!==p.sha||art.width!==4006||art.height!==1804||layout.length!==17)return fail();
      for(const [ix,row] of layout.entries()){
        if(row.frame!==p.start+ix||Boolean(row.blank)!==(row.frame===61))return fail();
        if(!row.blank&&(![row.x,row.y,row.width,row.height,row.sx,row.sy,row.sw,row.sh].every(Number.isInteger)||
          row.width<=0||row.height<=0||row.x<0||row.y<0||row.x+row.width>800||row.y+row.height>600||
          row.width!==row.sw||row.height!==row.sh||row.sx<0||row.sy<0||row.sx+row.sw>4006||row.sy+row.sh>1804))return fail();
        Object.freeze(row);
      }
      const png=await read(id+".png","image/png",2000000);
      if(await digest(png)!==p.sha)throw new Error("source transition atlas changed");
      images[id]=await createImageBitmap(new Blob([png],{type:"image/png"}));
      if(images[id].width!==4006||images[id].height!==1804)throw new Error("unexpected atlas dimensions");
      rows[id]=Object.freeze(layout);
    }
    const pack=Object.freeze({state:"verified",images:Object.freeze(images),rows:Object.freeze(rows)});
    owned.add(pack);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return fail();
  }
}
