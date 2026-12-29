import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
const out=await p.evaluate(async()=>{const M=await import("./original-stock-kenpachi.mjs"),K=await import("./stock-kenpachi-super.mjs"),e={kenpachiSuperOpen:await M.loadOriginalKenpachiSuper("super-opening"),kenpachiSuperHit:await M.loadOriginalKenpachiSuper("super-hit")},results=[];
 for(const facing of [-1,1])for(const route of ["miss","clone","old-cast","hit"]){const a={id:"kenpachi",actorSymbol:503,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",actionState:0,frame:1,pose:"idle",x:500,y:570,qi:300,facing},input={down:true,super:true},enter=()=>K.enterKenpachiSuper(e,a,input);
  if(K.enterKenpachiSuper(e,{...a,qi:299.9},input)||K.enterKenpachiSuper(e,{...a,pose:"walk"},input)||K.enterKenpachiSuper(e,a,{super:true,up:true})||K.enterKenpachiSuper(e,{...a,actorSymbol:270},input))throw Error("invalid super");
  let s=enter(),other=enter(),receipt=null,labels={},starts=[],timing=[],lastFrame=0;for(let i=0;s.phase!=="idle"&&i<260;i++){
    const step=(q,r)=>K.stepKenpachiSuper(e,q,{currentHurtSample:r,animation:true,worldRan:!q.casterOnly});
    if(K.stepKenpachiSuper(e,s,{animation:true,paused:true})!==s)throw Error("pause");
    if(s.frame===808){const src=route==="old-cast"?other:s,p=e.kenpachiSuperOpen,r=p.attackArea(src.frame,src.x,src.y,facing),h=K.sampleKenpachiSuper(e,src,src,r);if(!h||K.sampleKenpachiSuper(e,src,src,{...r,x:1e5}))throw Error("geometry");receipt=route==="hit"||route==="old-cast"?h:route==="clone"?{...h}:null;}
    lastFrame=s.frame;const before=s;s=step(s,receipt);if(other.phase!=="idle")other=step(other,null);if(before.casterOnly&&(before.x!==s.x||before.y!==s.y))throw Error("world moved");
    const f=s.frame;if(s.cutInStart||s.cutInEnd||[805,819,830,831,832,837,870,876,892,913,984,999,1012].includes(f))timing.push([f,s.steelBody,s.isSuperSteelBody,s.shadow,s.casterOnly,s.vecX,s.dampingX,s.shine,s.childTick]);
    if(s.cues.length)starts.push([f,...s.cues]);const pack=s.group==="super-opening"?e.kenpachiSuperOpen:e.kenpachiSuperHit,r=pack.attackArea(f,s.x,s.y,facing);if(r){const sample=K.sampleKenpachiSuper(e,s,s,r);if(!sample)throw Error("missing actual marker");labels[sample.hitVO.id]=[sample.hitVO.power,sample.hitVO.hitType,sample.hitVO.isBreakDef];}
  }if(s.phase!=="idle"||s.isSuperSteelBody||s.shadow||s.steelBody)throw Error("exit");results.push({facing,route,labels,starts,timing,lastFrame});
 }return results;});
for(const o of out){const t=f=>o.timing.find(s=>s[0]===f);assert(t(760)[4]&&!t(804)[4]);assert.deepEqual(t(805).slice(1,7),[true,true,true,false,20*o.facing,1]);if(o.route!=="hit"){assert.equal(o.lastFrame,827);assert.deepEqual(Object.keys(o.labels),["cbs1"]);assert(!t(830));continue;}
 assert.equal(o.lastFrame,1017);assert.equal(t(831)[2],false);assert.equal(t(832)[5],5*o.facing);assert.equal(t(837)[5],3*o.facing);assert.equal(t(870)[6],.5);assert.equal(t(913)[3],false);assert.equal(t(984)[7],16776960);assert.equal(t(1012)[8],28);assert.deepEqual(o.labels,{cbs1:[40,6,false],cbs2:[20,1,false],cbs3:[40,6,false],cbs4:[10,1,true],cbs5:[20,2,false],cbs:[60,7,false]});assert(o.starts.some(x=>x.join()==="984,984,9841"));}
console.log(JSON.stringify(out.map(({facing,route,lastFrame,labels})=>({facing,route,lastFrame,labels:Object.keys(labels)}))));
}finally{await b.close();}
