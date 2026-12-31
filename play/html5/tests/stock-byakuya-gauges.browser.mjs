// The stock combat factory before Mode40's practice-only full-Qi refill.
// All movement, ground grants and contacts use ordinary mapped keys.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await p.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{createLocalDuel,stepLocalDuel}=await import("./local-duel-state.mjs"),{bindLocalDuelInput}=await import("./local-duel-input.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"byakuya",seat:2,training:true}),h=createTrainingCandidateHooks(e),keys=bindLocalDuelInput(window,{p2Skill:true});if(!h.trackQi||!e.byakuyaGroundU||!e.byakuyaChain)throw Error("unaccepted actor");
  const createActor=(id,pos)=>({...createLocalStockActor(pos.slot==="p2"?e.id:id,pos),hpMax:1000,qi:0,fzqi:100});
  let w,events;window.fresh=()=>{events=[];w=createLocalDuel({createActor,mode:40,fightTime:-1});return [w.p1.id,w.p2.id,w.p1.qi,w.p2.qi];};
  window.advance=({gap,frame,count})=>{for(let i=0;i<600;i++){const old=w;w=stepLocalDuel(w,keys.sample(),h);const a=w.p1,k=w.p2;
   if(a.energy!==100||k.energy!==100)throw Error("unexpected energy");
   if(w.contacts.length||a.qi!==old.p1.qi||k.qi!==old.p2.qi)events.push([k.frame,w.contacts[0]?.id??null,a.hp,a.qi,k.qi]);
   if(i+1===count||Math.abs(a.x-k.x)<=gap||k.frame===frame)return events;
  }throw Error("timeout "+JSON.stringify({gap,frame,count,last:w.p2.frame,events}));};
 });
 const advance=o=>p.evaluate(o=>window.advance(o),o);
 const keys={j:"Numpad1",u:"Numpad4",w:"ArrowUp",s:"ArrowDown",l:"ArrowLeft",r:"ArrowRight"};
 async function hold(s,o){for(const k of s)await p.keyboard.down(keys[k]);try{return await advance(o);}finally{for(const k of s)await p.keyboard.up(keys[k]);}}
 // Actor script grants and FighterMain.hit/beHit cap rules are independent
 // of the consumer. State both real meters so the practice-only 300 cap cannot
 // hide an extra gain; P1/P2 remain on their original 100 stamina throughout.
 const expected={
  j:[[133,"k1",970,2.4,5.1],[153,"k2",940,4.8,10.2],[171,"k3",890,8.8,18.7]],
  sj:[[192,null,1000,0,10],[196,"kj1",940,4.8,20.2]],
  wj:[[235,null,1000,0,15],[240,"kj21",970,2.4,20.1],[247,"kj2",920,6.4,28.6]],
  u:[[296,null,1000,0,5],[299,"zh1",960,3.2,11.8]],
  su:[[339,null,1000,0,10],[350,"zh2",900,8,25]],
  wu:[[384,null,1000,0,5],[387,"zh3",970,2.4,10.1],[391,"zh3",940,4.8,15.2],[395,"zh3",910,7.2,20.3],[400,"zh32",860,11.2,28.8]]
 };
 for(const miss of [false,true])for(const cmd of Object.keys(expected)){
  assert.deepEqual(await p.evaluate(()=>window.fresh()),["ichigo","byakuya",0,0]);
  if(miss)await hold("r",{frame:13});else await hold("l",{gap:29});await advance({count:2});
  await hold(cmd,cmd==="j"?{frame:174}:{count:2});const events=await advance({count:190});console.log(JSON.stringify({cmd,miss,events}));
  const rows=expected[cmd].filter(r=>!miss||!r[1]);assert.equal(events.length,rows.length);
  for(const [i,r] of rows.entries()){const e=events[i];assert.deepEqual(e.slice(0,3),r.slice(0,3));assert(Math.abs(e[3]-r[3])<1e-7&&Math.abs(e[4]-r[4])<1e-7,JSON.stringify({cmd,miss,got:e,expected:r}));}
 }
}finally{await b.close();}
