// Independent signed local duel, with the same fresh factory as training
// before the training-only auto-refill patch. No edits to live actors.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs");
  const {createLocalStockActor}=await import("./local-duel-actors.mjs");
  const {createLocalDuel,stepLocalDuel}=await import("./local-duel-state.mjs");
  const {bindLocalDuelInput}=await import("./local-duel-input.mjs");
  const entry=await loadOriginalArcadeSecondFighter({id:"itachi",seat:2,training:true});
  const hooks=createTrainingCandidateHooks(entry),keys=bindLocalDuelInput(window,{p2Skill:true});
  if(!hooks?.trackQi||!entry.itachiFollow||!entry.itachiUpJ)throw Error("signed pair");
  const createActor=(id,pos)=>({...createLocalStockActor(pos.slot==="p2"?entry.id:id,pos),hpMax:1000,qi:0,fzqi:100});
  let duel,events;
  window.start=()=>{
   duel=createLocalDuel({createActor,mode:40,fightTime:-1});events=[];
   return [duel.p1.id,duel.p2.id,duel.p1.qi,duel.p2.qi];
  };
  window.advance=({gap,frame,count,contacts,y})=>{
   for(let i=1;i<=420;i++){
    const prev=duel;
    duel=stepLocalDuel(prev,keys.sample(),hooks);
    const {p1:a,p2:b,contacts:h}=duel;
    if(a.energy!==100||b.energy!==100)throw Error("unexpected energy");
    if(h.length||a.qi!==prev.p1.qi||b.qi!==prev.p2.qi)events.push({f:b.frame,id:h[0]?.id??null,kind:h[0]?.kind??null,hp:[a.hp,b.hp],qi:[a.qi,b.qi]});
    if(i===count||Math.abs(a.x-b.x)<=gap||b.frame===frame||b.y<=y||contacts===events.filter(e=>e.id).length)return events;
   }
   throw Error("timeout "+JSON.stringify({gap,frame,count,contacts,events,x:duel.p2.x,f:duel.p2.frame}));
  };
 });
 const advance=o=>page.evaluate(o=>window.advance(o),o);
 const key={k:"Numpad2",j:"Numpad1",u:"Numpad4",w:"ArrowUp",s:"ArrowDown",l:"ArrowLeft",r:"ArrowRight",a:"j"};
 async function hold(cmd,until){
  for(const k of cmd)await page.keyboard.down(key[k]);
  try{return await advance(until);}finally{for(const k of cmd)await page.keyboard.up(key[k]);}
 }
 // FighterMain.hit caps body gains at 15. Bullet.hit uses .1,
 // FighterAttacker.hit uses .13 and FighterMain.beHit uses .08.
 const expected={
  j:[["k1",970,2.4,5.1],["k2",930,5.6,11.9],["k3",850,12,25.5],["k4",750,20,40.5]],
  u:[[373,1000,0,5],["zh1",930,5.6,12]],
  sj:[[248,1000,0,5],["kj1",870,10.4,21.9]],
  su:[["zh2",970,2.4,3.9],["zh21",920,6.4,10.4]],
  wu:[[301,1000,0,10],["zh3",940,4.8,16],["zh32",880,9.6,26.2]],
  wj:[[413,1000,0,10],["k1",1000,6.8,13.2],["kj2",880,16.4,28.2]]
 };
 if(process.env.BVN_ITACHI_AIR_U_GAUGES){
  for(const miss of [false,true]){
   assert.deepEqual(await page.evaluate(()=>window.start()),["ichigo","itachi",0,0]);
   if(!miss)await hold("l",{gap:103});await advance({count:2});
   await hold("k",{y:538});await hold("u",{frame:104});
   const events=await advance({count:135});console.log(JSON.stringify({miss,dive:events}));
   assert.equal(events.length,miss?1:2);
   assert.deepEqual(events[0],{f:104,id:null,kind:null,hp:[1000,1000],qi:[0,5]});
   if(!miss){const h=events[1];assert.equal(h.id,"tz");assert.equal(h.kind,"hit");assert.deepEqual(h.hp,[880,1000]);assert.deepEqual(h.qi,[9.6,20]);}
  }
 }else for(const miss of [false,true])for(const [cmd,gap] of [["j",40],["u",120],["sj",90],["su",90],["wu",55],["wj",36]]){
  assert.deepEqual(await page.evaluate(()=>window.start()),["ichigo","itachi",0,0]);
  if(miss)await hold("r",{frame:12});else await hold("l",{gap});await advance({count:2});
  if(cmd==="j")await hold(cmd,{frame:212});
  else if(cmd==="wu"){await hold(cmd,{frame:310});await hold(cmd,{frame:333});}
  else if(cmd==="wj"&&!miss){await hold(cmd,{frame:416});await hold("a",{frame:451});}
  else await hold(cmd,{count:2});
  const events=await advance({count:145});
  console.log(JSON.stringify({cmd,miss,events}));
  const rows=expected[cmd].filter(([k])=>!miss||typeof k==="number");
  assert.equal(events.length,rows.length);
  for(const [i,[key,hp,q1,q2]] of rows.entries()){
   const e=events[i];assert.equal(e.id??e.f,key);
   assert.equal(e.kind,typeof key==="number"?null:cmd==="wj"&&key==="k1"?"counter":"hit");
   assert.deepEqual(e.hp,[hp,1000]);
   assert(Math.abs(e.qi[0]-q1)<1e-8&&Math.abs(e.qi[1]-q2)<1e-8);
  }
 }
}finally{await browser.close();}
