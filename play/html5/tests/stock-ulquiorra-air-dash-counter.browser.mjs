import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",u).href);
const r=await p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
for(const facing of [-1,1])for(const [gap,jframe] of [[270,25],[270,26],[270,27],[350,26]]){let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ulquiorra",{...pos,x:500+(pos.slot==="p1"?gap*facing:0),facing:pos.slot==="p2"?facing:-facing}),hp:1000,hpMax:1000,qi:300,fzqi:100})}),started=false,attack=false,rows=[],hit=null;
for(let wall=0;wall<220;wall++){const a=w.p2,dash=!started&&a.pose==="jump"&&a.y<566&&a.y>535;if(dash)started=true;const strike=!attack&&a.frame===jframe&&a.active==="dash";if(strike)attack=true;
 w=D.stepLocalDuel(w,[strike?{attack:true}:{},wall===0?{jump:true}:dash?{dash:true}:{}],hooks);const n=w.p2;
 if(w.contacts.some(h=>h.attacker==="p1"))hit={prior:[a.frame,a.active,a.airDash,a.isAllowBeHit,a.y],after:[n.frame,n.active,n.y,n.ulquiorraDashReceipt?.phase,n.hp,n.vecY],h:w.contacts[0]};
 rows.push([n.frame,n.active,n.hp,n.y]);if(started&&n.pose==="idle"&&!n.inAir)break;
}out.push({facing,gap,jframe,hit,final:rows.at(-1)});}entry.dispose();return out;});
for(const face of [-1,1]){const a=r.filter(x=>x.facing===face);assert(a.some(x=>x.hit&&x.hit.prior[0]>=29&&x.hit.prior[1]==="dash"&&x.hit.prior[3]&&x.hit.after[0]===831&&x.hit.after[3]==="hurt"&&x.hit.after[4]===960&&x.hit.after[5]===-3));assert(a.some(x=>!x.hit));}
console.log(JSON.stringify(r));}finally{await b.close();}
