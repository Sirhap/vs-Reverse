// Actual signed training-candidate controller and contact reducer; geometry fixture,
// distinct from the user-facing real title/keyboard route.
import {createRequire} from "node:module";import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
assert(["localhost","127.0.0.1"].includes(url.hostname));
try{const p=await b.newPage({serviceWorkers:"block"}),external=[];await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort()});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
const r=await p.evaluate(async()=>{
 const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs"),M=await import("./original-stock-madara.mjs");
 const entry=await loadOriginalArcadeSecondFighter({id:"madara",seat:2,training:true});if(!entry||!M.isOriginalMadaraJ2(entry.madaraJ2))throw Error("formal signed #906 candidate missing");const h=createTrainingCandidateHooks(entry),camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},c=(t,mode=40)=>({mode,stage,camera,animation:t%2===0,actionEnabled:true,tick:t,outerTick:t,speedPlus:.5});
 const v=(x,face)=>({...createLocalStockActor("ichigo",{slot:"p1",x,y:570,facing:face}),actorSymbol:642,qi:100,energy:100});
 function run(face,mode=40,permission=true){let a={...createLocalStockActor("madara",{slot:"p2",x:500,y:570,facing:face}),actorSymbol:906,qi:100,energy:100};const opponent=v(850,-face),rows=[];for(let t=1;t<=62;t++){a=h.stepActor(a,opponent,{attack:t===1||a.frame===121},{...c(t,mode),actionEnabled:permission||t===1});rows.push(a);};return rows;}
 const report=[];for(const face of [1,-1]){const rows=run(face),s=rows.find(a=>a.frame===135&&a.cachedBodyFrame===135),target=v(0,-face),body=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target),area=entry.madaraJ2.attackArea(s.frame,s.x,s.y,s.facing);
  const at=d=>v(face===1?area.x+area.width-body.left-d:area.x-body.right+d,-face),probe=(d,w={})=>h.resolveContacts(at(d),s,{...c(60),animation:true,...w}),hit=probe(.125),miss=probe(-.001),paused=probe(.125,{animation:false});
  const frames=rows.filter(a=>[121,132,134,135,136,147,149,1].includes(a.frame)).map(a=>[a.frame,a.active,a.vecX,a.qi,a.energy,a.actionState]);
  report.push({face,frames,hit:hit.contacts,health:[hit.p1.hp,hit.p2.hp],qi:[hit.p1.qi,hit.p2.qi],energy:[hit.p1.energy,hit.p2.energy],miss:miss.contacts,paused:paused.contacts});
 }
 const noMode=run(1,20).some(a=>a.frame===132),noPermission=run(1,40,false).some(a=>a.frame===132);entry.dispose();return {report,noMode,noPermission};
});
console.log(JSON.stringify(r));assert(!r.noMode&&!r.noPermission);for(const q of r.report){assert(q.frames.some(f=>f[0]===132&&f[1]==="candidate-j"&&f[2]===q.face*7));assert(q.frames.some(f=>f[0]===147&&f[5]===40));assert(q.frames.some(f=>f[0]===1&&f[1]==="move"));assert.equal(q.hit.length,1);assert.equal(q.hit[0].hitVO.id,"k2");assert.equal(q.hit[0].hitVO.power,30);assert(Math.abs(q.hit[0].hitRect.width-.125)<1e-7);assert.deepEqual(q.health,[970,1000]);assert(Math.abs(q.qi[0]-102.4)<1e-7&&Math.abs(q.qi[1]-105.1)<1e-7);assert.deepEqual(q.energy,[100,100]);assert(!q.miss.length&&!q.paused.length);}assert.deepEqual(external,[]);}finally{await b.close()}
