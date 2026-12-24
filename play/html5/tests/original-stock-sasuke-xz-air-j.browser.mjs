// Independent signed #602 air slash, marker geometry, original PCM in-point, source world callback.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),J=await import("./stock-sasuke-xz-air-j.mjs");
  const {createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const {readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const pack=await S.loadOriginalSasukeXzAirJ();
  if(!S.isOriginalSasukeXzAirJ(pack)||S.isOriginalSasukeXzAirJ({...pack}))throw Error("unsigned #602");
  const ctx=new OffscreenCanvas(350,300).getContext("2d"),draw=ctx.drawImage.bind(ctx),layers=[];
  ctx.drawImage=function(...args){layers.push([this.globalAlpha,...args.slice(1,5)]);return draw(...args);};
  const art=[];for(let f=70;f<86;f++){
   layers.length=0;ctx.clearRect(0,0,350,300);if(!pack.draw(ctx,f,175,200,1))throw Error("source cell");
   art.push([f,layers.map(x=>x[0]),ctx.getImageData(0,0,350,300).data.some((v,i)=>i%4===3&&v>0)]);
  }
  const pcm=pack.sound(75),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),src=ac.createBufferSource();src.buffer=pcm;src.connect(ac.destination);src.start();const audio=await ac.startRendering();
  const a={id:"sasuke_xz",alive:true,active:"move",pose:"jump",x:400,y:544,facing:1,move:{jumpState:createStockJump("sasuke_xz",{x:400,y:544,facing:1,frame:40,phase:"rise",inAir:true,controllerOnFloor:false,jumping:true,vecY:-4,dampingY:.5})}};
  const camera={zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:1000,height:600}},opts={stage,camera,animation:true};
  const entered=J.enterSasukeXzAirJ(pack,a,{attack:true,right:true},{...opts,animation:false});
  if(!entered)throw Error("source air gate");
  let s=entered,frames=[];while(s.frame!==50){s=J.stepSasukeXzAirJ(pack,s,{right:true},opts);frames.push({frame:s.frame,x:s.x,y:s.y,g:s.isApplyG,action:s.actionState,sound:s.soundFrame});}
  const hitState=J.stepSasukeXzAirJ(pack,J.enterSasukeXzAirJ(pack,a,{attack:true},opts),{},opts);
  let h=hitState;while(h.frame!==76)h=J.stepSasukeXzAirJ(pack,h,{},opts);
  const marker=pack.attackArea(76,h.x,h.y,h.facing),mirror=pack.attackArea(76,h.x,h.y,-1),target={id:"ichigo",alive:true,hp:1000,hitGap:0,canBeHit:true,grounded:true,x:430,y:570,facing:1};
  const box=t=>{const b=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t);return {x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top};};
  const actor={id:"sasuke_xz",cachedBodyFrame:76,x:h.x,y:h.y,facing:1};
  const positive=J.sampleSasukeXzAirJ(pack,h,actor,target,box(target),{animation:true});
  const right=marker.x+marker.width,local=readStockFirstJFrame("ichigo",1).body,targetBoundary={...target,x:right-local.x};
  const edge={...targetBoundary,x:targetBoundary.x-.125},far={...targetBoundary,x:targetBoundary.x+.001};
  const edgeHit=J.sampleSasukeXzAirJ(pack,h,actor,edge,box(edge),{animation:true}),miss=J.sampleSasukeXzAirJ(pack,h,actor,far,box(far),{animation:true});
  const fallen=J.resumeSasukeXzAirJ(a,s,100);
  const result={art,audio:[audio.sampleRate,audio.numberOfChannels,audio.length,audio.getChannelData(0).some(x=>Math.abs(x)>.005)],marker,mirror,
   entered:[entered.frame,entered.x,entered.y,entered.vecX,entered.vecY,entered.isApplyG],frames,positive,edgeHit,miss,
   windows:[75,76,77,78].map(f=>[f,!!pack.attackArea(f,400,544,1)]),fallen:[fallen.frame,fallen.move.evidence.childFrame,fallen.move.jumpState.vecY,fallen.move.jumpState.gravity,fallen.xzAirJSpent],
   denied:!J.enterSasukeXzAirJ(pack,{...a,xzAirJSpent:true},{attack:true},opts)&&!J.enterSasukeXzAirJ(pack,{...a,active:"hurt"},{attack:true},opts)};
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"sasuke_xz",seat:2});if(!entry?.airJ||!entry?.shock)throw Error("signed real Air J host");
  const hooks=H.createTrainingCandidateHooks(entry);
  function duel(hp=1000){
   let world=D.createLocalDuel({mode:40,fightTime:-1,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?id:"sasuke_xz",{...pos,x:pos.slot==="p1"?400:430}),hp:pos.slot==="p1"?hp:1000,hpMax:1000,qi:0,fzqi:100})});
   const history=[],go=(p1={},p2={})=>{world=D.stepLocalDuel(world,[p1,p2],hooks);history.push(world);return world;};
   let n=go({},{jump:true});while(n.p2.y>=565)n=go();n=go({},{attack:true});return {go,history,n};
  }
  const zero=[];
  for(const hp of [20,0]){
   const d=duel(hp);for(let i=0;i<170;i++)d.go();const end=d.history.at(-1),hits=d.history.flatMap(t=>t.contacts);
   zero.push({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),end:[end.p1.alive,end.p1.pose,end.p2.pose,end.p2.y],type:d.history.find(t=>t.contacts.some(h=>h.id==="tk"))?.freeze});
  }
  let trade=null,interrupted=null;
  for(let lead=0;lead<15&&(!trade||!interrupted);lead++){
   const d=duel();for(let i=0;i<lead;i++)d.go();d.go({attack:true});
   for(let i=0;i<170;i++)d.go();
   const row=d.history.find(t=>t.contacts.length===2),early=d.history.find(t=>t.contacts.some(h=>h.attacker==="p1"));
   if(row){const end=d.history.at(-1);trade={contacts:row.contacts.map(h=>[h.attacker,h.sourceFrame,h.hpAfter,h.hurtVelocity.y]),frame:row.p2.frame,counter:row.p2.xzAirCounter,end:[end.p1.pose,end.p2.pose,end.p2.alive]};}
   if(early&&early.p2.xzAirCounter&&!d.history.some(t=>t.contacts.some(h=>h.id==="tk"))){const end=d.history.at(-1);interrupted={hit:early.contacts[0].sourceFrame,frame:early.p2.frame,air:early.p2.y<570,end:[end.p2.pose,end.p2.y,end.p2.alive]};}
  }
  entry.dispose();pack.dispose();return {...result,zero,trade,interrupted};
 });
 assert.deepEqual(r.audio,[11025,1,5645,true]);assert.equal(r.art.length,16);assert(r.art.every(x=>x[2]));assert.deepEqual(r.art.find(x=>x[0]===75)[1],[1,.5]);assert.deepEqual(r.art.find(x=>x[0]===76)[1],[1,1]);assert.deepEqual(r.art.find(x=>x[0]===82)[1],[1,.5]);
 assert.deepEqual(r.entered,[70,406,542,0,0,false]);assert(r.denied);assert.deepEqual(r.windows,[[75,false],[76,true],[77,true],[78,false]]);
 assert.equal(r.frames.find(x=>x.frame===78).action,40);assert.equal(r.frames.find(x=>x.frame===82).g,true);assert.equal(r.frames.find(x=>x.frame===75).sound,75);assert.equal(r.frames.find(x=>x.frame===79).x,r.frames.find(x=>x.frame===78).x);assert(r.frames.at(-1).y>542);
 assert.deepEqual(r.positive?.hitVO,{id:"tk",power:30,hitType:9,hitx:2,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});assert(Math.abs(r.edgeHit.rect.width-.125)<1e-8);assert.equal(r.miss,null);
 assert(Math.abs(r.marker.x+r.mirror.x+r.marker.width-800)<1e-8);assert.deepEqual(r.fallen.slice(0,2),[50,3]);assert(r.fallen[3]>0&&r.fallen[4]);
 assert.deepEqual(r.zero.map(z=>z.hits),[[["tk",76,20,0]],[["tk",76,0,0]]]);assert(r.zero.every(z=>z.type===24&&z.end[0]&&z.end[1]==="idle"&&z.end[2]==="idle"));
 assert(r.interrupted?.air&&r.interrupted.frame===1312);assert.deepEqual(r.interrupted.end,["idle",570,true]);
 assert.deepEqual(r.trade?.contacts,[["p1",131,960,-3],["p2",76,970,0]]);assert(r.trade.counter&&r.trade.frame===1312);assert.deepEqual(r.trade.end,["idle","idle",true]);
 for(const file of ["actor.png","sound-59.wav"]){const path="**/assets/stock-sasuke-xz-air-j/"+file;await p.route(path,x=>x.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzAirJ())));await p.unroute(path);}
 console.log(JSON.stringify(r));
}finally{await b.close();}
