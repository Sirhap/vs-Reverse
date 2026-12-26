import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-white2-assist.mjs",url).href);
 await p.evaluate(async()=>{
  const [M,W,C,H,D,A,PAIR,K,S,N]=await Promise.all(["original-stock-white2-assist","stock-white2-assist-clock","stock-white2-assist-contact","stock-naruto-air-u-heavy-down","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input","xianshi-stage","stock-naruto-j"].map(v=>import("./"+v+".mjs")));
  const g=await M.loadOriginalWhite2Assist(),stage=S.XIANSHI_STAGE,keys=K.bindLocalDuelInput(window,{p1Assist:true});
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  const canvas=document.createElement("canvas");canvas.width=900;canvas.height=610;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let w,state,events,contacts,path,history,samples,paused;const audio=new AudioContext();canvas.onclick=()=>audio.resume();
  function reset(){const init=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage});w={...init,p1:{...init.p1,qi:0,hpMax:1000,fzqi:100},p2:{...init.p2,qi:0,hpMax:1000}};state=W.newTrainingWhite2();events=[];contacts=[];path=[];history=[];samples=[];paused=false;keys.reset();}
  function tick(){const k=keys.sample(),animation=(w.outerTick+1)%2===0;
   const l=W.beginTrainingWhite2Wall(state,{input:k[0],paused,effectAnimation:animation,media:g,stage,clock:w.clock});
   if(!paused)w=D.stepLocalDuel(w,k,{trackQi:true,speedPlus:l.speedPlus,pauseWorld:l.pauseWorld,stepActor(a,v,key,c){
    if(["white2-heavy-down","white2-assist-hurt"].includes(a.active))return W.stepTrainingWhite2Victim(a,c);
    if(a.active==="white2-guard-break")return C.stepWhite2GuardBreak(a,c);
    if(a.white2Resume&&c.animation)a={...a,white2Resume:false,canBeHit:true,isAllowBeHit:true};
    const next=base(a.slot==="p1"?l.beforeActor(a):a,v,key,c);return a.slot==="p1"?l.afterActor(next,c.animation):next;
   },pushBodies:PAIR.pushLocalStockBodies,beforeContacts:l.beforeContacts,resolveContacts(a,v,c){return l.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}});
   const r=l.finish();state=r.state;events.push(...r.evidence.events.map(e=>({...e,wall:history.length})));contacts.push(...r.evidence.contacts);if(w.p2.frame!==path.at(-1))path.push(w.p2.frame);
   for(const e of r.evidence.events)if(e.type==="actor-sound"){const node=audio.createBufferSource();node.buffer=g.sound(e.frame);node.connect(audio.destination);node.start();samples.push(node.buffer.length);}
   if(state.actor){const a=state.actor;ctx.clearRect(0,0,900,610);g.drawActor(ctx,a.frame,a.x,a.y,a.direct);}
   history.push([state.actor?.frame??null,w.p2.frame,w.p2.facing,w.tick,w.p2.active,w.p2.white2Heavy?.downLeft??null]);
  }
  reset();window.test={drawable:()=>A.localStockDrawable(w.p2),step(n){for(let i=0;i<n;i++)tick();return {actor:state.actor,hp:w.p2.hp,qi:[w.p1.qi,w.p2.qi],fz:w.p1.fzqi,t:w.tick,p2:w.p2.active};},
   result:()=>({events,contacts,path,samples,history,hp:w.p2.hp,x:w.p2.x,qi:[w.p1.qi,w.p2.qi],p2:w.p2.active,actor:state.actor}),reset,pause:v=>paused=v,dispose(){g.dispose();keys.teardown();audio.close();}};
 });
 const step=n=>p.evaluate(n=>window.test.step(n),n),result=()=>p.evaluate(()=>window.test.result()),reset=()=>p.evaluate(()=>window.test.reset());
 const until=async(test,budget=700)=>{for(let i=0;i<budget;i++){const v=await step(1);if(test(v))return v;}throw Error("never reached "+JSON.stringify(await result()).slice(-1400));};
 await p.locator("canvas").click();const call=async()=>{await p.keyboard.down("o");await step(4);await p.keyboard.up("o");};
 await call();let r=await until(z=>z.actor?.cinematic);await p.evaluate(()=>window.test.pause(true));const held=await step(25);assert.equal(held.actor.frame,r.actor.frame);assert.equal(held.t,r.t);await p.evaluate(()=>window.test.pause(false));
 await step(500);const hit=await result();
 assert.deepEqual(hit.contacts.map(c=>[c.sourceFrame,c.id,c.kind,c.hpAfter,c.hurtVelocity.x,c.hurtVelocity.y]),[[40,"atm1","hit",970,-10,-16],[79,"atm3","hit",920,-10,10]]);
 assert.deepEqual(hit.qi,[12,6.4]);assert.deepEqual(hit.samples,[10944,8640,24768]);assert(hit.p2==="move"&&hit.actor===null);
 const slow=hit.events.find(e=>e.type==="slow"),resume=hit.events.find(e=>e.type==="slow-resume");assert(slow.fps===20&&resume.fps===30&&resume.wall-slow.wall===30);
 assert(hit.events.some(e=>e.type==="success-branch"&&e.to===69)&&hit.events.some(e=>e.type==="retire"&&e.frame===96&&e.portal)&&hit.events.filter(e=>e.type==="portal"&&e.symbol===336&&e.sound===20).length===2);
 const [one,two]=hit.events.filter(e=>e.type==="target-position");assert(one.x===one.targetX+50&&one.direct===-1&&two.x===two.targetX+30&&two.y===two.targetY-50&&two.direct===-1&&two.targetY<570);
 assert(hit.path.includes(1046)&&hit.path.includes(1051)&&hit.path.includes(1070)&&hit.path.includes(1079)&&!hit.path.includes(1061));
 assert(hit.history.some(z=>z[1]===1070&&z[5]===30)&&hit.history.some(z=>z[1]===1070&&z[5]===1));
 // Regression: the nonzero F1046 airborne child must not leak into the next static #737 guard.
 await p.keyboard.down("ArrowDown");await step(8);const nextGuard=await p.evaluate(()=>window.test.drawable());await p.keyboard.up("ArrowDown");assert(nextGuard.timeline==="guard"&&nextGuard.childFrame===0&&nextGuard.visualFrame>=1015);
 await reset();await call();await until(r=>r.actor?.frame===32);await p.keyboard.down("ArrowRight");await step(4);await p.keyboard.up("ArrowRight");await p.keyboard.down("ArrowDown");await step(270);await p.keyboard.up("ArrowDown");
 const blocked=await result();assert.deepEqual(blocked.contacts.map(c=>[c.sourceFrame,c.kind,c.hpAfter,c.energyAfter]),[[40,"block",998.5,94]]);
 assert(blocked.events.some(e=>e.type==="just-hit"&&!e.eligible)&&blocked.events.some(e=>e.type==="retire"&&e.frame===55&&e.portal)&&!blocked.events.some(e=>e.type==="success-branch"));assert.deepEqual(blocked.samples,[10944]);
 await reset();await call();await until(r=>r.actor?.frame===32);await p.keyboard.down("ArrowRight");await step(190);await p.keyboard.up("ArrowRight");
 const evade=await result();console.log(JSON.stringify({hp:hit.hp,qi:hit.qi,slow:resume.wall-slow.wall,air:two.targetY,path:hit.path,guard:blocked.hp,evade:evade.contacts.map(c=>[c.sourceFrame,c.kind,c.hpAfter]),out:evade.events.filter(e=>e.type==="retire")}));
 assert(evade.hp===1000&&evade.contacts.length===0&&evade.events.some(e=>e.type==="retire"&&e.frame===55&&e.portal));
 await p.evaluate(()=>window.test.dispose());assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
