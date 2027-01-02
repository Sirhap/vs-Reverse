import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),T=await import("./stock-kenshin-neutral-bisha.mjs"),K=await import("./original-stock-kenshin.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),pack=e.kenshinSuperBisha,stage=S.XIANSHI_STAGE,camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  if(!K.isOriginalKenshinSuperBisha(pack))throw Error("missing signed X5");
  const mk=(id,slot,x,f,qi=300,energy=100)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing:f}),actorSymbol:id==="kenshin"?618:642,energy,energyMax:100,qi});
  const rows=[];for(const d of [-1,1])for(const [gap,kind,qi] of [[25,"near",300],[90,"mid",300],[180,"range",300],[430,"outside",300],[25,"guard",300],[25,"both",300],[25,"low",299],[25,"both-low",100],[25,"walk",300],[25,"walk-both",300],[25,"self-guard",300]]){
   let a=mk("kenshin","p2",500,d,qi),b=mk("ichigo","p1",500+d*gap,-d,0),freeze=0,tick=0,frames=[],contacts=[],cues=[],black=[],admit=null,hit=null,victimFrames=[],body=[],markers=[];
   for(let outer=1;outer<550;outer++){
    if(a.kenshinBisha?.casterOnly){const old=b,prior=tick,n=H.advanceTrainingSasukeCutIn(e,{p1:b,p2:a,tick,outerTick:outer-1,stage,camera,contacts:[]},{animation:outer%2===0});if(!n)throw Error("missing actual super caster-only");a=n.p2;b=n.p1;black.push([a.frame,n.tick===prior,b===old]);if(a.kenshinBisha.soundFrame&&cues.at(-1)!==a.kenshinBisha.soundFrame)cues.push(a.kenshinBisha.soundFrame);continue;}
    if(freeze>1){freeze--;continue;}tick++;const w={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:outer};
    const i=tick===14?{super:true,down:true,...(kind.startsWith("both")||kind==="walk-both"?{up:true}:{})}:kind.startsWith("walk")&&tick>=10&&tick<=13?{[d===1?"right":"left"]:true}:kind==="self-guard"&&tick>=2&&tick<14||kind==="low"&&tick>14&&tick<=20?{down:true}:{};
    a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,kind==="guard"?{down:true}:{},w);
    if(tick===14)admit={frame:a.frame,active:a.active,qi:a.qi,from:a.kenshinBisha?.from??null,group:a.kenshinBisha?.group??null,state:a.actionState};
    if(tick>=14){const q=a.kenshinBisha;frames.push(a.frame);if(q?.soundFrame&&cues.at(-1)!==q.soundFrame)cues.push(q.soundFrame);if(q)body.push([a.frame,q.bodyWarm]);if(q&&pack.attackArea(a.frame,a.x,a.y,a.facing))markers.push([a.frame,b.frame,b.x,b.y,b.hitGap,b.canBeHit,b.isAllowBeHit]);victimFrames.push(b.frame);}
    ({p1:b,p2:a}=h.pushBodies(b,a,w));const q=h.resolveContacts(b,a,w);b=q.p1;a=q.p2;freeze=q.freeze;
    for(const z of q.contacts)if(z.attacker==="p2")contacts.push([z.id,z.sourceFrame,z.hitType,z.kind,z.hpBefore-z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y,q.freeze,b.energy,b.actionState,b.hurtHold,b.hitGap,b.qi]);
    if(tick>150&&a.active==="move"&&a.pose==="idle"&&(b.active==="move"||kind==="guard"))break;
   }
   rows.push({d,gap,kind,qi,admit,frames:[...new Set(frames)],contacts,cues,black:black.length,held:black.every(x=>x[1]&&x[2]),body:[...new Map(body).entries()],victimFrames:[...new Set(victimFrames)],markers,end:[a.frame,a.qi,a.energy,b.hp,b.frame,b.qi,b.energy]});
  }
  const grants=[];for(const [kind,f] of [["dash",28],["dash",29],["dash",31],["dash",32],["j1",164],["j2",180],["j3",203],["air",53],["guardRecover",837]]){
   let a=mk("kenshin","p2",500,1),b=mk("ichigo","p1",800,-1,0),didJ2=false,didJ3=false,seen=false,result=null,pressedAt=null,buffer=[],guardHeld=false;
   for(let tick=1;tick<150;tick++){
    const w={mode:40,stage,camera,animation:tick%2===0,actionEnabled:true,tick,outerTick:tick},i={};
    if(tick===14)Object.assign(i,kind==="dash"?{dash:true}:kind==="air"?{jump:true}:kind==="guardRecover"?{down:true}:{attack:true});
    if(kind==="guardRecover"&&tick>14&&!guardHeld){if(a.frame===831)guardHeld=true;else i.down=true;}
    if(["j2","j3"].includes(kind)&&!didJ2&&a.frame===164){i.attack=true;didJ2=true;}
    if(kind==="j3"&&!didJ3&&a.frame===180){i.attack=true;didJ3=true;}
    if(a.frame===f&&!seen){i.super=true;i.down=true;seen=true;pressedAt=tick;}if(seen)i.down=true;
    const old=a.frame;a=h.stepActor(a,b,i,w);b=h.stepActor(b,a,{},w);
    if(seen){buffer.push([tick-pressedAt,old,a.frame,a.kenshinBishaButton?.left]);if(a.active==="kenshin-bisha"||tick-pressedAt>=6){result={kind,f,frame:a.frame,from:a.kenshinBisha?.from??null,qi:a.qi,received:a.active,buffer};break;}}
   }
   grants.push(result??{kind,f,missing:true});
  }
  let defender=mk("kenshin","p2",500,-1),attacker=mk("ichigo","p1",480,1,0),guardHit=null,paid=false;
  for(let t=1;t<100;t++){
   const w={mode:40,stage,camera,animation:t%2===0,actionEnabled:true,tick:t,outerTick:t};
   if(defender.defenseHiting&&!guardHit){const before=[defender.frame,defender.defenseHiting,defender.hitGap,defender.qi];defender=h.stepActor(defender,attacker,{down:true,super:true},w);guardHit={before,after:[defender.frame,defender.active,defender.qi,defender.kenshinBisha?.group??null],paid};break;}
   defender=h.stepActor(defender,attacker,{down:true},w);attacker=h.stepActor(attacker,defender,t===14?{attack:true}:{},w);({p1:attacker,p2:defender}=h.pushBodies(attacker,defender,w));const q=h.resolveContacts(attacker,defender,w);attacker=q.p1;defender=q.p2;paid=paid||q.contacts.some(z=>z.attacker==="p1"&&z.target==="p2"&&z.kind==="block");
  }
  const a=mk("kenshin","p2",500,1),c={mode:40,stage,camera,animation:false,actionEnabled:true},i={super:true,down:true};
  const reject=[T.enterKenshinBisha({...e,kenshinSuperBisha:{...e.kenshinSuperBisha}},a,i,c),T.enterKenshinBisha({...e,kenshinSuperBisha:null},a,i,c),T.enterKenshinBisha(e,{...a,id:"konan",actorSymbol:561},i,c),T.enterKenshinBisha(e,{...a,actorSymbol:1411},i,c),T.enterKenshinBisha(e,{...a,slot:"p1"},i,c),T.enterKenshinBisha(e,a,i,{...c,mode:20}),T.enterKenshinBisha(e,a,i,{...c,actionEnabled:false})].every(x=>x===null);
  const canvas=new OffscreenCanvas(1000,600),ctx=canvas.getContext("2d");let art=0;for(const d of [-1,1])for(let f=687;f<=805;f++){ctx.clearRect(0,0,1000,600);if(pack.draw(ctx,f,500,570,d)&&ctx.getImageData(0,0,1000,600).data.some((x,i)=>i%4===3&&x))art++;}
  const cues=[734,741,746,776,801].flatMap(f=>pack.sounds(f).map(b=>[f,b.sampleRate,b.length,b.numberOfChannels,b.getChannelData(0).some(x=>x!==0)]));
  const area=[-1,1].map(d=>[741,744,776].map(f=>pack.attackArea(f,500,570,d)));
  const raw={};for(const id of [57,154,263,237,443]){const data=await fetch(new URL(`../assets/stock-kenshin-super-bisha/sound-${id}.wav`,location.href)).then(r=>r.arrayBuffer());raw[id]=await new OfflineAudioContext(id===443?2:1,1,11025).decodeAudioData(data);}
  const exact=[[734,57],[746,263],[801,443]].every(([f,id])=>Array.from({length:raw[id].numberOfChannels},(_,ch)=>pack.sound(f).getChannelData(ch).every((x,n)=>x===raw[id].getChannelData(ch)[n])).every(Boolean))&&[237,154].every((id,i)=>pack.sounds(776)[i].getChannelData(0).every((x,n)=>x===raw[id].getChannelData(0)[n]))&&[20369,20665].every((gain,ch)=>pack.sound(741).getChannelData(ch).every((x,n)=>x===Math.fround(raw[154].getChannelData(0)[n]*gain/32768)));
  e.dispose();return {rows,grants,guardHit,reject,art,cues,area,exact};
 });console.log(JSON.stringify(proof));assert.equal(proof.art,238);assert.deepEqual(proof.cues,[[734,11025,7488,1,true],[741,11025,4130,2,true],[746,11025,23641,1,true],[776,11025,5760,1,true],[776,11025,4130,1,true],[801,11025,5184,2,true]]);assert(proof.reject&&proof.exact);assert(proof.guardHit?.paid&&proof.guardHit.before[1]&&proof.guardHit.after[2]===300&&proof.guardHit.after[3]===null);
 for(const row of proof.rows){const h=row.contacts,d=row.d;
  if(row.kind==="low"){assert.equal(row.admit.group,null);assert.equal(row.end[1],299);assert(!h.length&&!row.black);continue;}
  if(row.kind==="walk"){assert.equal(row.admit.group,null);assert.equal(row.admit.qi,300);assert(h.every(v=>!v[0].startsWith("cbs")));continue;}
  if(row.kind==="both-low"||row.kind==="walk-both"){assert.equal(row.admit.group,"upper");assert.equal(row.admit.qi,row.qi-100);assert.deepEqual(h.map(v=>[v[0],v[4]]),[["sbs",400]]);continue;}
  assert.equal(row.admit.frame,687);assert.equal(row.admit.qi,0);assert.equal(row.admit.state,13);assert(row.held&&row.black===100);assert.deepEqual(row.cues,[734,741,746,776,801]);assert(row.body.every(([f,w])=>f===1||w===(f>=779)));assert.equal(row.end[0],1);assert.equal(row.end[1],0);assert.equal(row.end[2],100);
  if(row.kind==="outside"||row.kind==="range"){assert(!h.length);assert.equal(row.end[3],1000);continue;}
  if(row.kind==="self-guard")assert.equal(row.admit.from,"防御");
  const mid=row.kind==="mid",guard=row.kind==="guard",start=mid?744:745;
  const expected=[...(!mid?[["cbs1",741,6,guard?"block":"hit",guard?15:300,-3*d,0,24]]:[]),...Array.from({length:7},(_,i)=>["cbs2",start+i*4,2,guard?"block":"hit",guard?.5:10,-d,0,3]),["cbs",776,5,guard?"break":"hit",guard?60:400,(guard?10:20)*d,guard?0:-16,guard?30:24]];assert.deepEqual(h.map(v=>v.slice(0,8).map(x=>Object.is(x,-0)?0:x)),expected);assert.equal(row.end[3],guard?921.5:mid?530:230);
  if(!guard){assert(h.slice(0,-1).every(v=>v[9]===21&&v[10]===33&&v[11]===4));assert.equal(h.at(-1)[9],22);assert(row.victimFrames.includes(790)&&row.victimFrames.includes(805)&&row.victimFrames.includes(823));assert(Math.abs(row.end[5]-(mid?25.6:45.6))<1e-10);}else{assert.deepEqual(h.map(v=>v[8]),[50,48,46,44,42,40,38,36,0]);assert.equal(h.at(-1)[9],21);}
 }
 for(const x of proof.grants){assert(!x.missing);const yes=x.kind==="dash"&&[28,29,31].includes(x.f)||x.kind==="guardRecover";assert.equal(x.frame===687,yes,JSON.stringify(x));if(yes)assert(x.from===(x.kind==="guardRecover"?"防御":"瞬步")&&x.qi===0);}

}finally{await browser.close()}
