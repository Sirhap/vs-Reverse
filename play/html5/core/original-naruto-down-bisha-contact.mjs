// FighterMC.getBounds(_fighterDisplay) includes the outer #737 placement.
// FighterAttacker.getBounds(_mainMc) does not include the caster's placement.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const url=new URL("../assets/naruto-down-bisha/contact.json",import.meta.url),pin="ebad7520a2a1d5ab9e42651710b60d29f4bca330f2a0dcbca5201a80abb0f59f";
const f=Object.freeze,owners=new WeakSet(),identity=[65536,0,0,65536,0,0];
function mapped([a,b,c,d,x,y],u,v){return [(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];}
function bounds([left,right,top,bottom],m,outer){
 const xs=[],ys=[];for(const x of [left,right])for(const y of [top,bottom]){
  const [u,v]=mapped(outer,...mapped(m,x/20,y/20));xs.push(u);ys.push(v);
 }
 const x=Math.min(...xs),y=Math.min(...ys);
 return f({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y});
}
export const isOriginalNarutoDownBishaContact=p=>owners.has(p);
export async function loadOriginalNarutoDownBishaContact({signal}={}){
 if(signal?.aborted||url.origin!==globalThis.location?.origin)return null;
 try{
  const bytes=await readWinnerAssetBytes(url,"application/json",1600,{signal});
  if(await winnerDigest(bytes)!==pin||signal?.aborted)return null;
  const m=JSON.parse(new TextDecoder().decode(bytes)),table=new Map();
  for(const [symbol,id,lo,hi,matrix] of m.intervals){
   const action=f({id,...m.hits[id]}),hit=f({vo:action,rect:bounds(m.shape,matrix,symbol===737?m.outer:identity)});
   const rows=table.get(symbol)??new Map();for(let n=lo;n<=hi;n++)rows.set(n,hit);table.set(symbol,rows);
  }
  const body=new Map(m.body.map(([n,matrix])=>[n,bounds(m.shape,matrix,m.outer)]));
  const pack=f({body:n=>owners.has(pack)?body.get(n)??null:null,qi:m.qi,childSymbol:m.child,autoRemove:m.autoRemove,
   hit:(symbol,n)=>owners.has(pack)?table.get(symbol)?.get(n)??null:null,
   contact(symbol,n,attacker,body){const src=pack.hit(symbol,n),rect=src&&stockSecondJIntersection(stockSecondJWorldRect(src.rect,attacker),body);return rect?f({vo:src.vo,rect}):null;},
   dispose(){owners.delete(pack);}
  });owners.add(pack);return pack;
 }catch{return null;}
}
