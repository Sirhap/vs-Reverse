// Layered source pack independently rendered with exact transforms and original audio.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs");
  const [m,j,e,chain]=await Promise.all([S.loadOriginalSasukeXzMotion(),S.loadOriginalSasukeXzFirstJ(),S.loadOriginalSasukeXzEncounter(),S.loadOriginalSasukeXzChain()]);
  if(!S.isOriginalSasukeXzMotion(m)||!S.isOriginalSasukeXzFirstJ(j)||!S.isOriginalSasukeXzEncounter(e)||!S.isOriginalSasukeXzChain(chain))throw Error("Source #602 pack not admitted");
  const c=new OffscreenCanvas(840,1000).getContext("2d",{willReadFrequently:true}),orig=c.drawImage.bind(c),layers=[];
  c.drawImage=function(im,...args){layers.push({alpha:this.globalAlpha,m:[this.getTransform().a,this.getTransform().d,this.getTransform().e,this.getTransform().f],args});return orig(im,...args);};
  const intro=m.draw(c,1415,400,950,-1,6),introLayers=layers.splice(0);
  const guard=e.draw(c,1294,400,950,1,4),guardLayers=layers.splice(0);
  const walkHashes=[];
  for(let child=0;child<12;child++){
   c.clearRect(0,0,840,1000);m.draw(c,10,400,950,1,child);
   walkHashes.push([...new Uint8Array(await crypto.subtle.digest("SHA-256",c.getImageData(300,800,220,150).data))].map(x=>x.toString(16).padStart(2,"0")).join(""));
  }
  const a=j.attackArea(181,400,570,1),left=j.attackArea(181,400,570,-1),body=m.bodyArea(1,400,570,1);
  let state=J.enterSasukeXzFirstJ({id:"sasuke_xz",actorSymbol:602,x:400,y:570,pose:"idle",frame:1,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  state=J.stepSasukeXzFirstJ(J.stepSasukeXzFirstJ(state,{animation:true}),{animation:true});
  const ab=j.attackArea(181,state.x,state.y,state.facing);
  const t={fighterId:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",grounded:true,alive:true,facing:1,y:570,x:ab.x+ab.width+10.55};
  const h=J.sampleSasukeXzFirstJContact(j,state,{...t,x:t.x-.125},{animationTick:true,opposingPair:true});
  const miss=J.sampleSasukeXzFirstJContact(j,state,{...t,x:t.x+.001},{animationTick:true,opposingPair:true});
  const sounds=[m.sound(37),m.sound(1415),j.sound(180),e.sound(1378),e.sound(1388),e.sound(1523),e.voice("hurt")].map(b=>[b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(x=>Math.abs(x)>.01)]);
  const pcm=j.sound(180),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),n=ac.createBufferSource();n.buffer=pcm;n.connect(ac.destination);n.start();
  const actual=(await ac.startRendering()).getChannelData(0).some(x=>Math.abs(x)>.01);
  const faces=["small","big","bar","win"].map(n=>[m.face(n).width,m.face(n).height]);
  const spawn=()=>J.enterSasukeXzFirstJ({id:"sasuke_xz",actorSymbol:602,x:400,y:570,pose:"idle",frame:1,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  const until=(s,f,opts={})=>{while(s.frame<f)s=J.stepSasukeXzFirstJ(s,{animation:true,...opts});return s;};
  const grant=until(spawn(),185),second=J.stepSasukeXzFirstJ(grant,{input:{attack:true},chainPack:chain});
  const j2=until(second,209,{chainPack:chain}),j2vo=J.readSasukeXzChainHitVO(chain,j2),grant3=until(j2,213,{chainPack:chain});
  const third=J.stepSasukeXzFirstJ(grant3,{input:{attack:true},chainPack:chain}),j3=until(third,241,{chainPack:chain}),j3vo=J.readSasukeXzChainHitVO(chain,j3);
  const denied=J.stepSasukeXzFirstJ(grant,{input:{attack:true,up:true},chainPack:chain});
  const late=J.stepSasukeXzFirstJ(until(denied,188,{chainPack:chain}),{input:{attack:true},chainPack:chain});
  const missing=J.stepSasukeXzFirstJ(grant,{input:{attack:true}});
  const chainSource={j2:[second.frame,second.x-grant.x,second.vecX,second.dampingX,j2vo],j3:[third.frame,third.x-grant3.x,third.vecX,third.dampingX,j3vo],
   veto:[denied.frame,late.frame,missing.frame],windows:[208,209,210,211,240,241,242,243,244].map(f=>[f,!!chain.attackArea(f,400,570,1)]),
   draws:[...Array(21).keys()].every(i=>chain.draw(c,205+i,400,950,1))&&[...Array(22).keys()].every(i=>chain.draw(c,237+i,400,950,-1)),
   pcm:[chain.sound(239),chain.sound(240)].map(b=>[b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(x=>Math.abs(x)>.01)])};
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"sasuke_xz",seat:2});
  if(!R.isOriginalArcadeSecondFighter(entry,"sasuke_xz")||!entry.chain||!entry.j4||!entry.j4Impact)throw Error("signed combo host");
  const hooks=H.createTrainingCandidateHooks(entry);
  function duel(hp=1000){
   let world=D.createLocalDuel({mode:40,fightTime:-1,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?id:"sasuke_xz",{...pos,x:pos.slot==="p1"?400:424}),hpMax:1000,hp:pos.slot==="p1"?hp:1000,qi:0,fzqi:100})});
   const history=[];const go=(p1={},p2={})=>{world=D.stepLocalDuel(world,[p1,p2],hooks);history.push(world);return world;};
   return {go,history};
  }
  const zeros=[];
  for(const hp of [30,0]){
   const d=duel(hp);for(let n=0;n<180;n++){const r=d.go({},{attack:true});if(r.p2.frame===237||r.p2.frame===238){for(let i=0;i<120;i++)d.go();break;}}
   zeros.push(d.history.flatMap(t=>t.contacts).map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]));
   if(!d.history.at(-1).p1.alive)throw Error("Mode40 falsely killed zero HP");
  }
  let trade=null;
  for(let lead=0;lead<=7&&!trade;lead++){
   const d=duel();for(let i=0;i<lead;i++)d.go({attack:true});d.go({}, {attack:true});
   for(let i=0;i<15;i++)d.go();
   const row=d.history.find(t=>t.contacts.length===2);
   if(row){trade={contacts:row.contacts.map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),frames:[row.p1.frame,row.p2.frame],active:row.p2.active};}
  }
  const grant4=until(j3,247,{chainPack:chain}),options={chainPack:chain,j4Pack:entry.j4},fourth=J.stepSasukeXzFirstJ(grant4,{...options,input:{attack:true}});
  const j4=until(fourth,278,options),brake=until(j4,280,options),late4=J.stepSasukeXzFirstJ(until(grant4,252,options),{...options,input:{attack:true}});
  const no4=J.stepSasukeXzFirstJ(grant4,{chainPack:chain,input:{attack:true}}),vo=J.readSasukeXzJ4HitVO(entry.j4,j4);
  const j4Source={entry:[fourth.frame,fourth.vecX,fourth.dampingX],brake:[brake.frame,brake.vecX,brake.dampingX],vo,missing:no4.frame,late:late4.frame,
   windows:[277,278,279,280,281].map(f=>[f,!!entry.j4.attackArea(f,400,570,1)]),draws:[...Array(27).keys()].every(i=>entry.j4.draw(c,274+i,400,950,-1)),
   pcm:[entry.j4.sound(276),entry.j4.sound(2),entry.j4.sound(3),entry.j4Impact.voice].map(b=>[b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(x=>Math.abs(x)>.01)])};
  const d4=duel(0);
  for(let n=0;n<240;n++){const r=d4.go({},{attack:true});if(r.p2.frame>=274&&r.p2.frame<=275){for(let i=0;i<140;i++)d4.go();break;}}
  const h4=d4.history.find(t=>t.contacts.some(h=>h.id==="k4")),after=d4.history.at(-1);
  const j4Reaction={contacts:d4.history.flatMap(t=>t.contacts).map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),hit:h4?.contacts[0],freeze:h4?.freeze,
   air:d4.history.some(t=>t.p1.active==="hurt"&&t.p1.y<550&&t.p1.actionState===21),neverFly:d4.history.every(t=>t.p1.actionState!==22),end:[after.p1.alive,after.p1.pose,after.p1.y,after.p2.pose]};
  entry.dispose();
  const row=m.row(1415);if(JSON.stringify(e.row(1542).paint)!==JSON.stringify(e.row(1543).paint)||JSON.stringify(e.row(1570).paint)!==JSON.stringify(e.row(1571).paint))throw Error("terminal source display mismatch");if(!Object.isFrozen(row.paint[0]))throw Error("signed source placement must be immutable");
  const drewAll=[...Array(43)].every((_,i)=>m.draw(c,1403+i,400,950,1,(i+1)%8))&&[1312,1319,1325,1330,1340,1349,1358,1378,1388,1521,1542,1543,1551,1570,1571].every(f=>e.draw(c,f,400,950,-1,2));
  [m,j,e,chain].forEach(p=>p.dispose());
  return {chainSource,j4Source,j4Reaction,zeros,trade,intro,introLayers,guard,guardLayers,walkChildren:new Set(walkHashes).size,a,left,body,hit:h,miss,sounds,actual,faces,drewAll,row,disposed:!S.isOriginalSasukeXzMotion(m)&&!m.row(1)};
 });
 assert(r.intro&&r.guard&&r.drewAll&&r.actual&&r.disposed);assert.equal(r.introLayers.length,2);assert.equal(r.introLayers[1].alpha,205/256);
 assert.equal(r.guardLayers.length,3);assert.deepEqual(r.guardLayers.map(x=>x.alpha),[.5,1,.5]);assert(r.walkChildren>=6);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.equal(r.hit.sourceFrame,181);assert.equal(r.hit.hitVO.power,20);assert(Math.abs(r.hit.rect.width-.125)<1e-8);assert.equal(r.miss,null);
 assert(Math.abs(r.a.x+r.left.x+r.a.width-800)<1e-8);
 assert.deepEqual(r.sounds,[[11025,2,8064,true],[11025,1,9716,true],[44100,1,8064,true],[11025,2,8064,true],[22050,2,4700,true],[11025,1,36250,true],[11025,1,6888,true]]);
 assert.deepEqual(r.chainSource.j2.slice(0,1),[205]);assert.deepEqual(r.chainSource.j2.slice(2,4),[7,.7]);
 assert.deepEqual(r.chainSource.j3.slice(0,1),[237]);assert.deepEqual(r.chainSource.j3.slice(2,4),[6,.4]);assert.equal(r.chainSource.j2[4].power,20);assert.equal(r.chainSource.j3[4].power,40);
 assert.deepEqual(r.chainSource.veto,[185,188,185]);assert.deepEqual(r.chainSource.windows,[[208,false],[209,true],[210,true],[211,false],[240,false],[241,true],[242,true],[243,true],[244,false]]);assert(r.chainSource.draws);
 assert.deepEqual(r.zeros,[[["k1",181,30,10],["k2",209,10,0],["k3",241,0,0]],[["k1",181,0,0],["k2",209,0,0],["k3",241,0,0]]]);
 assert.deepEqual(r.trade,{contacts:[["p1",131,960],["p2",181,980]],frames:[777,1312],active:"candidate-hurt"});
 assert.deepEqual(r.chainSource.pcm,[[11025,1,2044,true],[11025,2,4130,true]]);
 assert.deepEqual(r.j4Source.entry,[274,10,0]);assert.deepEqual(r.j4Source.brake,[280,10,2]);assert.deepEqual(r.j4Source.vo,{id:"k4",power:60,hitType:6,hitx:8,hity:-7,hurtTime:500,hurtType:0,isBreakDef:false});
 assert.equal(r.j4Source.missing,247);assert.equal(r.j4Source.late,252);assert(r.j4Source.draws);assert.deepEqual(r.j4Source.windows,[[277,false],[278,true],[279,true],[280,true],[281,false]]);
 assert.deepEqual(r.j4Source.pcm,[[11025,1,2100,true],[22050,1,11635,true],[22050,1,15868,true],[22050,1,9024,true]]);
 assert.deepEqual(r.j4Reaction.contacts, [["k1",181,0,0],["k2",209,0,0],["k3",241,0,0],["k4",278,0,0]]);
 assert.equal(r.j4Reaction.freeze,24);assert.deepEqual(r.j4Reaction.hit.hurtVelocity,{x:-8,y:-13});assert(r.j4Reaction.air&&r.j4Reaction.neverFly);assert.deepEqual(r.j4Reaction.end,[true,"idle",493.20000000000005,"idle"]);
 console.log(JSON.stringify({j4Source:r.j4Source,j4Reaction:r.j4Reaction,chainSource:r.chainSource,zeros:r.zeros,trade:r.trade,source:602,introLayers:r.introLayers,guardLayers:r.guardLayers,walkChildren:r.walkChildren,faces:r.faces,sounds:r.sounds,hit:r.hit,sourceAll:r.drewAll}));
}finally{await b.close();}
