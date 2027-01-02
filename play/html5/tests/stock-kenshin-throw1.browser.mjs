import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),O=await import("./original-stock-kenshin.mjs"),T=await import("./stock-kenshin-throw.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),pack=e.kenshinThrow1;
  const c=(tick,outerTick)=>({mode:40,stage:S.XIANSHI_STAGE,animation:tick%2===0,actionEnabled:true,tick,outerTick,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const mk=(id,slot,x,y,f)=>({...A.createLocalStockActor(id,{slot,x,y,facing:f}),actorSymbol:id==="kenshin"?618:642,energy:100,energyMax:100,qi:0});
  const rows=[],independent=[];for(const d of [-1,1])for(const [gap,kind] of [[6,"close"],[12,"close"],[17,"close"],[20,"edge"],[25,"edge"],[30,"outside"],[120,"far"],[12,"guard"],[20,"guard"],[25,"guard"],[30,"guard"],[12,"wrong"],[12,"jump8"],[12,"jump10"],[12,"jump12"],[12,"jump14"],[6,"escape"],[12,"escape"],[17,"escape"],[20,"escape"],[23,"escape"],[20,"escapeEarly"]]){
   const strikeTick=kind==="wrong"?5:kind.startsWith("escape")?13:14;let a=mk("kenshin","p2",500,570,kind==="wrong"?-d:d),b=mk("ichigo","p1",500+d*gap,570,-d),freeze=0,tick=0,entry=null,contacts=[],visited=[],stopped=[],sound=[],qi=[];
   for(let outer=1;outer<240;outer++){
    if(freeze>1){freeze--;continue;}tick++;const w=c(tick,outer),i=tick===strikeTick?{attack:true,...(d===1?{right:true}:{left:true})}:{};
    a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,kind==="guard"&&tick<=18?{down:true}:kind.startsWith("jump")&&tick===Number(kind.slice(4))?{jump:true}:kind.startsWith("escape")&&tick>= (kind==="escapeEarly"?12:13)&&tick<=30?(d===1?{right:true}:{left:true}):{},w);
    if(tick===strikeTick)entry={frame:a.frame,active:a.active,gate:a.kenshinCatchGate};
    ({p1:b,p2:a}=h.pushBodies(b,a,w));
    if(a.active==="kenshin-throw"&&a.frame===477&&w.animation&&b.kenshinCatchStopped&&b.hitGap===0){
     const m=pack.attackArea(477,a.x,a.y,a.facing),outside={...m,x:m.x+m.width+1};
     independent.push(T.sampleKenshinThrow1(pack,a,b,outside,w)===null&&T.sampleKenshinThrow1(pack,a,b,null,w)===null);
    }
    const q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    if(a.active==="kenshin-throw"&&a.kenshinThrow.soundFrame!=null)sound.push(a.kenshinThrow.soundFrame);
    if(a.kenshinThrow?.qiDelta)qi.push([a.frame,a.kenshinThrow.qiDelta]);
    if(entry){visited.push(a.frame);if(b.kenshinThrowHold!=null)stopped.push([b.frame,b.kenshinThrowHold,b.hitGap,b.kenshinCatchStopped,b.x,b.y]);}
    for(const z of q.contacts)if(z.attacker==="p2")contacts.push([z.id,z.sourceFrame,z.hitType,z.kind,z.hpBefore,z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y,q.freeze,b.energy]);
    if(entry&&tick>20&&a.active==="move"&&b.active==="move")break;
   }
   rows.push({d,gap,kind,entry,contacts,visited:[...new Set(visited)],stopped:stopped.slice(0,12),sound,qi,end:[a.hp,a.qi,a.energy,b.hp,b.qi,b.energy,a.frame,b.frame]});
  }
  const canvas=document.createElement("canvas");canvas.width=400;canvas.height=400;const ctx=canvas.getContext("2d");let arts=0;
  for(const d of [-1,1])for(let f=471;f<484;f++){ctx.clearRect(0,0,400,400);if(pack.draw(ctx,f,200,200,d)&&ctx.getImageData(0,0,400,400).data.some((x,i)=>i%4===3&&x))arts++;}
  const audio=[475,476].map(f=>{const b=pack.sound(f);return [b.sampleRate,b.length,b.numberOfChannels,b.getChannelData(0).some(x=>x!==0)]});
  const raw=await fetch(new URL("../assets/stock-kenshin-throw1/sound-399.wav",location.href)).then(r=>r.arrayBuffer()),rawPcm=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);
  const exact=pack.sound(476).getChannelData(0).every((x,i)=>x===rawPcm.getChannelData(0)[i]);
  const a=mk("kenshin","p2",500,570,1),b=mk("ichigo","p1",512,570,-1),opts={enabled:true,animation:false,attackBuffer:{left:6},body:pack.bodyArea(471,500,570,1),targetBody:{x:501,y:530,width:20,height:44}};
  const wrong=T.enterKenshinThrow1({...pack},{...a,cachedBodyFrame:1},b,{right:true,attack:true},opts)===null;
  e.dispose();return {rows,arts,audio,exact,wrong,independent};
 });console.log(JSON.stringify(proof));
 assert.equal(proof.arts,26);assert.deepEqual(proof.audio,[[11025,5111,1,true],[11025,4130,1,true]]);assert(proof.exact&&proof.wrong);assert(proof.independent.length>=8&&proof.independent.every(Boolean));
 // At least the signed near routes in both directions must capture and damage.
 for(const d of [-1,1]){const rows=proof.rows.filter(x=>x.d===d);for(const x of rows.filter(x=>x.kind==="close"||x.kind==="edge"&&x.gap===20)){
  assert.deepEqual(x.contacts.map(c=>[c[0],c[1],c[2],c[4]-c[5],c[8]]),[["sh1",472,11,0,24],["sh12",477,6,50,24]]);
  assert.deepEqual(x.sound,[475,476]);assert.deepEqual(x.qi,[[472,5]]);assert.deepEqual(x.end,[1000,13.5,100,950,4,100,1,1]);assert(x.stopped.some(z=>z[0]===777&&z[2]===0&&z[3]));
 }assert(rows.filter(x=>["outside","far","wrong"].includes(x.kind)).every(x=>x.entry.active!=="kenshin-throw"));assert(rows.some(x=>x.kind==="guard"&&x.contacts.some(c=>c[0]==="sh1"&&c[3]==="hit"&&c[9]===100)));assert(rows.filter(x=>["jump8","jump10"].includes(x.kind)).every(x=>x.entry.active==="candidate-j"&&!x.contacts.length));}
}finally{await browser.close();}
