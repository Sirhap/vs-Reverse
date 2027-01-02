import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,autoZoomMin:1,targetRect:{x:0,y:0,width:1000,height:600}}}),out=[];
  const M=await import("./original-stock-konan.mjs"),C=await import("./stock-konan-bisha.mjs"),D=await import("./stock-konan-up-bisha-child.mjs"),pack=e.konanUpperBisha;
  if(!M.isOriginalKonanUpperBisha(pack))throw Error("upper material missing");
  const spec=pack.attacker();out.push({asset:{symbol:spec.symbol,root:spec.rootPlacement,remove:spec.removeFrame,rotation:spec.rows[12].paint,marks:Object.entries(spec.rows).filter(([,v])=>v.hitId).map(([f,v])=>[+f,v.hitId]),audio:[pack.sound(682).length,pack.sound(684).length,pack.sound("child20").length]}});
  for(const [qi,face,dist,moving,route] of [[99,-1,36,false,"idle"],[100,-1,36,false,"idle"],[100,1,300,true,"idle"],[300,-1,300,true,"dash"],[300,1,300,false,"down-u"]]){
   let a=mk("ichigo","p1",500+face*dist,-face,0),b=mk("konan","p2",500,face,qi),pressed=false,last=null,inputTick=0,freeze=0,w=0,exclusive=0,cast=[],child=[],hits=[],cash=[],source=null;
   for(let outer=1;outer<=380;outer++){
    if(freeze>1){freeze--;continue;}w++;const c=ctx(w);
    if(b.konanBisha?.casterOnly){
     const result=advanceTrainingSasukeCutIn(e,{stage,p1:a,p2:b,outerTick:outer-1,tick:w-1},c);if(result.p1!==a||result.tick!==w-1||result.contacts.length)throw Error("exclusive world advanced");
     b=result.p2;exclusive++;
    }else{
     let input={};
     if(!pressed){
      if(route==="idle"&&w===1){input={up:true,super:true};pressed=true;}
      if(route==="dash"&&w===1)input={dash:true};
      if(route==="down-u"&&w===1)input={down:true,skill:true};
      if(route==="dash"&&b.frame===30||route==="down-u"&&b.frame===457){input={up:true,super:true};pressed=true;}
      if(pressed){inputTick=w;source=[b.frame,b.qi,b.active,b.konanDownUChildren?.length??0];}
     }else if(w<inputTick+140)input={up:true,super:true};
     a=h.stepActor(a,b,moving&&w>inputTick+10&&!b.konanBisha?.casterOnly?{[face===1?"right":"left"]:true}:{},c);b=h.stepActor(b,a,input,c);
     const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;freeze=r.freeze;
     for(const q of r.contacts)hits.push([q.id,q.sourceFrame,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y,q.detachedSymbol??null]);
    }
    if(C.ownsKonanBisha(e,b)&&b.frame!==last){cast.push([b.frame,b.qi,b.cachedBodyFrame,b.actionState,b.konanBisha.from]);if(b.frame===668)cash.push(b.qi);if(C.ownsKonanBisha(e,{...b,konanBisha:{...b.konanBisha}}))throw Error("copied cast");}
    last=b.frame;
    for(const ch of b.konanUpperBishaChildren??[]){child.push([ch.frame,ch.x,ch.y,a.x,a.y,b.frame,b.qi,b.konanDownUChildren?.length??0]);if(D.ownsKonanUpperBishaChild(pack,{...ch}))throw Error("copied child");}
    if(pressed&&w>inputTick+170&&b.active==="move"&&b.pose==="idle")break;
   }
   out.push({qi,face,dist,moving,route,source,cast,child,hits,cash,exclusive,end:[b.frame,b.qi,a.hp,b.konanUpperBishaChildren?.length??0]});
  }
  const refusals=[];
  for(const [route,wanted] of [["dash",26],["dash",36],["down-u",442],["down-u",466],["reserved",1]]){
   let a=mk("ichigo","p1",800,-1,0),b=mk("konan","p2",500,1,300),sent=false,from=null,casts=0,kind=null;
   for(let w=1;w<=165;w++){
    const c=ctx(w);let input={};
    if(w===1&&route==="dash")input={dash:true};
    if(w===1&&route==="down-u")input={skill:true,down:true};
    if(!sent&&b.frame===wanted&&(route==="reserved"||b.active==="dash"||b.active==="candidate-j")){input=route==="reserved"?{down:true,super:true}:{up:true,super:true};sent=true;from=[b.frame,b.active];}
    a=h.stepActor(a,b,{},c);b=h.stepActor(b,a,input,c);
    if(C.ownsKonanBisha(e,b)){casts++;kind=b.konanBisha.kind;break;}
    const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;
   }
   refusals.push({route,wanted,sent,from,casts,kind});
  }
  out.push({refusals});
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 const [asset,...rest]=proof,runs=rest.slice(0,-1);
 for(const r of rest.at(-1).refusals){assert(r.sent&&r.from[0]===r.wanted);if(r.route==="reserved"){assert.equal(r.casts,1,"original S+I is now the independently signed super; never upper or neutral");assert.equal(r.kind,"super");}else assert.equal(r.casts,0,JSON.stringify(r));}assert.deepEqual([asset.asset.symbol,asset.asset.remove,asset.asset.audio],[397,42,[7472,29144,21946]]);assert(asset.asset.rotation.some(r=>r[3]!==0&&r[4]!==0));
 for(const r of runs){
  const valid=r.qi>=100;
  if(!valid){assert(!r.cast.length&&!r.child.length&&!r.hits.length);assert.deepEqual(r.end,[1,99,1000,0]);continue;}
  assert(r.cast.length&&r.child.length);
  assert.deepEqual(r.cash,[r.qi-100]);assert.equal(r.exclusive,26);assert.equal(r.cast[0][4],r.route==="dash"?"瞬步":r.route==="down-u"?"招2":"idle");
  assert(r.cast.some(q=>q[0]===729&&q[3]===40)&&r.cast.some(q=>q[0]===743));assert(r.cast.filter(q=>q[0]>=667&&q[0]<682).every(q=>q[2]===null));
  assert.deepEqual([...new Set(r.child.map(q=>q[0]))],Array.from({length:40},(_,i)=>i+2));
  assert(r.child.every(q=>q[1]===q[3]&&q[2]===q[4]),"independent child must follow actual current target every world poll");
  if(r.moving)assert(new Set(r.child.map(q=>q[1])).size>1,"real moving target was not observed");
  const hits=r.hits.filter(q=>q[5]===397);assert.deepEqual(hits.map(q=>q.slice(0,2)),[["sbs",3],["sbs",7],["sbs",11],["sbs1",22]]);
  assert.equal(r.end[0],1);assert(Math.abs(r.end[1]-(r.qi-100+23.4))<1e-8);assert.equal(r.end[2],r.route==="down-u"?750:820);assert.equal(r.end[3],0);
  if(r.route==="down-u"){assert.equal(r.source[3],1);assert(r.hits.some(q=>q[0]==="zh2"&&q[5]===282));}
 }
 for(const file of ["actor.png","attacker.png","sound-283.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-konan-up-bisha/"+file+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
  const result=await bad.evaluate(async()=>{
   const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./original-stock-konan.mjs");
   const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,autoZoomMin:1,targetRect:{x:0,y:0,width:1000,height:600}}}),a=createLocalStockActor("ichigo",{slot:"p1",x:200,y:570,facing:1});
   let b={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:-1}),qi:300},noFallback=true;
   for(let w=1;w<=9;w++){b=h.stepActor(b,a,w===1?{up:true,super:true}:{},ctx(w));noFallback&&=b.qi===300&&!b.konanBisha&&!b.konanUpperBishaChildren?.length;}
   b=h.stepActor(b,a,{super:true},ctx(10));const r={upper:!!e.konanUpperBisha,normal:M.isOriginalKonanBisha(e.konanBisha),noFallback,normalCast:b.konanBisha?.kind,qi:b.qi};e.dispose();return r;
  });
  console.log(JSON.stringify({missing:file,result}));assert.deepEqual(result,{upper:false,normal:true,noFallback:true,normalCast:"normal",qi:200});await bad.close();
 }
}finally{await browser.close();}
