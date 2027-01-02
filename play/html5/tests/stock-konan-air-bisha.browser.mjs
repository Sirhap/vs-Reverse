import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./original-stock-konan.mjs"),D=await import("./stock-konan-diving-bisha.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,autoZoomMin:1,targetRect:{x:0,y:0,width:1000,height:600}}}),out=[];
  const pack=e.konanAirBisha;if(!M.isOriginalKonanAirBisha(pack))throw Error("missing signed air bisha");
  out.push({asset:{audio:["750a","750b",768,898].map(f=>pack.sound(f).length),frame888:pack.row(888),frame899:pack.row(899)}});
  for(const [qi,face,dist,route] of [[99,-1,35,"direct"],[100,-1,35,"direct"],[100,1,80,"direct"],[100,1,300,"direct"],[300,-1,75,"high"],[300,1,75,"high"],[300,1,150,"roof-high"],[300,-1,150,"roof-high"],[100,-1,35,"air-j"],[100,1,170,"air-j"]]){
   const start=route==="roof-high"?(face===1?250:750):500;
   let a=mk("ichigo","p1",start+face*dist,-face,0),b=mk("konan","p2",start,face,qi),roofReady=route!=="roof-high",roofY=null,launched=false,sent=false,second=false,j=false,from=null,minY=570,freeze=0,w=0,exclusive=0,rows=[],hits=[];
   for(let outer=1;outer<=550;outer++){
    if(freeze>1){freeze--;continue;}w++;const c=ctx(w);
    if(b.konanBisha?.casterOnly){const r=advanceTrainingSasukeCutIn(e,{stage,p1:a,p2:b,outerTick:outer-1,tick:w-1},c);if(r.p1!==a||r.tick!==w-1||r.contacts.length)throw Error("exclusive world advanced");b=r.p2;exclusive++;}
    else{
     let input={};if(w===1)input.jump=true;
     if(!roofReady&&w>1&&b.pose==="idle"&&b.y<570){roofReady=true;roofY=b.y;input.jump=true;launched=true;}
     if((route==="high"||route==="roof-high")&&roofReady&&!second&&b.frame===63&&b.vecY>=0&&b.move?.jumpState?.jumpGranted){input.jump=true;second=true;}
     if(!sent){
      if((route==="high"||route==="roof-high")&&second&&[63,68].includes(b.frame)&&b.vecY>=0&&b.move?.jumpState?.jumpTimes===0&&b.y<330||route==="direct"&&b.frame===58&&b.inAir){input.super=true;sent=true;}
      if(route==="air-j"&&!j&&b.frame===63&&b.inAir){input.attack=true;j=true;}
      if(route==="air-j"&&b.frame===102&&b.konanAirJ?.skillGrant){input.super=true;sent=true;}
      if(sent)from=[b.frame,b.qi,b.x,b.y,b.move?.jumpState?.jumpTimes,b.konanAirJ?.airHitTimes,b.inAir];
     }
     a=h.stepActor(a,b,{},c);b=h.stepActor(b,a,input,c);const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;freeze=r.freeze;
     for(const q of r.contacts)hits.push([q.id,q.sourceFrame,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y]);
    }
    minY=Math.min(minY,b.y);if(D.ownsKonanDiveBisha(e,b)){const s=b.konanBisha;if(D.ownsKonanDiveBisha(e,{...b,konanBisha:{...s}}))throw Error("copied cast");rows.push([b.frame,b.x,b.y,b.inAir,b.vecX,b.vecY,b.qi,b.cachedBodyFrame,s.jumpTimes,s.airHitTimes,s.from,s.tailEvent,s.childTick,b.actionState]);}
    if(sent&&w>150&&b.active==="move"&&b.pose==="idle")break;
   }
   out.push({route,face,dist,qi,from,roofY,minY,exclusive,rows,hits,end:[b.frame,b.x,b.y,b.qi,a.hp,b.jumpTimes,b.airHitTimes]});
  }
  const refusals=[];
  for(const [route,wanted,qi] of [["air-j",90,300],["air-j",108,300],["air-j",102,99],["air-j-u",102,300],["air-u",124,300]]){
   let a=mk("ichigo","p1",800,-1,0),b=mk("konan","p2",500,1,qi),started=false,sent=false,casts=0,from=null,u=false;
   for(let w=1;w<=250;w++){
    const c=ctx(w);let input={};if(w===1)input.jump=true;
    if(!started&&b.frame===63&&b.inAir){input=route==="air-u"?{skill:true}:{attack:true};started=true;}
    if(!sent&&b.frame===wanted){input=route==="air-j-u"?{skill:true,super:true}:{super:true};sent=true;from=[b.frame,b.active,b.qi];}
    a=h.stepActor(a,b,{},c);b=h.stepActor(b,a,input,c);if(b.active==="konan-air-u")u=true;
    if(D.ownsKonanDiveBisha(e,b)){casts++;break;}
    const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;
   }
   refusals.push({route,wanted,qi,from,sent,casts,u,endQi:b.qi});
  }
  out.push({refusals});
  const counters=[];
  for(const [distance,facing,when] of [[22,-1,751],[22,1,751],[35,-1,751],[35,1,751],[28,-1,767]]){
   let a=mk("ichigo","p1",500+distance,-1,0),b=mk("konan","p2",500,facing,300),sent=false,j=false,from=null,freeze=0,w=0,hits=[],hurt=null,old=null;
   for(let outer=1;outer<=260;outer++){
    if(freeze>1){freeze--;continue;}w++;const c=ctx(w);
    if(b.konanBisha?.casterOnly){b=advanceTrainingSasukeCutIn(e,{stage,p1:a,p2:b,outerTick:outer-1,tick:w-1},c).p2;continue;}
    let input=w===1?{jump:true}:{};if(!sent&&b.frame===58&&b.inAir){input={super:true};sent=true;}
    let attack={};if(!j&&b.frame===when&&D.ownsKonanDiveBisha(e,b)){attack.attack=true;j=true;from=[b.frame,b.x,b.y,a.x,a.y];}
    a=h.stepActor(a,b,attack,c);b=h.stepActor(b,a,input,c);const m=h.pushBodies(a,b,c);old=m.p2;const r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;freeze=r.freeze;
    for(const q of r.contacts)hits.push([q.attacker,q.id,q.sourceFrame,q.hpAfter]);
    if(b.konanAirDashHurt&&!hurt){hurt={...b.konanAirDashHurt,frame:b.frame,hp:b.hp,retired:!D.ownsKonanDiveBisha(e,old),noCast:!b.konanBisha};}
   }
   counters.push({distance,facing,when,from,hits,hurt,end:[b.active,b.frame,b.hp,b.qi]});
  }
  out.at(-1).counters=counters;
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 const [asset,...rest]=proof, runs=rest.slice(0,-1);
 for(const counter of rest.at(-1).counters){assert(counter.from);if(counter.when===751){assert.deepEqual(counter.hits,[["p2","cbs",888,750],["p1","k1",131,960]]);assert(counter.hurt&&counter.hurt.from==="air-bisha"&&counter.hurt.fromFrame===888&&counter.hurt.hp===960&&counter.hurt.retired&&counter.hurt.noCast&&counter.end[0]==="move");assert.deepEqual([counter.hurt.jumpTimes,counter.hurt.airHitTimes],[1,0]);}else{assert.deepEqual(counter.hits,[["p2","cbs",888,750]]);assert.equal(counter.hurt,null);}}
 for(const r of rest.at(-1).refusals){assert(r.sent&&r.from[0]===r.wanted);assert.equal(r.casts,0,JSON.stringify(r));assert.equal(r.endQi,r.qi);if(r.route==="air-j-u")assert(r.u);}assert.deepEqual(asset.asset.audio,[10939,30288,7472,33264]);assert.equal(asset.asset.frame888.paint[1].at(-1),"screen");assert.equal(asset.asset.frame888.hitId,"cbs");assert.equal(asset.asset.frame899.hitId,"cbs");
 for(const r of runs){
  assert(r.from,JSON.stringify({route:r.route,face:r.face,dist:r.dist}));
  if(r.qi<100){assert(!r.rows.length&&!r.hits.length);assert.equal(r.end[3],99);continue;}
  assert(r.rows.length>25);assert.equal(r.exclusive,30);assert.equal(r.rows[0][6],r.from[1]-100);assert(r.rows.filter(x=>x[0]<888).every(x=>x[7]===null&&x[9]===0));
  assert(r.rows.some(x=>x[0]===888&&x[4]===15*r.face&&x[5]===25));assert(!r.rows.some(x=>x[0]===770||x[0]===896));
  assert(r.rows.some(x=>x[0]===897&&!x[3]&&x[4]===0&&x[5]===0&&x[8]===2&&x[9]===1));if(r.route==="high"||r.route==="roof-high"){const stop=r.rows.filter(x=>x[0]===895);assert(stop.length&&stop.some(x=>x[11]==="stop")&&stop.every(x=>x[4]===15*r.face&&x[5]===25));if(r.route==="roof-high"){assert(r.roofY<570);assert(stop.length>=3&&stop.at(-1)[2]>stop[0][2]&&stop.at(-1)[12]>stop[0][12]);}}
  assert(r.rows.some(x=>x[0]===904&&x[13]===40));assert.equal(r.end[0],1);assert.equal(r.end[2],570);
  const expected=r.route==="roof-high"?895:r.route==="high"?894:r.dist===80?899:r.dist===35?888:null;
  assert.deepEqual(r.hits.filter(x=>x[0]==="cbs"),expected===null?[]:[["cbs",expected,750,10*r.face,10]]);assert.equal(r.end[3],r.from[1]-100);assert.equal(r.rows[0][8],r.route==="direct"?1:0);
 }
 for(const file of ["actor.png","bsface2.png","sound-476.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-konan-air-bisha/"+file+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
  const result=await bad.evaluate(async()=>{
   const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./original-stock-konan.mjs");
   const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,autoZoomMin:1,targetRect:{x:0,y:0,width:1000,height:600}}}),a=createLocalStockActor("ichigo",{slot:"p1",x:200,y:570,facing:1});
   let b={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:-1}),qi:300},noFallback=true,sent=false,done=0;
   for(let w=1;w<=200;w++){let input=w===1?{jump:true}:{};if(!sent&&b.frame===58&&b.inAir){input={super:true};sent=true;}b=h.stepActor(b,a,input,ctx(w));noFallback&&=b.qi===300&&!b.konanBisha;if(sent&&b.pose==="idle"){done=w;break;}}
   b=h.stepActor(b,a,{super:true},ctx(done+1));const r={air:!!e.konanAirBisha,normal:M.isOriginalKonanBisha(e.konanBisha),sent,noFallback,normalCast:b.konanBisha?.kind,qi:b.qi};e.dispose();return r;
  });
  console.log(JSON.stringify({missing:file,result}));assert.deepEqual(result,{air:false,normal:true,sent:true,noFallback:true,normalCast:"normal",qi:200});await bad.close();
 }
}finally{await browser.close();}
