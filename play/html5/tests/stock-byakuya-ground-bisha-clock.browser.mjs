// Separate signed ground entry and original shared I continuation; world and
// real training buttons are intentionally not exercised by this source fixture.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[];
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/stock-byakuya-air-bisha.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),C=await import("./stock-byakuya-air-bisha.mjs"),J=await import("./jump-preview-state.mjs"),
   {createStockWalk}=await import("./stock-walk.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),
   [entry,shared]=await Promise.all([M.loadOriginalByakuyaGroundBishaEntry(),M.loadOriginalByakuyaAirBisha()]),rows=[];
  const check=(x,n)=>{if(!x)throw Error(n);},eq=(a,b,n)=>check(JSON.stringify(a)===JSON.stringify(b),n+":"+JSON.stringify(a));
  check(M.isOriginalByakuyaGroundBishaEntry(entry)&&!M.isOriginalByakuyaGroundBishaEntry({...entry})&&!M.isOriginalByakuyaGroundBishaEntry(shared),"source owner");
  const ctx=new OffscreenCanvas(400,300).getContext("2d",{willReadFrequently:true});
  for(const facing of [-1,1]){
   ctx.clearRect(0,0,400,300);check(entry.draw(ctx,478,200,150,facing)&&ctx.getImageData(0,0,400,300).data.some((v,i)=>i%4===3&&v),"root 478 pixels");
   const q=entry.bodyArea(478,200,150,facing),w=1319/20*22499/65536,h=810/20*87043/65536,x=200+facing*(-285/20+(facing<0?w:0)),y=150-1112/20;
   check(q&&Math.abs(q.x-x)<1e-6&&Math.abs(q.y-y)<1e-6&&Math.abs(q.width-w)<1e-6&&Math.abs(q.height-h)<1e-6,"entry exact body");
   check(!shared.draw(ctx,478,200,150,facing)&&!entry.draw(ctx,479,200,150,facing)&&!entry.attackArea(478,200,150,facing)&&!entry.sound(478),"strict ground-only source");
  }
  for(const dir of [-1,1])for(const phase of [0,1])for(const walking of [false,true]){
   let move=J.createJumpPreviewState(createStockWalk("byakuya",{x:500,y:570,facing:dir}));
   if(walking)for(let t=1;t<=8;t++)move=J.stepJumpPreview(move,{left:dir===-1,right:dir===1},{world:t,animation:t%2===phase});
   const a={...move.actor,slot:"p2",actorSymbol:640,alive:true,active:"move",move,grounded:true,inAir:false,qi:walking?100:300},
    c={mode:40,stage,worldRan:true,actionEnabled:true,animation:phase===1,tick:1},input={super:true,attack:true,skill:true},
    enter=(p=shared,root=entry,actor=a,keys=input,context=c)=>C.enterByakuyaGroundBisha(p,root,actor,keys,context);
   check(J.hasByakuyaGroundBishaGrant(move)&&!J.hasByakuyaGroundBishaGrant({...move}),"controller-owned standing/walking grant");
   for(const bad of [{qi:99.99},{actorSymbol:1054},{slot:"p1"},{active:"candidate-j"},{inAir:true},{grounded:false},{move:{...move}},{alive:false},{frame:46}])check(!enter(shared,entry,{...a,...bad}),"negative ground admission");
   check(!enter(shared,{...entry})&&!enter({...shared})&&!enter(shared,entry,a,{super:true,up:true})&&!enter(shared,entry,a,{super:true,down:true})&&
    !enter(shared,entry,a,{})&&!enter(shared,entry,a,input,{...c,paused:true})&&!enter(shared,entry,a,input,{...c,mode:22}),"ground role/input refusal");
   check(!C.enterByakuyaAirBisha(shared,a,{super:true},c),"no air I from grounded receipt");
   let jump=move;for(let t=1;t<=34;t++)jump=J.stepJumpPreview(jump,{jump:t===1},{world:move.evidence.tick+t,animation:t%2===0});
   check(jump.jumpState?.inAir&&!enter(shared,entry,{...a,...jump.actor,move:jump,grounded:false,inAir:true}),"no F478 from air");
   let s=enter();check(C.isByakuyaGroundBisha(shared,s)&&!C.isByakuyaAirBisha(shared,s)&&s.qi===a.qi-100&&s.jumpTimes===2&&s.airHitTimes===1,"distinct admission and unspent aerial budgets");
   check(s.frame===(phase===0?478:479)&&s.bodyWarm&&Math.abs(s.x-a.x-a.vecX*.5)<1e-6,"old walk velocity then source root");
   check(!C.stepByakuyaAirBisha(shared,s,c)&&!C.stepByakuyaGroundBisha(shared,{...s},c),"clock form and clones");
   const events=[...s.events],frames=new Set([s.frame]),rowsBody=new Set([s.frame]);let shot=null,spawn=0,end,slowLeft=0,slowWall=0,slowAnim=0,childFrames=new Set();
   for(let t=2;t<=240;t++){
    const slow=slowLeft>0,animation=slow?(++slowWall%3===0):t%2===phase,context={...c,tick:t,animation,worldRan:!s.casterOnly,speedPlus:slow?1/3:.5};
    if(slow){slowLeft--;if(animation)slowAnim++;}
    const next=C.stepByakuyaGroundBisha(shared,s,context);if(next===s)continue;s=next;events.push(...s.events);
    if(s.events.some(e=>e.type==="slow"))slowLeft=30;
    if(s.phase==="return-ground"){end=s;break;}
    check(!s.inAir&&s.y===570&&s.x===a.x+a.vecX*.5,"ground cast held position");
    frames.add(s.frame);if(s.bodyWarm)rowsBody.add(s.frame);
    const target={slot:"p1",alive:true,x:280+t/3,y:570};
    if(s.fireFrame===521){const actor={...a,x:s.x,y:s.y,frame:s.frame};shot=C.fireByakuyaBisha(shared,s,actor,target);spawn++;
     check(shot&&!C.fireByakuyaAirBisha(shared,s,actor,target)&&!C.fireByakuyaBisha(shared,s,actor,target),"one shared shot from ground");
    }
    if(shot){shot=C.stepByakuyaAirBishaChild(shared,shot,target,context);if(shot){check(shot.x===target.x&&shot.y===target.y,"target follow");childFrames.add(shot.frame);}}
   }
   check(end?.fromFrame===564&&end.move.actor.frame===1&&end.move.actor.pose==="idle"&&end.move.jumpState===null&&end.qi===a.qi-100,"ground F564 returns direct standing");
   eq(events.map(e=>[e.type,e.frame]),[["request",478],["sound",480],["bisha-start",480],["sound",510],["bisha-end",520],["slow",520],["sound",521],["fire",521],["shine",522],["end-act",561],["return",564]],"common source timeline");
   eq([...rowsBody],[...(phase===0?[478]:[]),479,...Array.from({length:37},(_,i)=>527+i)],"body window");
   check(frames.size===86-Number(phase===1)&&slowWall===30&&slowAnim===10&&spawn===1&&childFrames.size===37,"source counts");
   rows.push({dir,phase,walking,qi:end.qi,frames:frames.size,body:rowsBody.size,return:end.move.actor.frame});
  }
  entry.dispose();shared.dispose();check(!M.isOriginalByakuyaGroundBishaEntry(entry)&&!entry.draw(ctx,478,0,0,1),"retired");
  return rows;
 });
 assert.equal(result.length,8);
 for(const file of ["actor.png","manifest.json"]){const pat="**/stock-byakuya-ground-bisha-entry/"+file;let n=0;await p.route(pat,r=>{n++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaGroundBishaEntry())));assert(n>0);await p.unroute(pat);}
 assert.deepEqual(external,[]);console.log(JSON.stringify({rows:result,cold:2}));
}finally{await b.close();}
