import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",u).href);
const r=await p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");const e=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(e),cases=[];
 for(const facing of [-1,1]){let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ulquiorra",{...pos,x:500+(pos.slot==="p2"?40*facing:0),facing:pos.slot==="p1"?facing:-facing}),hp:1000,hpMax:1000,qi:pos.slot==="p2"?300:0,fzqi:100})}),focus=0,shake=0,forms=[],hits=[],hurt=[];
  let canvas=new OffscreenCanvas(800,600).getContext("2d");
  for(let wall=0;wall<900;wall++){const was=w.p2.ulquiorraWanKai,want=!w.p2.ulquiorraWanKai&&w.p2.actorSymbol===814&&w.p2.pose==="idle"&&!hits.length;
   const n=H.advanceTrainingSasukeCutIn(e,w,{animation:wall%2===0});
   w=n??D.stepLocalDuel(w,[{},wall===0?{attack:true,jump:true}:want?{attack:true}:{}],hooks);
   if(w.p2.ulquiorraWanKai){if(w.p2.ulquiorraWanKai.casterOnly)focus++;if(w.p2.ulquiorraWanKai.shake)shake++;forms.push(w.p2.actorSymbol);}
   if(!H.drawTrainingCandidateActor(e,canvas,w.p2))throw Error("missing actor "+w.p2.active+" "+w.p2.frame);
   hits.push(...w.contacts);
   if(hits.length&&w.p2.pose==="idle"&&w.p1.pose==="idle"&&w.p1.hp===970)break;
   if(w.p2.actorSymbol===814&&w.p2.pose==="idle"&&!w.p2.ulquiorraWanKai&&w.p2.qi!==0&&!hits.length)throw Error("qi leaked "+w.p2.qi);
  }
  for(let i=0;i<150;i++){w=D.stepLocalDuel(w,[{attack:i===0},{}],hooks);if(w.p2.active==="candidate-hurt")hurt.push(w.p2.frame);if(hurt.length&&w.p2.pose==="idle")break;}
  cases.push({facing,focus,shake,forms:[...new Set(forms)],hits:hits.map(h=>[h.attacker,h.sourceFrame,h.hitVO.power,h.hpAfter]),hurt:[...new Set(hurt)],hp:w.p2.hp,form:w.p2.actorSymbol,frame:w.p2.frame});
 }e.dispose();return cases;});
for(const x of r){assert.deepEqual(x.forms,[373,814]);assert(x.focus>190&&x.shake>=100);assert(x.hits.some(h=>h[0]==="p2"&&h[1]===123&&h[2]===30&&h[3]===970));assert(x.hurt.includes(897));assert.equal(x.hp,960);assert.equal(x.form,814);assert.equal(x.frame,1);}console.log(JSON.stringify(r));}finally{await b.close();}
