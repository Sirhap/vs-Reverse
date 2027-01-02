import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs"),M=await import("./original-stock-konan.mjs"),D=await import("./stock-konan-diving-bisha.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),camera=createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera}),out=[];
  const pack=e.konanSuperBisha;if(!M.isOriginalKonanSuperBisha(pack))throw Error("missing signed super bisha");
  out.push({asset:{audio:[796,824,887].map(f=>pack.sound(f).length),rows:[787,825,826,830,833,882,883,887].map(f=>pack.row(f)),flash:e.konanSuperFlash.audio.length}});
  for(const [route,wanted,qi,face,dist] of [["stand",1,299,-1,35],["stand",1,300,-1,35],["stand",1,300,1,55],["stand",1,300,1,300],["walk",10,300,-1,200],["dash",30,300,-1,100],["dash",26,300,-1,100],["dash",36,300,-1,100],["j2",199,300,-1,60],["j2",190,300,-1,60],["j2",207,300,-1,60],["downj",277,300,1,65],["downj",270,300,1,65],["downj",282,300,1,65]]){
   let a=mk("ichigo","p1",500+face*dist,-face,0),b=mk("konan","p2",500,face,qi),sent=false,chain=false,from=null,freeze=0,w=0,exclusive=0,rows=[],hits=[],actualCamera=camera;
   for(let outer=1;outer<=650;outer++){
    if(freeze>1){freeze--;continue;}w++;const c={...ctx(w),camera:actualCamera};
    if(b.konanBisha?.casterOnly){const r=advanceTrainingSasukeCutIn(e,{stage,p1:a,p2:b,outerTick:outer-1,tick:w-1,camera:actualCamera},c);if(r.p1!==a||r.tick!==w-1||r.contacts.length)throw Error("exclusive world advanced");b=r.p2;exclusive++;actualCamera=r.camera;}
    else{
     let input={};
     if(route==="walk"&&w<50)input[face===1?"right":"left"]=true;
     if(!sent){
      if(w===1&&route==="dash")input.dash=true;
      if(w===1&&route==="j2")input.attack=true;
      if(w===1&&route==="downj")input={down:true,attack:true};
      if(route==="j2"&&!chain&&b.frame===169){input.attack=true;chain=true;}
      if(b.frame===wanted){input={...input,down:true,super:true};sent=true;from=[b.frame,b.active,b.qi,b.x,b.y];}
     }
     a=h.stepActor(a,b,{},c);b=h.stepActor(b,a,input,c);const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;freeze=r.freeze;
     for(const q of r.contacts)hits.push([q.id,q.sourceFrame,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y,w]);
    }
    if(D.ownsKonanDiveBisha(e,b)){const s=b.konanBisha;if(D.ownsKonanDiveBisha(e,{...b,konanBisha:{...s}}))throw Error("copied cast");rows.push([b.frame,b.x,b.y,b.inAir,b.vecX,b.vecY,b.qi,b.cachedBodyFrame,s.jumpTimes,s.airHitTimes,s.from,s.tailEvent,s.childTick,b.actionState,s.isApplyG,actualCamera.zoom]);}
    if(sent&&w>150&&b.active==="move"&&b.pose==="idle")break;
   }
   out.push({route,wanted,face,dist,qi,from,exclusive,rows,hits,end:[b.frame,b.x,b.y,b.qi,a.hp,b.jumpTimes,b.airHitTimes]});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof[0].asset.audio,[16699,30288,10939]);assert.equal(proof[0].asset.flash,29952);
 for(const r of proof.slice(1)){
  assert(r.from,JSON.stringify({route:r.route,wanted:r.wanted}));
  const legal=r.qi===300&&(r.route==="stand"||r.route==="dash"&&r.wanted===30||r.route==="j2"&&r.wanted===199||r.route==="downj"&&r.wanted===277);
  if(!legal){assert(!r.rows.length,JSON.stringify({route:r.route,wanted:r.wanted,first:r.rows[0]}));continue;}
  assert(r.rows.length>100);assert.equal(r.exclusive,68);assert.equal(r.rows[0][6],0);
  assert(r.rows.filter(x=>x[0]<826).every(x=>x[7]===null));
  assert(r.rows.some(x=>x[0]===824&&x[5]===-20&&x[14]===false));
  assert(r.rows.filter(x=>x[0]>=790&&x[0]<823).every(x=>x[15]===3.5));
  assert(r.rows.some(x=>x[0]===882&&x[2]<460&&x[5]===0&&x[14]===false));
  assert(r.rows.some(x=>x[0]===888&&x[4]===15*r.face&&x[5]===25&&x[13]===13&&x[14]===false));
  assert(r.rows.some(x=>x[0]===897&&!x[3]&&x[4]===0&&x[5]===0&&x[8]===2&&x[9]===1&&x[13]===13&&x[14]===true));
  assert(r.rows.some(x=>x[0]===904&&x[13]===40));assert.equal(r.end[0],1);assert.equal(r.end[2],570);
  assert.equal(r.end[3],0);
  const hits=r.hits.filter(x=>x[0]==="cbs1");for(let i=0;i<hits.length;i++){assert(hits[i][1]>=826&&hits[i][1]<=882);if(i)assert(hits[i][5]-hits[i-1][5]>=8);}
  if(r.route==="stand"){if(r.dist===300)assert.equal(r.hits.length,0);else{assert.deepEqual(hits.map(h=>h[1]),Array.from({length:15},(_,i)=>826+i*4));assert.deepEqual(r.hits.at(-1).slice(0,5),["cbs",892,450,10*r.face,10]);}}
 }
 for(const path of ["stock-konan-super-bisha/actor.png","stock-konan-super-bisha/sound-410.wav","stock-konan-air-bisha/bsface2.png","stock-rukia-super-bisha-audio/super.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+path+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
  const result=await bad.evaluate(async()=>{
   const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
   const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,autoZoomMin:1,targetRect:{x:0,y:0,width:1000,height:600}}}),a=createLocalStockActor("ichigo",{slot:"p1",x:200,y:570,facing:1});
   let b={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:-1}),qi:300},noFallback=true;
   for(let w=1;w<=20;w++){b=h.stepActor(b,a,w===1?{down:true,super:true}:{},ctx(w));noFallback&&=b.qi===300&&!b.konanBisha;}
   b=h.stepActor(b,a,{super:true},ctx(21));const r={super:!!e.konanSuperBisha,normal:!!e.konanBisha,noFallback,normalCast:b.konanBisha?.kind,qi:b.qi};e.dispose();return r;
  });
  console.log(JSON.stringify({missing:path,result}));assert.deepEqual(result,{super:false,normal:true,noFallback:true,normalCast:"normal",qi:200});await bad.close();
 }
}finally{await browser.close();}
