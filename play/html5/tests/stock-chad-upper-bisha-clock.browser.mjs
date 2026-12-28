import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-chad-upper-bisha.mjs",url).href);
 const a=await p.evaluate(async()=>{const {loadOriginalChadUpperBisha}=await import("./original-stock-chad.mjs"),m=await import("./stock-chad-upper-bisha.mjs"),p=await loadOriginalChadUpperBisha(),all=[];
 for(const facing of [-1,1]){const a={id:"chad",actorSymbol:541,slot:"p2",alive:true,grounded:true,inAir:false,x:500,y:570,facing,qi:100,active:"move",pose:"idle",actionState:0},i={super:true,up:true};
  let s=m.enterChadUpperBisha(p,a,i),cues=[],hits=[],freeze=0; if(m.enterChadUpperBisha(p,{...a,qi:99},i)||m.enterChadUpperBisha(p,a,{super:true})||m.isChadUpperBishaClock(p,{...s}))throw Error("invalid gate");
  for(let n=0;n<160&&s.pose!=="idle";n++){if(s.casterOnly)freeze++;s=m.stepChadUpperBisha(p,s,{animation:n%2===1,worldRan:!s.casterOnly});cues.push(...s.cues);if(n%2===1){const box=p.attackArea(s.frame,a.x,a.y,facing),h=box&&m.sampleChadUpperBisha(p,s,{...a,frame:s.frame},box);if(h)hits.push([s.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hity,h.hitVO.hurtType]);}}
  all.push({facing,freeze,cues,hits,frame:s.frame,qi:s.qi});
 }return all;});
 for(const x of a){assert.equal(x.freeze,32);assert.deepEqual(x.cues,[643,649,653,657]);assert.deepEqual(x.hits,[[649,"sbs1",100,-10,0],[650,"sbs1",100,-10,0],[653,"sbs1",100,-10,0],[654,"sbs1",100,-10,0],[657,"sbs",120,-10,1],[658,"sbs",120,-10,1]]);assert.equal(x.frame,1);assert.equal(x.qi,0);}console.log(JSON.stringify(a));
}finally{await b.close()}
