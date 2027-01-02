import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),T=await import("./stock-kenshin-neutral-bisha.mjs"),K=await import("./original-stock-kenshin.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),pack=e.kenshinUpperBisha,stage=S.XIANSHI_STAGE,camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  const mk=(id,slot,x,f,qi=100,energy=100)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing:f}),actorSymbol:id==="kenshin"?618:642,energy,energyMax:100,qi});
  const rows=[];for(const d of [-1,1])for(const [gap,kind,qi] of [[100,"near",100],[430,"far",100],[490,"outside",100],[100,"rear",100],[100,"guard",100],[100,"break",100],[100,"high",100],[100,"low",100],[100,"air-near",100],[100,"both-low",100],[100,"both-full",300],[100,"walk-both",300],[100,"poor",99]]){
   let a=mk("kenshin","p2",500,d,qi),b=mk("ichigo","p1",500+d*gap,-d,0,kind==="break"?15:100),freeze=0,tick=0,frames=[],contacts=[],cues=[],black=[],admit=null,hit=null,victimFrames=[],victimEvents=[],minY=570,bodyNone=[],jumpIssued=false,reserve=[],windowSamples=[];
   for(let outer=1;outer<320;outer++){
    if(a.kenshinBisha?.casterOnly){const old=b,prior=tick,n=H.advanceTrainingSasukeCutIn(e,{p1:b,p2:a,tick,outerTick:outer-1,stage,camera,contacts:[]},{animation:outer%2===0});if(!n)throw Error("missing actual upper caster-only");a=n.p2;b=n.p1;black.push([a.frame,n.tick===prior,b===old]);continue;}
    if(freeze>1){freeze--;continue;}tick++;const w={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:outer};
    const i=tick===14?{super:true,up:true,...(kind.startsWith("both")||kind==="walk-both"?{down:true}:{})}:kind==="rear"&&tick>=10&&tick<=13?{[d===1?"left":"right"]:true}:kind==="walk-both"&&tick>=10&&tick<=13?{[d===1?"right":"left"]:true}:{};
    a=h.stepActor(a,b,i,w);const nearAir=kind==="air-near"&&!jumpIssued&&a.frame>=640&&a.frame<642;if(nearAir)jumpIssued=true;b=h.stepActor(b,a,kind==="guard"||kind==="break"?{down:tick<55}:kind==="high"&&tick===2?{jump:true}:kind==="low"&&tick===15||nearAir?{jump:true}:{},w);
    if([644,645].includes(a.frame))windowSamples.push([tick,a.frame,b.frame,b.y,b.inAir,b.cachedBodyFrame]);
    if(tick===14)admit={frame:a.frame,active:a.active,qi:a.qi,from:a.kenshinBisha?.from,facing:a.facing,reserve:a.kenshinBishaReserve??null};
    if(tick>=14){const q=a.kenshinBisha;frames.push(a.frame);if(q?.soundFrame)cues.push(q.soundFrame);if(q?.frame<639)bodyNone.push(q.bodyWarm===false);victimFrames.push(b.frame);minY=Math.min(minY,b.y);if(b.zhao3Events?.length)victimEvents.push(...b.zhao3Events);if(kind==="both-full"&&tick<=20)reserve.push([tick,a.kenshinBishaButton?.left,a.kenshinBishaReserve??null,a.frame,a.qi]);}
    ({p1:b,p2:a}=h.pushBodies(b,a,w));const before=b,q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    for(const z of q.contacts)if(z.attacker==="p2"){contacts.push([z.id,z.sourceFrame,z.hitType,z.kind,z.hpBefore-z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y,q.freeze,b.energy]);hit={before:[before.y,before.facing,before.inAir,before.energy,before.frame],after:[b.y,b.facing,b.inAir,b.actionState,b.energy,b.qi]};}
    if(tick>20&&a.active==="move"&&a.pose==="idle"&&b.active==="move"&&b.pose==="idle")break;
   }
   rows.push({d,gap,kind,qi,admit,frames:[...new Set(frames)],contacts,cues,black:black.length,held:black.every(x=>x[1]&&x[2]),bodyNone:bodyNone.every(Boolean),hit,minY,victimFrames:[...new Set(victimFrames)],victimEvents,reserve,windowSamples,end:[a.frame,a.qi,a.energy,b.hp,b.frame,b.qi,b.energy]});
  }
  const grants=[];for(const [kind,f] of [["j1",160],["j1",162],["j1",164],["j1",167],["j1",168],["j2",180],["j3",203],["dash",28],["dash",29],["dash",31],["dash",32],["guard",829],["air",53]]){
   let a=mk("kenshin","p2",500,1,100),b=mk("ichigo","p1",780,-1,0),didJ2=false,didJ3=false,seen=false,result=null,pressedAt=null,buffer=[];
   for(let tick=1;tick<150;tick++){
    const w={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:tick},i={};
    if(tick===14)Object.assign(i,kind==="dash"?{dash:true}:kind==="air"?{jump:true}:kind==="guard"?{down:true}:{attack:true});
    if(kind==="guard"&&tick>14&&a.frame!==f&&!seen)i.down=true;
    if(["j2","j3"].includes(kind)&&!didJ2&&a.frame===164){i.attack=true;didJ2=true;}
    if(kind==="j3"&&!didJ3&&a.frame===180){i.attack=true;didJ3=true;}
    if(a.frame===f&&!seen){i.super=true;i.up=true;seen=true;pressedAt=tick;}if(seen)i.up=true;
    const old=a.frame;a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,{},w);
    if(seen){buffer.push([tick-pressedAt,old,a.frame,a.kenshinBishaButton?.left]);if(a.active==="kenshin-bisha"||tick-pressedAt>=6){result={kind,f,frame:a.frame,from:a.kenshinBisha?.from??null,qi:a.qi,received:a.active,buffer};break;}}
   }
   grants.push(result??{kind,f,missing:true});
  }
  const repress=[];for(const kind of ["idle","dash"]){let a=mk("kenshin","p2",500,1,300),b=mk("ichigo","p1",800,-1,0),pressed=null,rows=[];for(let t=1;t<100;t++){const w={mode:40,stage,camera,animation:t%2===0,actionEnabled:true,tick:t,outerTick:t},i={};if(kind==="dash"&&t===9)i.dash=true;if(pressed==null&&(kind==="idle"&&t===14||kind==="dash"&&a.frame===29)){pressed=t;Object.assign(i,{super:true,up:true,down:true});}if(pressed!=null&&t-pressed===35)Object.assign(i,{super:true,up:true});a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,{},w);if(pressed!=null)rows.push([t-pressed,a.frame,a.qi,a.kenshinBishaButton?.left,a.kenshinBishaReserve??null]);if(pressed!=null&&t-pressed>=35)break;}repress.push({kind,rows});}
  const a=mk("kenshin","p2",500,1),c={mode:40,stage,camera,animation:false,actionEnabled:true},i={super:true,up:true};const reject=[T.enterKenshinBisha({...e,kenshinUpperBisha:{...e.kenshinUpperBisha}},a,i,c),T.enterKenshinBisha({...e,kenshinUpperBisha:null},a,i,c),T.enterKenshinBisha(e,{...a,id:"konan",actorSymbol:561},i,c),T.enterKenshinBisha(e,{...a,actorSymbol:1411},i,c),T.enterKenshinBisha(e,{...a,slot:"p1"},i,c),T.enterKenshinBisha(e,a,i,{...c,mode:20}),T.enterKenshinBisha(e,a,i,{...c,actionEnabled:false})].every(x=>x===null);
  const canvas=document.createElement("canvas");canvas.width=1000;canvas.height=600;const ctx=canvas.getContext("2d");let art=0;
  for(const d of [-1,1])for(let f=624;f<675;f++){ctx.clearRect(0,0,1000,600);if(pack.draw(ctx,f,500,570,d)&&ctx.getImageData(0,0,1000,600).data.some((x,i)=>i%4===3&&x))art++;}
  const motion=await K.loadOriginalKenshinMotion(),audio=[642,645].map(f=>{const b=pack.sound(f);return [b.sampleRate,b.length,b.numberOfChannels,b.getChannelData(0).some(x=>x!==0)];}),exact=[0,1].every(c=>pack.sound(645).getChannelData(c).every((x,n)=>x===motion.sound(965).getChannelData(c)[n]));
  const area=[-1,1].map(d=>pack.attackArea(644,500,570,d));const missingSuper={...e,kenshinSuperBisha:null},full={...a,qi:300},both={super:true,up:true,down:true};const reserveMissing=T.reservesKenshinSuperBisha(missingSuper,full,both,c)&&!T.enterKenshinBisha(missingSuper,full,both,c);motion.dispose();e.dispose();return {rows,grants,repress,reject,art,audio,exact,area,reserveMissing};
 });console.log(JSON.stringify(proof));assert.equal(proof.art,102);assert.deepEqual(proof.audio,[[11025,15776,1,true],[11025,5184,2,true]]);assert(proof.exact&&proof.reject&&proof.reserveMissing);
 for(const row of proof.rows){
  const hits=row.contacts.map(h=>h.map(x=>Object.is(x,-0)?0:x));
  if(row.kind==="both-full"){assert.equal(row.admit.frame,687);assert.equal(row.admit.qi,0);assert(row.held&&row.black===100);assert(row.contacts.every(h=>["cbs1","cbs2","cbs"].includes(h[0])));continue;}
  if(row.kind==="poor"){assert.equal(row.admit.frame,1);assert.equal(row.admit.qi,row.qi);assert(!row.contacts.length&&!row.black);continue;}
  assert.equal(row.admit.frame,624);assert.equal(row.admit.qi,row.qi-100);assert(row.held&&row.black===24&&row.bodyNone);assert.deepEqual(row.cues,[642,645]);assert.equal(row.end[1],row.qi-100);
  if(["outside","high","low"].includes(row.kind)){assert(!row.contacts.length);assert.equal(row.end[3],1000);}
  else if(row.kind==="guard"){assert.deepEqual(hits,[["sbs",644,6,"block",20,0,0,24,50]]);assert.equal(row.hit.after[3],20);}
  else if(row.kind==="break"){assert.deepEqual(hits,[["sbs",644,6,"break",60,5*row.d,0,30,0]]);assert.equal(row.hit.after[3],21);}
  else if(row.kind==="air-near"){assert.deepEqual(hits,[["sbs",644,6,"hit",400,0,-3,24,100]]);assert(row.hit.before[2]&&row.hit.after[2]);assert.equal(row.hit.before[0],528.75);assert.equal(row.hit.after[1],row.hit.before[1]);assert.equal(row.hit.after[5],20);assert.equal(row.minY,523.5);}
  else{assert.deepEqual(hits,[["sbs",644,6,"hit",400,0,0,24,100]]);assert.equal(row.hit.after[1],row.hit.before[1]);assert.equal(row.hit.after[3],22);assert.equal(row.hit.after[5],20);assert.equal(row.minY,564.75);assert(row.victimFrames.includes(790)&&row.victimFrames.includes(795)&&row.victimFrames.includes(805)&&row.victimFrames.includes(814)&&row.victimFrames.includes(823));}
 }
 for(const x of proof.grants){assert(!x.missing);const yes=x.kind==="j1"&&[162,164,167].includes(x.f)||x.kind==="dash"&&[28,29,31].includes(x.f);assert.equal(x.frame===624,yes,JSON.stringify(x));if(yes)assert(x.from===(x.kind==="j1"?"砍1":"瞬步")&&x.qi===0);}
 for(const x of proof.repress){assert.deepEqual(x.rows[0].slice(1,5),[687,0,6,null]);assert(x.rows.slice(0,35).every(q=>q[1]>=687&&q[2]===0&&q[4]===null));assert(x.rows.at(-1)[1]>=687&&x.rows.at(-1)[2]===0);}
}finally{await browser.close();}
