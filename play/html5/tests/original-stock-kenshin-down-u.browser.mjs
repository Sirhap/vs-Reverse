import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),J=await import("./stock-kenshin-first-j.mjs"),G=await import("./stock-kenshin-defense.mjs");
  const {createKenshinAirMedia}=await import("./stock-kenshin-air-media.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi=0,energy=100)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy,energyMax:100,fzqi:100});
  const c=(outer,tick=outer)=>({mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),DU={down:true,skill:true};
  const paintCounts={actor:0,ownGuard:0,slashGuard:0},canvas=document.createElement("canvas");canvas.width=1000;canvas.height=600;const paint=canvas.getContext("2d");
  const native=paint.drawImage;paint.drawImage=function(im,...args){if(im.width===286&&im.height===4306)paintCounts.actor++;
   if(im.width===66&&im.height===1058)paintCounts.ownGuard++;if(im.width===162&&im.height===1135)paintCounts.slashGuard++;return native.call(this,im,...args);};
  const media=createKenshinAirMedia(e,{getSfxGain:()=>0}),traces=[],paths=[];
  const summarize=z=>({id:z.id,frame:z.sourceFrame,kind:z.kind,damage:z.hpBefore-z.hpAfter,energy:z.energyAfter??null,hitType:z.hitType,velocity:z.hurtVelocity,ownGuard:z.kenshinOwnGuard===true});
  for(const d of [-1,1])for(const gap of [25,75,150,240,400])for(const guard of [false,true]){
   let p1=mk("ichigo","p1",500+gap*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0;
   const rows=[],hits=[];
   for(let outer=1;outer<320;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const w=c(outer,tick);p1=h.stepActor(p1,p2,{down:guard},w);p2=h.stepActor(p2,p1,tick===1?DU:{},w);
    ({p1,p2}=h.pushBodies(p1,p2,w));const pair=h.resolveContacts(p1,p2,w);({p1,p2}=pair);freeze=pair.freeze;
    media.step(w.animation,{worldRan:true,contacts:pair.contacts},{p1,p2});paint.clearRect(0,0,1000,600);H.drawTrainingCandidateActor(e,paint,p2);media.draw(paint);
    for(const z of pair.contacts)hits.push(summarize(z));
    rows.push([p2.frame,p2.qi,p2.energy,p2.candidateJ?.qiDelta??0,p2.candidateJ?.soundFrame??null,p2.vecX]);if(tick>10&&p2.frame===1&&!p2.candidateJ&&p1.active!=="hurt")break;
   }
   traces.push({d,gap,guard,hits,end:[p2.frame,p2.qi,p2.energy,p1.hp,p1.energy],gains:rows.filter(r=>r[3]),cues:rows.filter(r=>r[4]),first:rows[0]});
  }
  for(const d of [-1,1]){
   let p1=mk("ichigo","p1",500+350*d,-d),p2=mk("kenshin","p2",500,d),rows=[];
   const dir=d===1?{right:true}:{left:true};p2=h.stepActor(p2,p1,dir,c(1));const walked={frame:p2.frame,pose:p2.pose,vecX:p2.vecX};
   p2=h.stepActor(p2,p1,DU,c(2));const walkDown={frame:p2.frame,active:p2.active,grant:G.hasKenshinDefenseGrant(e,p2)};
   p2=h.stepActor(p2,p1,DU,c(3));const walkThenDown={frame:p2.frame,active:p2.active,grant:G.hasKenshinDefenseGrant(e,p2)};
   p2=mk("kenshin","p2",500,d);for(let n=1;n<12;n++){p2=h.stepActor(p2,p1,{down:true},c(n));H.drawTrainingCandidateActor(e,paint,p2);}
   const held={frame:p2.frame,active:p2.active,guard:p2.defenseActive,grant:G.hasKenshinDefenseGrant(e,p2)};
   const fake={...p2,kenshinDefenseGrant:Object.freeze({frame:p2.frame})};
   const deny=J.enterKenshinFirstJ(fake,DU,{alive:true,grounded:true,mode:40,roleEntry:e,actorSnapshot:fake})===null;
   p2=h.stepActor(p2,p1,DU,c(12));const heldDown={frame:p2.frame,active:p2.active,guard:p2.defenseActive};
   paths.push({d,walked,walkDown,walkThenDown,held,heldDown,deny});
  }
  const own=[];
  for(const d of [-1,1]){
   let p1=mk("ichigo","p1",500+28*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0,hitTick=null,issued=false,after=null,rows=[],hits=[];
   for(let outer=1;outer<300;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const w=c(outer,tick);p1=h.stepActor(p1,p2,{attack:tick===14},w);
    const tryDuring=hitTick!==null&&tick===hitTick+1,ready=hitTick!==null&&!issued&&tick>hitTick+1&&G.hasKenshinDefenseGrant(e,p2);
    if(ready)issued=true;
    p2=h.stepActor(p2,p1,tryDuring||ready?DU:{down:true},w);
    if(tryDuring)after=[p2.frame,p2.active,p2.defenseHiting];
    ({p1,p2}=h.pushBodies(p1,p2,w));const pair=h.resolveContacts(p1,p2,w);({p1,p2}=pair);freeze=pair.freeze;
    media.step(w.animation,{worldRan:true,contacts:pair.contacts},{p1,p2});H.drawTrainingCandidateActor(e,paint,p2);media.draw(paint);
    for(const z of pair.contacts){hits.push(summarize(z));if(z.kenshinOwnGuard)hitTick=tick;}
    rows.push([p2.frame,p2.active,p2.energy,p2.defenseHold??0,p2.defenseHiting,p1.frame,p1.active,p1.actorSymbol,p1.x,p1.facing,p2.x,p2.facing,!!G.readIchigoJAgainstKenshinDefense(e,p1,p2),p1.cachedBodyFrame,p2.cachedBodyFrame]);
    if(issued&&p2.frame===1&&p2.active==="move")break;
   }
   own.push({d,hits,after,issued,end:[p2.hp,p2.energy,p2.frame],entry:rows.find(r=>r[0]===376||r[0]===377),states:[...new Set(rows.map(r=>r[0]))],inputRows:rows.filter(r=>r[5]>=128&&r[5]<=133)});
  }
  const edges=[];
  for(const d of [-1,1])for(const kind of ["low-energy","rear"]){
   let p1=mk("ichigo","p1",500+28*d,-d),p2=mk("kenshin","p2",500,kind==="rear"?-d:d,0,kind==="low-energy"?5:100),freeze=0,tick=0,hitTick=null,after=null,hits=[],holds=[];
   if(kind==="low-energy")p2={...p2,energyCooldown:30}; // valid low-stamina boundary, not a forged guard state.
   for(let outer=1;outer<320;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const w=c(outer,tick);p1=h.stepActor(p1,p2,{attack:tick===14},w);
    const during=hitTick!==null&&tick===hitTick+1;
    p2=h.stepActor(p2,p1,hitTick===null?{down:true}:during?DU:{},w);
    if(during)after=[p2.frame,p2.active,!!p2.kenshinDefenseGrant];
    ({p1,p2}=h.pushBodies(p1,p2,w));const pair=h.resolveContacts(p1,p2,w);({p1,p2}=pair);freeze=pair.freeze;
    for(const z of pair.contacts)if(z.target==="p2"){hits.push(summarize(z));hitTick=tick;}
    if(p2.kenshinDefenseBreak!==null&&p2.kenshinDefenseBreak!==undefined)holds.push(p2.kenshinDefenseBreak);
    if(hitTick!==null&&p2.frame===1&&p2.active==="move")break;
   }
   edges.push({d,kind,hits,after,holds:[...new Set(holds)],end:[p2.hp,p2.energy,p2.frame,p2.active]});
  }
  media.dispose();const u=e.kenshinDownU,seed={id:"kenshin",actorSymbol:618,x:500,y:570,facing:1,vecX:0,vecY:0,frame:1,pose:"idle"},opt={alive:true,grounded:true,roleEntry:e,mode:40};
  const valid=J.enterKenshinFirstJ(seed,DU,opt),deny=[J.enterKenshinFirstJ({...seed,pose:"walk",frame:10,vecX:12},DU,{...opt,fromWalk:true}),J.enterKenshinFirstJ(seed,{...DU,up:true},opt),J.enterKenshinFirstJ({...seed,actorSymbol:1411},DU,opt),J.enterKenshinFirstJ(seed,DU,{...opt,grounded:false}),J.enterKenshinFirstJ(seed,DU,{...opt,mode:20}),J.enterKenshinFirstJ(seed,DU,{...opt,roleEntry:{kenshinDownU:{...u}}})].every(q=>q===null);
  const frames=[],positions=[];let s=valid;while(s.frame!==1){const vo=J.readKenshinFirstJHitVO(u,s),area=u.attackArea(s.frame,500,570,1);if(vo){frames.push(s.frame);positions.push(area.x);}u.draw(paint,s.frame,500,570,1);s=J.stepKenshinFirstJ(s,{animation:true,downUPack:u});}
  const audio=u.sounds(386).map(a=>[a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]),loop=u.sounds(386)[1].getChannelData(0),raw=await new OfflineAudioContext(1,1,44100).decodeAudioData(await(await fetch("../assets/stock-kenshin-down-u/sound-39.wav")).arrayBuffer()),clip=raw.getChannelData(0).subarray(700,5000);
  const loopExact=loop.length===clip.length*14&&loop.every((v,i)=>v===clip[i%clip.length]);
  const cue=H.candidateJAudio(e).cues(386),forged=J.readKenshinFirstJHitVO(u,{...valid,frame:386});e.dispose();return {traces,paths,own,edges,paintCounts,frames,positions,audio,loopExact,cue,deny,forged};
 });
 console.log(JSON.stringify(proof));
 assert(proof.deny&&proof.loopExact&&proof.forged===null);
 assert.deepEqual(proof.audio,[[23040,44100,1,true],[60200,44100,1,true]]);
 assert.deepEqual(proof.cue,[386318,38639]);assert.deepEqual(proof.frames,Array.from({length:39},(_,i)=>386+i));
 assert(proof.positions.every(x=>x===proof.positions[0]));
 assert(Object.values(proof.paintCounts).every(n=>n>0));
 for(const d of [-1,1]){
  const own=proof.traces.filter(t=>t.d===d),get=(gap,guard)=>own.find(t=>t.gap===gap&&t.guard===guard);
  assert(own.some(t=>!t.guard&&t.hits.some(h=>h.id==="zh2"&&h.damage===15&&h.hitType===1)));
  assert(own.some(t=>t.guard&&t.hits.some(h=>h.id==="zh2"&&h.kind==="block"&&h.damage===.75&&h.energy===97)));
  for(const t of own){assert.equal(t.end[0],1);assert.equal(t.end[2],100);assert.equal(t.gains.length,1);assert.equal(t.gains[0][3],10);assert.equal(t.cues.length,1);assert(t.hits.every(h=>h.frame>=386&&h.frame<=424));}
  for(const gap of [25,75])assert.deepEqual(get(gap,false).hits.map(h=>h.frame),Array.from({length:10},(_,i)=>386+4*i));
  assert.deepEqual(get(150,false).hits.map(h=>h.frame),Array.from({length:8},(_,i)=>386+4*i));
  for(const gap of [25,75,150]){
   const g=get(gap,true);assert.equal(g.hits.length,10);assert.equal(g.end[4],70);assert.equal(g.end[3],992.5);
  }
  for(const gap of [240,400]){assert.deepEqual(get(gap,false).hits,[]);assert.equal(get(gap,false).end[1],10);}
  assert(Math.abs(get(25,false).end[1]-35.5)<1e-8&&Math.abs(get(150,false).end[1]-30.4)<1e-8);
  const path=proof.paths.find(x=>x.d===d);assert(path.walked.pose==="walk"&&path.walkDown.active==="kenshin-guard"&&path.walkDown.grant&&path.walkThenDown.active==="candidate-j"&&path.held.guard&&path.held.grant&&path.heldDown.active==="candidate-j"&&path.deny);
  const def=proof.own.find(x=>x.d===d);assert(def.hits.some(h=>h.ownGuard&&h.kind==="block"&&h.damage===2));assert(def.after[1]==="kenshin-guard"&&def.after[2]&&def.issued&&def.entry);
  const low=proof.edges.find(x=>x.d===d&&x.kind==="low-energy"),rear=proof.edges.find(x=>x.d===d&&x.kind==="rear");
  assert.deepEqual(low.hits.map(h=>[h.kind,h.damage,h.energy,h.ownGuard]),[["break",6,0,true]]);assert(low.after[1]==="kenshin-guard-break"&&!low.after[2]&&low.holds.includes(42)&&low.end[2]===1);
  assert.deepEqual(rear.hits.map(h=>[h.kind,h.damage,h.ownGuard]),[["hit",40,false]]);assert(rear.after[1]==="candidate-hurt"&&!rear.after[2]);
 }
}finally{await b.close();}
