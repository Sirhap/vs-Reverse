// Real Chromium source cels, original PCM, exact first-strike geometry and
// missing-resource refusal. No normal Ichigo actor or alternate form fallback.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-first-j.mjs");
  const {readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,dash,j1,encounter]=await Promise.all([S.loadOriginalIchigoZeroMotion(),S.loadOriginalIchigoZeroDash(),S.loadOriginalIchigoZeroFirstJ(),S.loadOriginalIchigoZeroEncounter()]);
  if(!S.isOriginalIchigoZeroMotion(motion)||!S.isOriginalIchigoZeroDash(dash)||!S.isOriginalIchigoZeroFirstJ(j1)||!S.isOriginalIchigoZeroEncounter(encounter)||S.isOriginalIchigoZeroMotion({...motion})||S.isOriginalIchigoZeroMotion(encounter))throw Error("Unverified Zero form");
  const ctx=new OffscreenCanvas(340,300).getContext("2d"),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...args){const mat=this.getTransform();calls.push([args[1],args[2],mat.a,mat.b,mat.c,mat.d]);return draw(...args);};
  const paint=(p,f,child=0,face=1)=>{
   calls.length=0;ctx.clearRect(0,0,340,300);if(!p.draw(ctx,f,170,245,face,child))throw Error("Missing source cel "+f);
   return {f,child,ink:ctx.getImageData(0,0,340,300).data.some((v,i)=>i%4===3&&v>0),calls:calls.map(x=>x.slice())};
  };
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const art={motion:[1,...range(10,25),...range(48,72),...range(687,729)].map(f=>paint(motion,f)),
   dash:range(28,42).map(f=>paint(dash,f)),j1:range(98,109).map(f=>paint(j1,f)),
   encounter:[...range(580,658),...range(667,677),...range(767,789),...range(797,817)].map(f=>paint(encounter,f))};
  const idle=range(0,11).map(f=>paint(motion,1,f)),opening=range(0,11).map(f=>paint(motion,687,f)),win=range(0,11).map(f=>paint(encounter,789,f)),fly=range(0,9).map(f=>paint(encounter,617,f));
  const left=paint(j1,102,0,-1),loss=paint(encounter,817),guard=paint(encounter,580),held=paint(encounter,604),land=paint(encounter,622);
  const face=["small","big","bar","win"].map(role=>{const i=motion.face(role);return [role,i?.width,i?.height];});
  const source=S.ICHIGO_ZERO_SOURCE,sounds=[];
  async function audible(label,pcm){if(!pcm)throw Error("Missing original "+label);const c=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),src=c.createBufferSource();src.buffer=pcm;src.connect(c.destination);src.start();const a=await c.startRendering();sounds.push([label,a.sampleRate,a.numberOfChannels,a.length,a.getChannelData(0).some(x=>Math.abs(x)>.005)]);}
  const random=values=>{let i=0;return ()=>values[i++];};
  for(const [name,pcm] of [["opening",motion.sound(691)],["j1",j1.sound(102)],["win",encounter.sound(772)],["break1",encounter.sound(667)],["break2",encounter.sound(677)],
   ["hurt5",encounter.voice("hurt",{random:random([0,.1])})],["hurt4",encounter.voice("hurt",{random:random([0,.9])})],["hurtFly",encounter.voice("hurtFly",{random:random([0])})],["die",encounter.voice("die",{random:random([0])})]])await audible(name,pcm);
  let busyDraw=0;const denied=encounter.voice("hurt",{busy:true,random:()=>{busyDraw++;return 0;}})===null&&busyDraw===0&&encounter.voice("hurt",{rate:.5,random:()=>.8})===null;
  let s=J.enterIchigoZeroFirstJ({id:"ichigo_zero",actorSymbol:270,pose:"idle",frame:1,x:400,y:570,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  if(!s)throw Error("No #270 strike");
  const timeline=[s],step=o=>J.stepIchigoZeroFirstJ(s,o);s=step({animation:true});timeline.push(s);s=step({animation:true});timeline.push(s);
  const paid=step({animation:false});s=step({animation:true});timeline.push(s);s=step({animation:true});timeline.push(s);const h=s;
  while(s.frame!==1){s=step({animation:true});timeline.push(s);}
  const beforeGrant=timeline.find(x=>x.frame===105),granted=timeline.find(x=>x.frame===106);
  const j2=J.stepIchigoZeroFirstJ(granted,{input:{attack:true}}),u=J.stepIchigoZeroFirstJ(granted,{input:{skill:true}}),early=J.stepIchigoZeroFirstJ(beforeGrant,{input:{attack:true}});
  const target={id:"naruto",actorSymbol:737,x:430,y:570,facing:1,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0};
  const marker=j1.attackArea(h.frame,h.x,h.y,1),mirror=j1.attackArea(h.frame,h.x,h.y,-1),right=marker.x+marker.width,body=readStockFirstJFrame("naruto",1).body;
  const edge={...target,x:right-body.x-.125},far={...edge,x:edge.x+.126};
  const hit=J.sampleIchigoZeroFirstJContact(j1,h,target,{animationTick:true,opposingPair:true}),boundary=J.sampleIchigoZeroFirstJContact(j1,h,edge,{animationTick:true,opposingPair:true}),miss=J.sampleIchigoZeroFirstJContact(j1,h,far,{animationTick:true,opposingPair:true});
  const wrong=J.enterIchigoZeroFirstJ({id:"ichigo",actorSymbol:642,pose:"idle",frame:1,x:400,y:570,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  const fromWalk=J.enterIchigoZeroFirstJ({id:"ichigo_zero",actorSymbol:270,pose:"walk",frame:12,x:403.5,y:570,facing:1,vecX:7,vecY:0},{attack:true},{alive:true,grounded:true,fromWalk:true});
  const result={source,face,sounds,denied,arts:Object.fromEntries(Object.entries(art).map(([k,rows])=>[k,[rows.length,rows.every(x=>x.ink)]])),
   idle,opening,win,fly,left,loss,guard,held,land,marker,mirror,hit,boundary,miss,
   body:[motion.bodyArea(1,400,570,1),dash.bodyArea(37,400,570,1),motion.bodyArea(68,400,570,1),j1.bodyArea(104,400,570,1),encounter.bodyArea(604,400,570,1),encounter.bodyArea(617,400,570,1)],
   windows:[101,102,103,104].map(f=>[f,!!j1.attackArea(f,400,570,1)]),
   timeline:timeline.map(x=>[x.frame,x.x,x.vecX,x.dampingX,x.soundFrame]),paid:[paid.x,paid.vecX],grants:[j2.frame,j2.pose,u.frame,u.pose,early.frame,early.pose],
   fromWalk:[fromWalk.x,fromWalk.vecX],wrong:wrong===null,strict:J.readIchigoZeroFirstJHitVO({...j1},h)===null};
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"ichigo_zero",seat:2});
  if(!H.isTrainingCandidateEntry(entry)||entry.movement.face("small").width!==50)throw Error("Zero normal signed candidate");
  const hooks=H.createTrainingCandidateHooks(entry);
  const duel=(p1Hp,p2Hp)=>{
   let w=D.createLocalDuel({mode:40,fightTime:-1,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ichigo_zero",{...pos,x:pos.slot==="p1"?400:430}),hp:pos.slot==="p1"?p1Hp:p2Hp,hpMax:1000,qi:0,fzqi:100})});
   const history=[],go=(p1={},p2={})=>{w=D.stepLocalDuel(w,[p1,p2],hooks);history.push(w);return w;};
   return {history,go,finish(){for(let i=0;i<100;i++)go();const end=history.at(-1);return {hits:history.flatMap(row=>row.contacts),end:[end.p1.alive,end.p2.alive,end.p1.pose,end.p2.pose],frames:[...new Set(history.map(row=>row.p2.frame))]};}};
  };
  const low=[];
  for(const hp of [20,0])for(const target of ["p1","p2"]){
   const d=duel(target==="p1"?hp:1000,target==="p2"?hp:1000);
   d.go(target==="p2"?{attack:true}:{},target==="p1"?{attack:true}:{});
   const a=d.finish();low.push({target,hp,hits:a.hits.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),end:a.end});
  }
  let trade=null,interrupted=null;
  for(let lead=-4;lead<=4&&(!trade||!interrupted);lead++){
   const d=duel(1000,1000);
   if(lead){
    d.go(lead<0?{attack:true}:{},lead>0?{attack:true}:{});
    for(let i=1;i<Math.abs(lead);i++)d.go();
    d.go(lead>0?{attack:true}:{},lead<0?{attack:true}:{});
   }else d.go({attack:true},{attack:true});
   const a=d.finish(),t=d.history.find(row=>row.contacts.length===2);
   if(t)trade={hits:t.contacts.map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),end:a.end};
   if(a.hits.length===1&&a.hits[0].attacker==="p1"&&a.frames.includes(604))interrupted={hits:a.hits.map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),end:a.end};
  }
  entry.dispose();motion.dispose();dash.dispose();j1.dispose();encounter.dispose();return {...result,low,trade,interrupted};
 });
 assert.equal(r.source.actor,270);assert.deepEqual([r.source.speed,r.source.jumpPower,r.source.heavy],[7,15,3]);assert.deepEqual(r.source.bgm,{id:"ichigo_zero",url:"assets/bgm/ichigo.mp3",rate:1});
 assert.deepEqual(r.face,[["small",50,48],["big",245,62],["bar",102,64],["win",300,250]]);assert.deepEqual(r.arts,{motion:[85,true],dash:[15,true],j1:[12,true],encounter:[134,true]});
 const unique=rows=>new Set(rows.map(x=>x.calls[0].slice(0,2).join())).size;
 assert.equal(unique(r.idle),2);assert.equal(unique(r.opening),2);assert.equal(unique(r.win),2);assert.equal(unique(r.fly),5);
 for(const rows of [r.idle,r.opening,r.win]){
  assert.equal(unique(rows.slice(0,6)),1);assert.equal(unique(rows.slice(6)),1);assert.notDeepEqual(rows[0].calls[0].slice(0,2),rows[6].calls[0].slice(0,2));
 }
 for(let i=0;i<10;i+=2)assert.deepEqual(r.fly[i].calls[0].slice(0,2),r.fly[i+1].calls[0].slice(0,2));
 assert(r.left.calls.length===2&&r.left.calls.every(x=>x[2]<0));assert(r.loss.ink&&r.guard.ink&&r.held.calls.some(x=>Math.abs(x[3])>.1)&&r.land.calls.some(x=>Math.abs(x[3])>.1));
 assert.deepEqual(r.sounds,[["opening",22050,1,32003,true],["j1",44100,1,8064,true],["win",22050,1,20736,true],["break1",11025,2,8064,true],["break2",22050,2,4700,true],["hurt5",22050,1,15868,true],["hurt4",22050,1,11635,true],["hurtFly",22050,1,11635,true],["die",22050,1,70905,true]]);
 assert(r.denied&&r.wrong&&r.strict);assert.deepEqual(r.body[0],r.body[1]);assert.deepEqual(r.body[0],r.body[2]);assert.equal(r.body[3].x-r.body[0].x,16);assert.equal(r.body[5],null);
 assert.deepEqual(r.windows,[[101,false],[102,true],[103,true],[104,false]]);assert.deepEqual(r.timeline.find(x=>x[0]===100),[100,400,3.5,.35,null]);assert.deepEqual(r.paid,[401.75,3.15]);
 assert(r.timeline.find(x=>x[0]===102)[4]===102);assert.equal(r.timeline.at(-1)[0],1);assert.deepEqual(r.grants,[115,"handoff",230,"handoff",105,"attack"]);assert.deepEqual(r.fromWalk,[403.5,0]);
 assert.deepEqual(r.hit.hitVO,{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});assert(Math.abs(r.boundary.rect.width-.125)<1e-8);assert.equal(r.miss,null);assert(Math.abs(r.marker.x+r.mirror.x+r.marker.width-2*(r.timeline.find(x=>x[0]===102)[1]))<1e-8);
 assert.deepEqual(r.low.map(x=>[x.target,x.hp,x.hits,x.end]),[["p1",20,[[102,20,0]],[true,true,"idle","idle"]],["p2",20,[[131,20,0]],[true,true,"idle","idle"]],["p1",0,[[102,0,0]],[true,true,"idle","idle"]],["p2",0,[[131,0,0]],[true,true,"idle","idle"]]]);
 assert.deepEqual(r.trade?.hits,[["p1",131,960],["p2",102,960]]);assert.deepEqual(r.trade.end,[true,true,"idle","idle"]);
 assert.deepEqual(r.interrupted?.hits,[["p1",131,960]]);assert.deepEqual(r.interrupted.end,[true,true,"idle","idle"]);
 for(const [group,file,load] of [["motion","ichigo-zero.png","loadOriginalIchigoZeroMotion"],["motion","sound-250.wav","loadOriginalIchigoZeroMotion"],["dash","actor.png","loadOriginalIchigoZeroDash"],["j1","sound-48.wav","loadOriginalIchigoZeroFirstJ"],["encounter","actor.png","loadOriginalIchigoZeroEncounter"],["encounter","sound-5.wav","loadOriginalIchigoZeroEncounter"]]){
  const path="**/assets/stock-ichigo-zero-"+group+"/"+file;await page.route(path,x=>x.abort());assert(await page.evaluate(async load=>!(await (await import("./original-stock-ichigo-zero.mjs"))[load]()),load));await page.unroute(path);
 }
 console.log(JSON.stringify({...r,missingRefused:6}));
}finally{await b.close();}
