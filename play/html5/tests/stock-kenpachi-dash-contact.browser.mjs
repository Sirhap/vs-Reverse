import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.mouse.click(12,12);
 const rows=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import(location.href),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-ground-dash.mjs"),G=await import("./stock-kenpachi-direction-media.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[],pcm=[],starts=AudioBufferSourceNode.prototype.start,cv=document.createElement("canvas"),ctx=cv.getContext("2d");cv.width=1000;cv.height=600;
  AudioBufferSourceNode.prototype.start=function(...x){if(this.buffer&&!this.loop)pcm.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return starts.apply(this,x);};
  for(const face of [-1,1])for(const kind of ["ground","air","overdraw","depleted","double","chain","wall"]){
   const med=G.createKenpachiDirectionMedia(e);med.unlock();await new Promise(r=>setTimeout(r,50));
   const ground=["ground","chain"].includes(kind),x=kind==="wall"?(face===1?930:70):500;
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:pos.slot==="p2"?x:x+(kind==="wall"?55:130)*face,facing:pos.slot==="p2"?face:-face}),hp:1000,hpMax:1000,energy:pos.slot==="p2"&&["depleted","overdraw"].includes(kind)?8:100,energyOverLoad:kind==="depleted",energyCooldown:999,energyMax:100,qi:0,fzqi:100})});
   let issued=false,resume=null,touched=false,pay=null,ink=0,last=null,reject=false,j3=false;const steps=[],fx=new Set(),events=[],mark=pcm.length;
   for(let n=0;n<235;n++){
    const a=w.p2,i={};
    if(kind==="chain"){if(n===18||a.candidateJ?.actionLabel==="砍1"&&a.frame===142||a.candidateJ?.actionLabel==="砍2"&&a.frame===160)i.attack=true;if(a.candidateJ?.actionLabel==="砍3"&&a.frame===186&&!issued){i.dash=true;j3=true;}}
    else if(ground){if(n===18)i.dash=true;}
    else{
     if(n===18||kind==="double"&&!issued&&a.y>395&&a.move?.jumpState?.jumpTimes!==0)i.jump=true;
     const jump=a.move?.jumpState;
     if(!issued&&a.inAir&&jump?.horizontalAirGrant&&(kind==="double"?jump.jumpTimes===0:jump.jumpTimes===1)){
      i.dash=true;
      const c={mode:40,stage,tick:w.tick+1,animation:false,camera:w.camera},copy={...a.move};
      if(K.stepKenpachiDash(e,{...a,move:copy},w.p1,i,c)||K.stepKenpachiDash(e,{...a,actorSymbol:541},w.p1,i,c))throw Error("copied or other dash grant");
      reject=true;
     }
    }
    if(i.dash)issued=true;
    const prev=w;w=D.stepLocalDuel(w,[{},i],h);const cur=w.p2;
    med.step(w.animation,w,prev,w.tick!==prev.tick);med.draw(ctx);
    for(const v of med.witness().effects??[])fx.add(v.source);
    if(cur.active==="dash"){
     if(pay===null)pay=[cur.energy,cur.energyOverLoad,cur.move?.jumpState?.jumpTimes??null];
     if(cur.kenpachiDash!==last){last=cur.kenpachiDash;for(const q of last.events)events.push([q.type,q.frame,q.airborne===true]);if(last.wallStep?.touched)touched=true;}
     const source=e.dash.body(cur);if(H.drawTrainingCandidateActor(e,ctx,cur))ink++;
     const row=[cur.frame,cur.vecX,cur.isCross,cur.isAllowBeHit,cur.isApplyG,!!source,cur.y,cur.x];if(!steps.length||steps.at(-1)[0]!==row[0])steps.push(row);
    }
    if(prev.p2.active==="dash"&&w.p2.active==="move")resume=[cur.frame,cur.move?.evidence?.event,cur.move?.evidence?.fromFrame,cur.move?.jumpState?.jumpTimes??null];
    if(resume&&cur.pose==="idle"&&cur.grounded&&n>40||issued&&!pay&&n>145)break;
   }
   out.push({face,kind,issued,pay,ink,steps,fx:[...fx],pcm:pcm.slice(mark),events,resume,touched,reject,j3,y:w.p2.y});med.dispose();
  }
  e.dispose();return out;
 });
 for(const r of rows){console.log(JSON.stringify(r));assert(r.issued);if(r.kind==="depleted"||r.kind==="double"){assert(r.reject);assert.equal(r.pay,null);assert.equal(r.events.length,0);continue;}
  const g=["ground","chain"].includes(r.kind);assert.equal(r.pay[0],r.kind==="overdraw"?0:g?80:70);assert.equal(r.pay[1],r.kind==="overdraw");if(!g)assert.equal(r.pay[2],0);
  assert.deepEqual(r.events.filter(e=>e[0]!=="dash-enter"),[["dash-effect",24,!g],["dash-launch",26,!g],["dash-stop",30,!g]]);assert.deepEqual(r.fx,[g?386:365]);assert.deepEqual(r.pcm,[[17952,22050,1]]);
  const f=i=>r.steps.find(v=>v[0]===i);assert.equal(f(24)[1],0);assert.equal(f(26)[1],r.face*50);assert(f(26)[2]&&!f(26)[3]);assert(!f(30)[2]&&f(30)[3]);assert(!f(26)[5]&&!f(32)[5]&&f(33)[5]);assert(r.ink>0);
  if(!g){assert(r.steps.every(v=>v[6]===r.steps[0][6]));assert.deepEqual(r.resume.slice(0,2),[58,"dash-end"]);}if(r.kind==="wall")assert(r.touched);if(r.kind==="chain")assert(r.j3);
 }
}finally{await b.close();}
