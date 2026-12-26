import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-minato-assist.mjs",url).href);
 await p.evaluate(async()=>{
  const [M,W,C,H,D,A,PAIR,K,S,N]=await Promise.all(["original-stock-minato-assist","stock-minato-assist-clock","stock-minato-assist-contact","stock-naruto-air-u-heavy-down","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input","xianshi-stage","stock-naruto-j"].map(v=>import("./"+v+".mjs")));
  const g=await M.loadOriginalMinatoAssist(),stage=S.XIANSHI_STAGE,keys=K.bindLocalDuelInput(window,{p1Assist:true});
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  const canvas=document.createElement("canvas");canvas.width=900;canvas.height=610;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let w,state,events,contacts,path,history,samples,paused;const audio=new AudioContext();canvas.onclick=()=>audio.resume();
  function reset(){const init=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage});w={...init,p1:{...init.p1,qi:0,hpMax:1000,fzqi:100},p2:{...init.p2,qi:0,hpMax:1000}};state=W.newTrainingMinato();events=[];contacts=[];path=[];history=[];samples=[];paused=false;keys.reset();}
  function tick(){const k=keys.sample(),animation=(w.outerTick+1)%2===0;
   const l=W.beginTrainingMinatoWall(state,{input:k[0],paused,effectAnimation:animation,media:g,stage});
   if(!paused)w=D.stepLocalDuel(w,k,{trackQi:true,pauseWorld:l.pauseWorld,stepActor(a,v,key,c){
    if(["minato-heavy-down","minato-assist-hurt"].includes(a.active))return W.stepTrainingMinatoVictim(a,c);
    if(a.active==="minato-guard-break")return C.stepMinatoGuardBreak(a,c);
    if(a.minatoResume&&c.animation)a={...a,minatoResume:false,canBeHit:true,isAllowBeHit:true};
    const next=base(a.slot==="p1"?l.beforeActor(a):a,v,key,c);return a.slot==="p1"?l.afterActor(next,c.animation):next;
   },pushBodies:PAIR.pushLocalStockBodies,beforeContacts:l.beforeContacts,resolveContacts(a,v,c){return l.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}});
   const r=l.finish();state=r.state;events.push(...r.evidence.events);contacts.push(...r.evidence.contacts);if(w.p2.frame!==path.at(-1))path.push(w.p2.frame);
   for(const e of r.evidence.events)if(e.type==="actor-sound"){const node=audio.createBufferSource();node.buffer=g.sound(e.frame);node.connect(audio.destination);node.start();samples.push(node.buffer.length);}
   if(state.actor){const a=state.actor;ctx.clearRect(0,0,900,610);g.drawActor(ctx,a.frame,a.x,a.y,a.direct);}
   history.push([state.actor?.frame??null,w.p2.frame,w.p2.facing,w.tick,w.p2.active,w.p2.minatoHeavy?.downLeft??null]);
  }
  reset();window.test={step(n){for(let i=0;i<n;i++)tick();return {actor:state.actor,hp:w.p2.hp,qi:[w.p1.qi,w.p2.qi],fz:w.p1.fzqi,t:w.tick,p2:w.p2.active};},
   result:()=>({events,contacts,path,samples,history,hp:w.p2.hp,x:w.p2.x,qi:[w.p1.qi,w.p2.qi],p2:w.p2.active,actor:state.actor}),reset,pause:v=>paused=v,dispose(){g.dispose();keys.teardown();audio.close();}};
 });
 const step=n=>p.evaluate(n=>window.test.step(n),n),result=()=>p.evaluate(()=>window.test.result()),reset=()=>p.evaluate(()=>window.test.reset());
 const until=async(test,budget=700)=>{for(let i=0;i<budget;i++){const v=await step(1);if(test(v))return v;}throw Error("never reached "+JSON.stringify(await result()).slice(-1400));};
 await p.locator("canvas").click();const call=async()=>{await p.keyboard.down("o");await step(4);await p.keyboard.up("o");};
 await call();let r=await until(z=>z.actor?.cinematic);await p.evaluate(()=>window.test.pause(true));const held=await step(25);assert.equal(held.actor.frame,r.actor.frame);assert.equal(held.t,r.t);await p.evaluate(()=>window.test.pause(false));
 await step(500);const hit=await result();console.log("first",JSON.stringify({contacts:hit.contacts.map(c=>[c.sourceFrame,c.id,c.kind,c.hpAfter]),events:hit.events.map(e=>[e.frame,e.type,e.to??null]),hp:hit.hp,x:hit.x,qi:hit.qi}));
 assert.deepEqual(hit.contacts.map(c=>[c.sourceFrame,c.id,c.kind,c.hpAfter]),[[35,"atm2","hit",980],[75,"atm4","hit",960]]);
 assert(hit.events.some(e=>e.type==="success-branch"&&e.to===62)&&hit.events.some(e=>e.type==="retire"&&e.frame===91&&!e.portal));assert.deepEqual(hit.samples,[9939,8064,7933,4130]);
 assert(!hit.events.some(e=>e.type==="miss-branch")&&hit.history.every(row=>!row[0]||row[0]<92));assert.equal(hit.p2,"move");
 await reset();await p.keyboard.down("ArrowDown");await step(10);await call();await until(z=>z.actor?.frame===50);await p.keyboard.up("ArrowDown");await step(600);
 const miss=await result();console.log("alternate",JSON.stringify({contacts:miss.contacts.map(c=>[c.sourceFrame,c.id,c.kind,c.hpAfter]),path:miss.path,events:miss.events.map(e=>[e.frame,e.type,e.to??null]),hp:miss.hp,qi:miss.qi}));
 assert(miss.contacts[0].kind==="block"&&miss.contacts[0].id==="atm2"&&miss.events.some(e=>e.type==="miss-branch"&&e.to===128));
 assert(!miss.events.some(e=>e.type==="success-branch")&&miss.events.some(e=>e.type==="retire"&&e.frame===170&&!e.portal));

 const downward=miss;
 assert.deepEqual(downward.contacts.map(c=>[c.sourceFrame,c.kind,c.hpAfter]),[[35,"block",999],[140,"hit",994],[144,"hit",989],[148,"hit",984],[152,"hit",979],[156,"hit",974],[160,"hit",954]]);
 assert(downward.history.filter(q=>[1051,1052,1070].includes(q[1])).every(q=>q[2]===-1),"zero launch X must preserve source facing");
 assert(downward.contacts.some(c=>c.kind==="hit"&&c.id==="atm1"&&c.hurtVelocity.x===0&&c.hurtVelocity.y===20));
 assert(downward.path.includes(1051)&&downward.path.includes(1070)&&downward.path.includes(1079)&&!downward.path.includes(1061));
 const downs=downward.history.filter(q=>q[1]===1070);assert(downs.some(z=>z[5]===30)&&downs.some(z=>z[5]===1));assert(downward.p2==="move"&&downward.actor===null);
 await p.evaluate(()=>window.test.dispose());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
