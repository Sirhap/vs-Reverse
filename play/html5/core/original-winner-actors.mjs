import { matchesOriginalAssetMime } from "./original-asset-mime.mjs";
// Original winner actor asset provider, separate from the #187 winner card.
export const ORIGINAL_WINNER_ACTOR_MANIFEST = "b8d090ef212a66ea42926d458ee5f507c7a1e8bbe6e834b196807ec2ccc29cab";
const actors = Object.freeze({
  ichigo: {width:122,height:2316,start:941,stop:963,child:24,
    digest:"e5f103dcb64780b0f3aa2ab0a937297bc22bd7f217dd1f42b2d85a47f5fca370"},
  naruto: {width:42,height:628,start:1198,stop:1220,child:4,
    digest:"e8fefa747e6bf42bcb09a5c5f6013b503a776a5fe618c564042889ed15552330"},
});
const base = new URL("../original-assets/winner-actors/",import.meta.url);
const good = new WeakSet();
const fail = reason => Object.freeze({state:"unavailable",reason});

export async function readWinnerAssetBytes(url, mime, max, {cache="no-store",signal}={}) {
  if (url.origin !== globalThis.location?.origin) throw new Error("asset origin");
  const reply = await fetch(url,{credentials:"omit",mode:"same-origin",redirect:"error",cache,...(signal?{signal}:{})});
  if(reply.status!==200||reply.url!==url.href||!matchesOriginalAssetMime(reply.headers.get("content-type"), mime)) throw new Error("asset route");
  const chunks=[]; let len=0;
  const reader=reply.body.getReader();
  try {
    for(;;){
      const next=await reader.read();
      if(next.done)break;
      len+=next.value.length;
      if(len>max){ await reader.cancel(); throw new Error("asset size");}
      chunks.push(next.value);
    }
  }finally{reader.releaseLock();}
  const all=new Uint8Array(len);let offset=0;
  for(const part of chunks){all.set(part,offset);offset+=part.length;}
  return all;
}
export const winnerDigest = async data => [...new Uint8Array(await crypto.subtle.digest("SHA-256",data))]
  .map(n=>n.toString(16).padStart(2,"0")).join("");

export function isVerifiedOriginalWinnerActors(pack){return good.has(pack);}
export function findOriginalWinnerActorRow(pack,id,frame,child=0){
  if(!good.has(pack)||!Object.hasOwn(actors,id))return null;
  return pack.layout.fighters[id].victory.find(r=>r.frame===frame&&r.child===child)??null;
}

export async function loadOriginalWinnerActors({expectedManifestSha256}={}){
  if(expectedManifestSha256!==ORIGINAL_WINNER_ACTOR_MANIFEST||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return fail();
  const images=Object.create(null), fighters=Object.create(null);
  try{
    const data=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",65536);
    if(await winnerDigest(data)!==expectedManifestSha256) return fail("manifest pin");
    const records=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    for(const [id,p] of Object.entries(actors)){
      const v=records[id];
      if(v.asset.path!=="winner-actors/"+id+".png"||v.asset.sha256!==p.digest||v.asset.width!==p.width||v.asset.height!==p.height) throw new Error("asset identity");
      const rows=v.layout.victory;
      if(rows.length!==p.stop-p.start+p.child)throw new Error("layout length");
      for(let i=0;i<rows.length;i++){
        const r=rows[i],offset=p.stop-p.start;
        if(r.frame!==p.start+Math.min(i,offset)||r.child!==Math.max(0,i-offset+1)||
          ![r.sx,r.sy,r.sw,r.sh].every(Number.isInteger)||r.sx<0||r.sy<0||r.sw<=0||r.sh<=0||
          r.sx+r.sw>p.width||r.sy+r.sh>p.height||![r.x,r.y,r.width,r.height].every(Number.isFinite)||
          r.width<=0||r.height<=0)throw new Error("layout row");
        Object.freeze(r);
      }
      const raw=await readWinnerAssetBytes(new URL(id+".png",base),"image/png",4*1024*1024);
      if(await winnerDigest(raw)!==p.digest)throw new Error("atlas digest");
      images[id]=await createImageBitmap(new Blob([raw],{type:"image/png"}));
      if(images[id].width!==p.width||images[id].height!==p.height)throw new Error("atlas bounds");
      fighters[id]=Object.freeze({victory:Object.freeze(rows)});
    }
    const pack=Object.freeze({state:"verified",images:Object.freeze(images),
      layout:Object.freeze({fighters:Object.freeze(fighters)})});
    good.add(pack);
    return pack;
  }catch(error){
    for(const image of Object.values(images))image.close();
    return fail(error?.message);
  }
}
