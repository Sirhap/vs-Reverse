import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-ground-u.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./stock-chad-ground-u.mjs"),R=await import("./original-stock-chad.mjs"),pack=await R.loadOriginalChadGroundU(),out=[];
  for(const facing of [1,-1]){
   const a={id:"chad",actorSymbol:541,alive:true,x:500,y:570,vecY:0,facing,pose:"idle",grounded:true,active:"move",actionState:0};
   const enter=(actor,input)=>M.enterChadGroundU(pack,actor,input,{enabled:true}),begin=enter(a,{skill:true});
   if(!begin||[enter(a,{skill:true,down:true}),enter({...a,inAir:true},{skill:true}),enter({...a,actorSymbol:542},{skill:true}),enter(a,{skill:true,up:true}),enter(a,{attack:true})].some(Boolean))throw Error("invalid admission");
   let s=begin;const steel=[],shadow=[],hit=[],child=[],sounds=[],rows={};let qi=0;
   for(let i=0;i<64&&s.pose!=="idle";i++){const animation=!!(i%2);
    if(M.stepChadGroundU(pack,s,{worldRan:false,animation:true})!==s)throw Error("pause advanced");
    s=M.stepChadGroundU(pack,s,{animation});qi+=s.qiDelta;if(!animation)continue;
    if(s.steelBody)steel.push(s.frame);if(s.shadow)shadow.push(s.frame);if(s.soundFrame)sounds.push([s.frame,pack.sound(s.frame).length]);
    if(s.frame>=321&&s.frame<=327)child.push(s.childFrame);const h=M.readChadGroundUHitVO(pack,s);if(h)hit.push([s.frame,h.power,h.hurtType,h.hitx,h.hity]);rows[s.frame]=[s.x,s.vecX,s.dampingX,s.actionState];
   }
   let rejects=false;try{M.stepChadGroundU(pack,{...begin},{})}catch{rejects=true}
   out.push({facing,steel,shadow,hit,child,sounds,qi,rows,rejects});
  }
  return out;
 });
 for(const r of out){const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);assert.deepEqual(r.steel,seq(321,333));assert.deepEqual(r.shadow,seq(321,329));
  assert.deepEqual(r.hit,seq(321,328).map(f=>[f,130,1,20,0]));assert.deepEqual(r.child,[0,1,2,3,0,1,2]);assert.deepEqual(r.sounds,[[320,16128],[321,22932]]);
  assert.deepEqual(r.rows[321],[500,25*r.facing,0,11]);assert.deepEqual(r.rows[328],[500+175*r.facing,25*r.facing,2,11]);
  assert.equal(r.rows[334][3],40);assert.equal(r.rows[1][3],0);assert(r.qi===10&&r.rejects);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
