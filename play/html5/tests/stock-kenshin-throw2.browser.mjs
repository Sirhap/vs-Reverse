import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),T=await import("./stock-kenshin-throw.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),pack=e.kenshinThrow2;
  const c=(tick,outerTick)=>({mode:40,stage:S.XIANSHI_STAGE,animation:tick%2===0,actionEnabled:true,tick,outerTick,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const mk=(id,slot,x,y,f)=>({...A.createLocalStockActor(id,{slot,x,y,facing:f}),actorSymbol:id==="kenshin"?618:642,energy:100,energyMax:100,qi:0});
  const rows=[],independent=[];for(const d of [-1,1])for(const [gap,kind] of [[6,"close"],[12,"close"],[17,"close"],[20,"edge"],[25,"outside"],[30,"outside"],[120,"far"],[12,"guard"],[20,"guard"],[25,"guard"],[30,"guard"],[12,"wrong"],[12,"jump8"],[12,"jump10"],[12,"jump12"],[12,"jump14"],[12,"both"],[6,"escape"],[20,"escape"],[23,"escape"]]){
   const strikeTick=kind==="wrong"?5:kind==="escape"?13:14;let a=mk("kenshin","p2",500,570,kind==="wrong"?-d:d),b=mk("ichigo","p1",500+d*gap,570,-d),freeze=0,tick=0,entry=null,contacts=[],visited=[],stopped=[],sound=[],qi=[],launch=[],fall=[],victimFrames=[],victimEvents=[],minY=570,minVictimY=570;
   for(let outer=1;outer<500;outer++){
    if(freeze>1){freeze--;continue;}tick++;const w=c(tick,outer),i=tick===strikeTick?{skill:true,...(kind==="both"?{attack:true}:{}),...(d===1?{right:true}:{left:true})}:{};
    a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,kind==="guard"&&tick<=18?{down:true}:kind.startsWith("jump")&&tick===Number(kind.slice(4))?{jump:true}:kind==="escape"&&tick>=13&&tick<=30?(d===1?{right:true}:{left:true}):{},w);
    if(tick===strikeTick)entry={frame:a.frame,active:a.active,kind:a.kenshinThrow?.kind,gate:a.kenshinCatchGate};
    ({p1:b,p2:a}=h.pushBodies(b,a,w));
    if(a.active==="kenshin-throw"&&a.kenshinThrow.kind===2&&a.frame===495&&w.animation&&b.kenshinCatchStopped&&b.hitGap===0){
     const m=pack.attackArea(495,a.x,a.y,a.facing),outside={...m,x:m.x+m.width+1};independent.push(T.sampleKenshinThrow2(pack,a,b,outside,w)===null&&T.sampleKenshinThrow2(pack,a,b,null,w)===null);
    }
    const q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    if(a.active==="kenshin-throw"&&a.kenshinThrow.soundFrame!=null)sound.push(a.kenshinThrow.soundFrame);
    if(a.kenshinThrow?.qiDelta)qi.push([a.frame,a.kenshinThrow.qiDelta]);
    if(entry){visited.push(a.frame);victimFrames.push(b.frame);minY=Math.min(minY,a.y);minVictimY=Math.min(minVictimY,b.y);if(a.frame===493)launch.push([a.y,a.vecX,a.vecY,a.dampingX,a.dampingY,a.grounded]);if(a.move?.evidence?.event&&["kenshin-throw2-fall","land","idle"].includes(a.move.evidence.event))fall.push([a.frame,a.y,a.move.evidence.event,a.move.jumpState?.jumpTimes??null]);if(b.kenshinThrowHold!=null)stopped.push([b.frame,b.kenshinThrowHold,b.hitGap,b.kenshinCatchStopped,b.x,b.y]);if(b.zhao3Events?.length)victimEvents.push(...b.zhao3Events);}
    for(const z of q.contacts)if(z.attacker==="p2")contacts.push([z.id,z.sourceFrame,z.hitType,z.kind,z.hpBefore,z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y,q.freeze,b.energy]);
    if(entry&&tick>20&&a.active==="move"&&b.active==="move"&&a.pose==="idle"&&b.pose==="idle")break;
   }
   rows.push({d,gap,kind,entry,contacts,visited:[...new Set(visited)],stopped:stopped.slice(0,12),sound,qi,launch,fall:fall.filter((z,i)=>i===0||z[2]!==fall[i-1][2]),minY,minVictimY,victimFrames:[...new Set(victimFrames)],victimEvents,end:[a.hp,a.qi,a.energy,b.hp,b.qi,b.energy,a.frame,b.frame,a.y,b.y]});
  }
  const roofs=[];
  for(const [idx,d] of [[0,1],[1,-1]]){
   const f=S.XIANSHI_STAGE.floors[idx],x=d===1?f.xTo-20:f.xFrom+20;
   let a=mk("kenshin","p2",x,f.y,d),b=mk("ichigo","p1",x+d*12,f.y,-d),freeze=0,tick=0,frames=[],events=[],hits=[],minY=f.y;
   for(let outer=1;outer<350;outer++){
    if(freeze>1){freeze--;continue;}tick++;const w=c(tick,outer);
    a=h.stepActor(a,b,tick===14?{skill:true,...(d===1?{right:true}:{left:true})}:{},w);b=h.stepActor(b,a,{},w);
    ({p1:b,p2:a}=h.pushBodies(b,a,w));const q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    if(tick>=14){frames.push(a.frame);minY=Math.min(minY,a.y);if(a.move?.evidence?.event&&["kenshin-throw2-fall","land","idle"].includes(a.move.evidence.event))events.push([a.frame,a.y,a.move.evidence.event,a.move.jumpState?.jumpTimes??null]);}
    hits.push(...q.contacts.map(z=>[z.id,z.sourceFrame,z.hpBefore-z.hpAfter]));if(tick>20&&a.frame===1&&a.active==="move"&&a.y===570&&b.pose==="idle")break;
   }
   roofs.push({idx,d,frames:[...new Set(frames)],events:events.filter((z,i)=>i===0||z[2]!==events[i-1][2]),hits,minY,start:f.y,end:[a.y,a.frame,a.energy,b.hp]});
  }
  const canvas=document.createElement("canvas");canvas.width=400;canvas.height=400;const ctx=canvas.getContext("2d");let arts=0;
  for(const d of [-1,1])for(let f=488;f<505;f++){ctx.clearRect(0,0,400,400);if(pack.draw(ctx,f,200,200,d)&&ctx.getImageData(0,0,400,400).data.some((x,i)=>i%4===3&&x))arts++;}
  const audio=[493,494].map(f=>{const b=pack.sound(f);return [b.sampleRate,b.length,b.numberOfChannels,b.getChannelData(0).some(x=>x!==0)]}),exact=[493,494].every((f,i)=>pack.sound(f).getChannelData(0).every((x,n)=>x===e.kenshinThrow1.sound(475+i).getChannelData(0)[n]));
  const a=mk("kenshin","p2",500,570,1),b=mk("ichigo","p1",512,570,-1),opts={enabled:true,animation:false,skillBuffer:{left:6},body:pack.bodyArea(488,500,570,1),targetBody:{x:501,y:530,width:20,height:44}};
  const wrong=T.enterKenshinThrow2({...pack},{...a,cachedBodyFrame:1},b,{right:true,skill:true},opts)===null;
  e.dispose();return {rows,arts,audio,exact,wrong,independent,roofs};
 });console.log(JSON.stringify(proof));
 assert.equal(proof.arts,34);assert.deepEqual(proof.audio,[[11025,5111,1,true],[11025,4130,1,true]]);assert(proof.exact&&proof.wrong);
 assert(proof.independent.length>=8&&proof.independent.every(Boolean));
 for(const r of proof.roofs){assert(r.frames.includes(488)||r.frames.includes(489));assert(r.events.some(x=>x[2]==="kenshin-throw2-fall"&&x[0]===58));assert(r.events.some(x=>x[2]==="land"));assert.equal(r.end[0],570);}
 for(const d of [-1,1]){
  const rows=proof.rows.filter(x=>x.d===d),miss=rows.filter(x=>x.kind==="close"||x.kind==="edge"||x.kind==="guard"&&[20,25].includes(x.gap));
  const success=rows.filter(x=>x.kind==="guard"&&x.gap===30||x.kind==="escape"&&x.gap===20);
  for(const z of miss){assert.deepEqual(z.contacts.map(h=>[h[0],h[1],h[2],h[4]-h[5],h[8]]),[["sh2",489,11,0,24]]);assert.deepEqual(z.end,[1000,10,100,1000,0,100,1,1,570,570]);assert.equal(z.minY,537);assert(z.stopped.some(q=>q[0]===777&&q[2]===0&&q[3]));}
  for(const z of success){assert.deepEqual(z.contacts.map(h=>[h[0],h[1],h[2],h[4]-h[5],h[6]||0,h[7]||0,h[8]]),[["sh2",489,11,0,0,0,24],["sh22",495,6,150,10*d,-16,24]]);assert.deepEqual(z.end.slice(0,9),[1000,35.5,100,850,12,100,1,1,570]);assert(z.minVictimY<450);assert(z.victimFrames.includes(790)&&z.victimFrames.includes(814)&&z.victimFrames.includes(823));assert(z.victimEvents.some(q=>q.type==="normal-floor")&&z.victimEvents.some(q=>q.type==="low-floor"));}
  for(const z of [...miss,...success]){assert.deepEqual(z.launch[0],[570,12*d,-12,1.2,1.2,true]);assert.deepEqual(z.launch[1],[564,10.8*d,-10.8,1.2,1.2,false]);assert.deepEqual(z.sound,[493,494]);assert.deepEqual(z.qi,[[489,10]]);assert(z.visited.includes(504)&&z.visited.at(-1)===1);}
  assert(rows.filter(x=>["outside","far","wrong","jump8","jump10"].includes(x.kind)).every(x=>x.entry.active!=="kenshin-throw"));
  assert.deepEqual(rows.find(x=>x.kind==="both").contacts.map(h=>h[0]),["sh1","sh12"]);
 }
}finally{await browser.close();}
