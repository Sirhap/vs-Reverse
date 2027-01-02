import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),T=await import("./stock-kenshin-neutral-bisha.mjs"),M=await import("./stock-kenshin-air-media.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),pack=e.kenshinBisha,stage=S.XIANSHI_STAGE,camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  const mk=(id,slot,x,f,qi=100)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing:f}),actorSymbol:id==="kenshin"?618:642,energy:100,energyMax:100,qi});
  const rows=[];for(const d of [-1,1])for(const [gap,kind,qi] of [[20,"close",100],[100,"near",100],[100,"canonical",100],[220,"mid",100],[430,"far",100],[100,"low",99],[100,"guard",100],[100,"walk",100],[100,"down",300]]){
   const shadowMedia=kind==="far"?M.createKenshinAirMedia(e,{getSfxGain:()=>0}):null,shadowCanvas=document.createElement("canvas");shadowCanvas.width=1000;shadowCanvas.height=600;const shadowCtx=shadowCanvas.getContext("2d");let shadowSeen=0;
   let a=mk("kenshin","p2",500,d,qi);if(kind==="canonical")delete a.actorSymbol;let b=mk("ichigo","p1",500+d*gap,-d),freeze=0,tick=0,frames=[],contacts=[],cues=[],early=null,landing=null,teleport=null,black=[],admit=null,slow=0,slowCue=null,inputs=[];
   for(let outer=1;outer<850;outer++){
    if(a.kenshinBisha?.casterOnly){const old=b,prior=tick,n=H.advanceTrainingSasukeCutIn(e,{p1:b,p2:a,tick,outerTick:outer-1,stage,camera,contacts:[]},{animation:outer%2===0});if(!n)throw Error("missing actual caster-only");a=n.p2;b=n.p1;black.push([a.frame,n.tick===prior,b===old]);if(a.kenshinBisha.soundFrame===542)cues.push(542);continue;}
    if(freeze>1){freeze--;continue;}tick++;const w={mode:40,stage,camera,animation:slow>0?tick%3===0:tick%2===0,actionEnabled:true,tick,outerTick:outer,speedPlus:slow>0?1/3:.5};if(slow>0)slow--;
    const i=tick===14?{super:true,...(kind==="up"?{up:true}:kind==="down"?{down:true}:{})}:kind==="walk"&&tick>=10&&tick<=13?{[d===1?"right":"left"]:true}:{};
    a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,kind==="guard"&&tick<160?{down:true}:{},w);
    if(tick===14)admit={frame:a.frame,active:a.active,qi:a.qi,from:a.kenshinBisha?.from};
    if(tick>=14){const q=a.kenshinBisha;frames.push(a.frame);if(q?.earlyFrom&&!early)early=[q.earlyFrom,a.frame,a.x,b.x,a.vecX];if(q?.slowStart){slow=60;slowCue=[a.frame,outer];teleport=[a.x,b.x,a.facing,a.vecX,a.dampingX];}if(q?.soundFrame===542)cues.push(542);if(q?.branch==="miss"&&!landing)landing=[a.frame,a.vecX,a.dampingX];}
    ({p1:b,p2:a}=h.pushBodies(b,a,w));const q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    if(shadowMedia){shadowMedia.step(w.animation,{worldRan:true,contacts:q.contacts},{p1:b,p2:a});shadowMedia.drawShadows(shadowCtx);shadowSeen=Math.max(shadowSeen,shadowMedia.witness().bishaShadow.captures);}
    for(const z of q.contacts)if(z.attacker==="p2")contacts.push([z.id,z.sourceFrame,z.hitType,z.kind,z.hpBefore-z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y,q.freeze]);
    if(tick>16&&a.active==="move"&&a.pose==="idle"&&b.active==="move"&&b.pose==="idle")break;
   }
   rows.push({d,gap,kind,qi,admit,frames:[...new Set(frames)],contacts,cues,early,landing,teleport,slowCue,shadowSeen,black:black.length,held:black.every(x=>x[1]&&x[2]),end:[a.frame,a.qi,a.energy,b.hp,b.frame,b.qi,b.energy]});shadowMedia?.dispose();
  }
  const grants=[];for(const [kind,f] of [["chain",179],["chain",180],["chain",185],["chain",186],["j1",164],["j3",203],["dash",28],["dash",29],["dash",31],["dash",32],["guard",829],["air",53]]){
   let a=mk("kenshin","p2",500,1,100),b=mk("ichigo","p1",780,-1),didJ2=false,didJ3=false,seen=false,result=null;
   for(let tick=1;tick<150;tick++){
    const w={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:tick},i={};
    if(tick===14)Object.assign(i,kind==="dash"?{dash:true}:kind==="air"?{jump:true}:kind==="guard"?{down:true}:{attack:true});
    if(kind==="guard"&&tick>14&&a.frame!==f)i.down=true;
    if(["chain","j3"].includes(kind)&&!didJ2&&a.frame===164){i.attack=true;didJ2=true;}
    if(kind==="j3"&&!didJ3&&a.frame===180){i.attack=true;didJ3=true;}
    if(a.frame===f&&!seen){i.super=true;seen=true;}
    a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,{},w);
    if(seen){result={kind,f,frame:a.frame,from:a.kenshinBisha?.from??null,qi:a.qi,received:a.active};break;}
   }
   grants.push(result??{kind,f,missing:true});
  }
  const priorities=[];for(const [kind,gap,i] of [["J",100,{super:true,attack:true}],["U",100,{super:true,skill:true}],["catchJ",12,{super:true,right:true,attack:true}],["catchU",12,{super:true,right:true,skill:true}]]){
   let a=mk("kenshin","p2",500,1,100),b=mk("ichigo","p1",500+gap,-1);for(let tick=1;tick<=14;tick++){
    const c={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:tick};a=h.stepActor(a,b,tick===14?i:{},c);b=h.stepActor(b,a,{},c);
   }
   priorities.push([kind,a.active,a.frame,a.qi]);
  }
  const a=mk("kenshin","p2",500,1,100),c={mode:40,stage,camera,animation:false,actionEnabled:true},i={super:true};
  const reject=[T.enterKenshinNeutralBisha({...e,kenshinBisha:{...e.kenshinBisha}},a,i,c),T.enterKenshinNeutralBisha({...e,kenshinBisha:null},a,i,c),T.enterKenshinNeutralBisha(e,{...a,qi:300},{...i,down:true},c),T.enterKenshinNeutralBisha(e,{...a,id:"konan",actorSymbol:561},i,c),T.enterKenshinNeutralBisha(e,{...a,actorSymbol:1411},i,c),T.enterKenshinNeutralBisha(e,{...a,slot:"p1"},i,c),T.enterKenshinNeutralBisha(e,a,i,{...c,mode:20}),T.enterKenshinNeutralBisha(e,a,i,{...c,actionEnabled:false})].every(x=>x===null);
  const canvas=document.createElement("canvas");canvas.width=700;canvas.height=500;const ctx=canvas.getContext("2d");let art=0,blend=0;
  for(const d of [-1,1])for(let f=520;f<616;f++){ctx.clearRect(0,0,700,500);if(pack.draw(ctx,f,350,300,d,Math.max(0,f-555))&&ctx.getImageData(0,0,700,500).data.some((x,i)=>i%4===3&&x))art++;}
  const orig=ctx.drawImage.bind(ctx);ctx.drawImage=(...args)=>{if(ctx.globalCompositeOperation==="screen")blend++;return orig(...args);};for(let age=0;age<11;age++)pack.draw(ctx,555+age,350,300,1,age);
  const audio=pack.sounds(542).map(b=>[b.sampleRate,b.length,b.numberOfChannels,b.getChannelData(0).some(x=>x!==0)]),raw=e.kenshinThrow1.sound(475),exact=pack.sounds(542)[0].getChannelData(0).every((x,n)=>x===raw.getChannelData(0)[n+200]);
  e.dispose();return {rows,grants,reject,priorities,art,blend,audio,exact};
 });console.log(JSON.stringify(proof));
 assert.equal(proof.art,192);assert.equal(proof.blend,6);assert.deepEqual(proof.audio,[[11025,4911,1,true],[44100,39168,2,true]]);assert(proof.exact&&proof.reject);assert.deepEqual(proof.priorities,[["J","kenshin-bisha",520,0],["U","kenshin-bisha",520,0],["catchJ","kenshin-throw",472,105],["catchU","kenshin-throw",489,110]]);
 for(const row of proof.rows){
  if(row.kind==="down"){assert.equal(row.admit.frame,687);assert.equal(row.admit.qi,0);assert(row.held&&row.black===100);assert(row.contacts.every(h=>["cbs1","cbs2","cbs"].includes(h[0])));continue;}
  if(["low","up"].includes(row.kind)){assert.equal(row.admit.active,"move");assert.equal(row.admit.qi,row.qi);assert(!row.contacts.length&&!row.black);continue;}
  assert.equal(row.admit.frame,520);assert.equal(row.admit.qi,0);assert(row.held&&row.black===36);assert.deepEqual(row.cues,[542]);
  if(row.kind==="far"){assert.deepEqual(row.landing,[601,24*row.d,2.4]);assert(!row.early&&!row.teleport&&!row.contacts.length);assert.equal(row.end[3],1000);assert(row.shadowSeen>0);}
  else if(row.kind==="guard"){assert(row.early&&row.teleport&&row.slowCue);assert.deepEqual(row.contacts.map(z=>[z[0],z[1],z[2],z[3],z[4],z[7]]),[...Array.from({length:8},(_,i)=>["bs",558+i*5,1,"block",3,3]),["bs1",598,6,"break",9,30]]);assert.equal(row.end[3],967);}
  else{assert(row.early&&row.early[1]===555&&row.early[4]===0);assert.equal(row.teleport[0]-row.teleport[1],100*row.d);assert.deepEqual(row.teleport.slice(2),[row.d,5*row.d,.2]);assert.equal(row.slowCue[0],556);assert.deepEqual(row.contacts.map(z=>[z[0],z[1],z[2],z[4],z[6]||0,z[7]]),[...Array.from({length:8},(_,i)=>["bs",558+i*5,1,60,0,3]),["bs1",598,6,60,-11,24]]);assert.equal(row.end[3],460);}
  assert.equal(row.end[1],0);
 }
 for(const x of proof.grants){assert(!x.missing);const yes=x.kind==="chain"&&[180,185].includes(x.f)||x.kind==="dash"&&[29,31].includes(x.f);assert.equal(x.frame===520,yes,JSON.stringify(x));if(yes)assert(x.from===(x.kind==="chain"?"砍2":"瞬步")&&x.qi===0);}

}finally{await browser.close();}
