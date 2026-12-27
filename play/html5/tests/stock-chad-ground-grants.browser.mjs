import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const moves={
 chain:["Numpad1"],downJ:["ArrowDown","Numpad1"],downU:["ArrowDown","Numpad4"],
 j1:["Numpad1"],"up-j":["ArrowUp","Numpad1"],"ground-u":["Numpad4"],"down-u":["ArrowDown","Numpad4"],"up-u":["ArrowUp","Numpad4"]
},entry={j1:162,"up-j":402,"ground-u":314,"down-u":360,"up-u":429};
const grants=[
 ["chain","ground-u",169,174],["chain","ground-u",205,209],["chain","ground-u",231,236],
 ["chain","down-u",231,236],["chain","up-j",205,209],
 ["downJ","j1",280,284],["downJ","ground-u",280,284],["downJ","up-j",280,284],
 ["downU","up-u",385,392],["downU","up-j",385,392]
];
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const pack=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(pack),input=K.bindLocalDuelInput(window,{p2Skill:true});let w;
  window.reset=(d,from)=>{w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p2"?500:500+(from==="downJ"?72:350)*d,facing:pos.slot==="p2"?d:-d}),hp:1000,hpMax:1000,qi:0,fzqi:100})});};
  window.until=(target,count)=>{for(let i=0;i<count;i++){w=D.stepLocalDuel(w,input.sample(),hooks);if(w.p2.frame===target)break;}return [w.p2.active,w.p2.frame,w.p2.x,w.p2.vecX,w.p2.vec2X??0,w.freeze,w.tick];};
 });
 const keys=new Set();async function press(set){for(const k of [...keys])if(!set.includes(k)){await p.keyboard.up(k);keys.delete(k);}for(const k of set)if(!keys.has(k)){await p.keyboard.down(k);keys.add(k);}}
 const passed=[];for(const d of [-1,1])for(const [from,to,lo,end] of grants)for(const frame of [lo-1,lo,end-1,end]){
  await press([]);await p.evaluate(([d,f])=>window.reset(d,f),[d,from]);await press(moves[from]);
  if(from==="chain"){const latch=frame<180?164:frame<220?201:225;assert.equal((await p.evaluate(f=>window.until(f,560),latch))[1],latch);await press([]);}
  const before=await p.evaluate(f=>window.until(f,560),frame);assert.equal(before[1],frame,JSON.stringify([d,from,to,frame,before]));
  await press(moves[to]);const after=await p.evaluate(()=>window.until(-1,1));
  const active=to==="j1"?"candidate-j":"chad-"+to,allowed=frame>=lo&&frame<end;
  const did=after[0]===active&&[entry[to],entry[to]+1].includes(after[1]);
  assert.equal(did,allowed,JSON.stringify([d,from,to,frame,before,after]));
  if(allowed){assert.equal(after[6],before[6]+1);assert(Math.abs(after[2]-before[2]-(before[3]+before[4])*.5)<1e-7,JSON.stringify([d,from,to,frame,before,after]));}
  passed.push([d,from,to,frame,did]);
 }
 console.log(JSON.stringify({count:passed.length,allowed:passed.filter(v=>v[4]).length,transitions:grants}));
}finally{await b.close();}
