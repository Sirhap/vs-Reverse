import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-kenpachi.mjs"),K=await import("./stock-kenpachi-ground-bisha.mjs"),out=[];
  for(const u of [false,true])for(const face of [-1,1]){
   const g=u?"upper-bisha":"neutral-bisha",pack=await M.loadOriginalKenpachiBisha(g);
   const a={id:"kenpachi",actorSymbol:503,slot:"p2",alive:true,grounded:true,inAir:false,qi:100,facing:face,x:450,y:570,active:"move",actionState:0,frame:1,pose:"idle"},i={super:true,up:u},enter=(x,y)=>K.enterKenpachiGroundBisha(pack,x,y),t={x:500,y:570};
   for(const [changes,inputs] of [[{qi:99},i],[{actorSymbol:642},i],[{slot:"p1"},i],[{inAir:true},i],[{}, {super:true,down:true,up:u}],[{}, {super:true,up:!u}],[{active:"kenpachi-ground",kenpachiGround:{frame:1,group:"up-j"}},i]])if(enter({...a,...changes},inputs))throw Error("invalid entry");
   let s=enter(a,i);if(!s||s.qiDelta!==-100||K.isKenpachiGroundBishaClock(pack,{...s}))throw Error("owner");
   const events=[],found={},cuts=[];for(let n=0;s.phase==="cast"&&n<120;n++){
    if(K.stepKenpachiGroundBisha(pack,s,{paused:true,animation:true})!==s)throw Error("pause");
    if(!s.casterOnly&&K.stepKenpachiGroundBisha(pack,s,{worldRan:false,animation:true})!==s)throw Error("held");
    const old=s;s=K.stepKenpachiGroundBisha(pack,s,{animation:true,worldRan:!old.casterOnly,target:t});
    if(old.casterOnly&&(s.x!==old.x||s.y!==old.y))throw Error("stopped world moved");
    const f=s.frame;if(s.cutInStart||s.cutInEnd)cuts.push([f,s.casterOnly]);if(s.steelBody||s.dust||s.shine!==null||s.cues.length||f===611||f===667||f===668||f===720)events.push([f,s.x,s.y,s.facing,s.vecX,s.vecY,s.dampingX,s.steelBody,s.dust,s.shine,s.cues]);
    const area=pack.attackArea(f,s.x,s.y,face);if(area){const v=K.sampleKenpachiGroundBisha(pack,s,s,area);if(!v||K.sampleKenpachiGroundBisha(pack,s,s,{...area,x:1e4}))throw Error("real geometry");
     (found[v.hitVO.id]??=[]).push([f,v.hitVO.power,v.hitVO.hitType,v.hitVO.isBreakDef]);}
   }if(s.phase!=="idle"&&s.phase!=="fall")throw Error("no end");
   pack.dispose();out.push({u,face,events,found,cuts,exit:s.phase});
  }return out;});
 for(const z of r){const {u,face,events,found,cuts}=z,by=f=>events.find(e=>e[0]===f);
  assert.deepEqual(cuts,u?[[647,true],[663,false]]:[[587,true],[606,false]]);
  if(u){assert.equal(by(665)[8],true);assert.deepEqual(by(667).slice(1,4),[500-50*face,600,face]);assert.deepEqual(by(668).slice(4,6),[2*face,-2]);assert.equal(by(720)[6],.2);assert.deepEqual(by(727).slice(9),[16776960,[727,7271]]);assert.deepEqual(found.sbs1.map(v=>v[0]),Array.from({length:46},(_,i)=>673+i));assert.deepEqual(found.sbs.at(-1),[732,40,5,false]);}
  else{assert.deepEqual(events.filter(e=>e[7]).map(e=>e[0]),[607,608,609]);assert.equal(by(610)[9],16776960);assert.deepEqual(by(608)[10],[608,6081]);assert.deepEqual(by(611).slice(4,7),[10*face,0,1]);assert.deepEqual(found.bs1[0],[610,100,6,false]);assert.deepEqual(found.bs.at(-1),[619,100,5,true]);}}
 console.log(JSON.stringify(r.map(({u,face,cuts,found,exit})=>({u,face,cuts,intervals:Object.entries(found).map(([id,x])=>[id,x[0],x.at(-1)]),exit}))));
}finally{await b.close();}
