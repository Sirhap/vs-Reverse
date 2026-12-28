import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
const r=await p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");const entry=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),inputs={"down-j":{down:true,attack:true},"up-j":{up:true,attack:true},u:{skill:true},"down-u":{down:true,skill:true},"up-u":{up:true,skill:true}},out=[];
for(const face of [-1,1])for(const [g,input] of Object.entries(inputs)){let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ulquiorra",{...pos,x:500+(pos.slot==="p1"?55*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})}),left=0,slow=0,hits=[];
 for(let i=0;i<440;i++){if(left>0&&--left===0)w.clock.setAnimateFps(30);if(left)slow++;
 const before=w;w=D.stepLocalDuel(w,[{},i===0?input:{}],{...hooks,speedPlus:left?1/3:.5});
 if(w.tick>before.tick&&w.p2.ulquiorraGround?.slowCue){left=30;w.clock.setAnimateFps(20);}
 hits.push(...w.contacts.filter(h=>h.attacker==="p2"));if(i>60&&w.p1.pose==="idle"&&w.p2.pose==="idle")break;}
 out.push({face,g,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity.y]),qi:[w.p2.qi,w.p1.qi],energy:[w.p2.energy,w.p1.energy],slow:slow+(g==="down-j"?1:0),final:[w.p1.frame,w.p2.frame]});
}entry.dispose();return out;});
const exp={"down-j":{hp:[920,820],qi:[38.6,14.4]},"up-j":{hp:[900],qi:[25,8]},u:{hp:[900],qi:[20,8]},"down-u":{hp:[960,920,880],qi:[30.4,9.6]},"up-u":{hp:[880],qi:[25,9.6]}};
for(const q of r){assert.deepEqual(q.hits.map(h=>h[2]),exp[q.g].hp,JSON.stringify(q));for(let i=0;i<2;i++)assert(Math.abs(q.qi[i]-exp[q.g].qi[i])<1e-7,JSON.stringify(q));assert.deepEqual(q.energy,[100,100]);assert.deepEqual(q.final,[1,1]);assert.equal(q.slow,q.g==="down-j"?30:0);}
console.log(JSON.stringify(r));
}finally{await b.close()}
