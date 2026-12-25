import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-direction-j/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const src=await import(root+"original-stock-renji.mjs"),j=await import(root+"stock-renji-first-j.mjs"),m=await import(root+"stock-renji-direction-j.mjs");
  const j1=await src.loadOriginalRenjiFirstJ(),j23=await src.loadOriginalRenjiJ23({firstJ:j1}),pack=await src.loadOriginalRenjiDirectionJ({j23});
  const a={id:"renji",actorSymbol:696,x:300,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},opt={alive:true,grounded:true};
  const traces=[];
  for(const dir of [-1,1])for(const key of ["down","up"]){
   let s=m.enterRenjiDirectionJ(pack,{...a,facing:dir},{attack:true,[key]:true},opt),events=[],hits=[],motion=[];
   for(let i=0;i<100&&s.pose!=="idle";i++){
    const animated=i%2===1;s=m.stepRenjiDirectionJ(pack,s,{animation:animated});
    if(animated){
     if(s.soundFrame||s.qiDelta||s.shines.length||s.shake)events.push([s.frame,s.soundFrame,s.qiDelta,s.shines,s.shake]);
     const h=m.readRenjiDirectionJHitVO(pack,s);if(h)hits.push([s.frame,h]);
     if([207,215,216,224,259,267,272,273].includes(s.frame))motion.push([s.frame,s.x,s.vecX,s.steelBody,s.actionState,s.upBishaGrant,s.dashGrant]);
    }
   }
   traces.push({dir,key,events,hits,motion,final:[s.frame,s.pose,s.x],copy:m.readRenjiDirectionJHitVO(pack,{...s})});
  }
  let s=j.enterRenjiFirstJ(a,{attack:true},opt),grants=[];
  for(let i=0;i<100&&s.pose!=="idle";i++){
   if([137,143,156,162,185,193].includes(s.frame)){
    const granted=key=>!!m.enterRenjiDirectionJ(pack,s,{attack:true,[key]:true},{...opt,chain:s});
    grants.push([s.frame,granted("down"),granted("up"),!!m.enterRenjiDirectionJ(pack,s,{attack:true,up:true},{...opt,chain:{...s}})]);
   }
   // first advance to end for each denied edge, then recreate next chain below
   s=j.stepRenjiFirstJ(s,{animation:true,chainPack:j23});
  }
  for(const target of [156,162,185,193]){
   s=j.enterRenjiFirstJ(a,{attack:true},opt);
   while(s.frame!==target)s=j.stepRenjiFirstJ(s,{animation:true,chainPack:j23,input:s.frame===137||target>=185&&s.frame===156?{attack:true}:{}});
   grants.push([s.frame,...["down","up"].map(key=>!!m.enterRenjiDirectionJ(pack,s,{attack:true,[key]:true},{...opt,chain:s})),false]);
  }
  const walk={...a,pose:"walk",frame:12,vecX:8};
  const walkResults=["down","up"].map(key=>!!m.enterRenjiDirectionJ(pack,walk,{attack:true,[key]:true},opt));
  const both=m.enterRenjiDirectionJ(pack,a,{attack:true,up:true,down:true},opt).direction;
  const rejected=[m.enterRenjiDirectionJ({},a,{attack:true,up:true},opt),m.enterRenjiDirectionJ(pack,a,{attack:true,up:true},{...opt,grounded:false})];
  pack.dispose();j23.dispose();j1.dispose();return {traces,grants,walkResults,both,rejected};
 },root);
 for(const t of proof.traces){
  assert.deepEqual(t.final.slice(0,2),[1,"idle"]);assert.equal(t.copy,null);
  assert.deepEqual(t.events.map(x=>x[0]),t.key==="down"?[204,208,216]:[249,252,254,259]);
  assert.equal(t.events[0][2],10);
  if(t.key==="down"){
   assert.deepEqual(t.events.at(-1).slice(3),[[8444152,16777215],{x:0,y:3}]);
   assert.deepEqual(t.hits.map(x=>x[0]),[217,218,219,220]);
   assert.deepEqual(t.hits[0][1],{id:"kj1",power:150,hitType:5,hitx:8,hity:-2,hurtTime:0,hurtType:1,isBreakDef:true});
   assert.deepEqual(t.motion.map(x=>x.slice(2,5)),[[8*t.dir,true,11],[8*t.dir,true,11],[0,false,11],[0,false,40]]);
   assert.equal(t.final[2],300+72*t.dir);
  }else{
   assert.deepEqual(t.events.at(-1).slice(3),[[11382189],null]);
   assert.deepEqual(t.hits.map(x=>x[0]),[259,260,261,262,263,264,265,266]);
   assert.deepEqual(t.hits[0][1],{id:"kj2",power:50,hitType:1,hitx:0,hity:-7,hurtTime:450,hurtType:0,isBreakDef:false});
   assert.deepEqual(t.motion.map(x=>x.slice(4)),[[11,false,false],[11,true,true],[11,true,true],[40,false,false]]);
  }
 }
 assert.deepEqual(proof.grants,[[137,false,true,false],[143,false,false,false],[156,true,false,false],[162,false,false,false],[185,true,true,false],[193,false,false,false]]);
 assert.deepEqual(proof.walkResults,[false,true]);assert.equal(proof.both,"up");assert.deepEqual(proof.rejected,[null,null]);console.log(JSON.stringify(proof));
}finally{await browser.close();}
