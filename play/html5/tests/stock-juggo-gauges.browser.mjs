// The stock combat factory before Mode40's practice-only full-Qi refill.
// All movement, ground grants and contacts use ordinary mapped keys.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await p.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{createLocalDuel,stepLocalDuel}=await import("./local-duel-state.mjs"),{bindLocalDuelInput}=await import("./local-duel-input.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"juggo",seat:2,training:true}),h=createTrainingCandidateHooks(e),keys=bindLocalDuelInput(window,{p2Skill:true});if(!h.trackQi||!e.juggoDownU||!e.juggoChain)throw Error("unaccepted actor");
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

 const wanted={
  j:{hp:840,p1:12.8,p2:27.2,miss:0,ids:["k1","k2","k3"]},sj:{hp:900,p1:8,p2:25,miss:5,ids:["kj1"]},wj:{hp:930,p1:5.6,p2:21.9,miss:10,ids:["kj2","kj21"]},
  u:{hp:900,p1:8,p2:15,miss:5,ids:["zh1","zh11"]},su:{hp:810,p1:15.2,p2:34.7,miss:10,ids:["zh21","zh21","zh2","zh22"]},wu:{hp:820,p1:14.4,p2:33.6,miss:5,ids:["zh3","zh32"]}};
 const failures=[];
 for(const miss of [false,true])for(const [cmd,want] of Object.entries(wanted)){
  assert.deepEqual(await p.evaluate(()=>window.fresh()),["ichigo","juggo",0,0]);
  if(miss)await hold("r",{frame:13});else await hold("l",{gap:cmd==="su"?160:32});await advance({count:2});
  await hold(cmd,cmd==="j"?{frame:175}:{count:2});
  const rows=await advance({count:300}),last=rows.at(-1)??[1,null,1000,0,0],hitIds=rows.filter(q=>q[1]).map(q=>q[1]);
  const expected=miss?[1000,0,want.miss]:[want.hp,want.p1,want.p2],actual=last.slice(2);
  console.log(JSON.stringify({cmd,miss,rows,actual,expected}));
  if(JSON.stringify(hitIds)!==JSON.stringify(miss?[]:want.ids)||actual.some((v,i)=>Math.abs(v-expected[i])>1e-7))failures.push({cmd,miss,hitIds,actual,expected});
 }
 assert.deepEqual(failures,[]);
}finally{await b.close();}
