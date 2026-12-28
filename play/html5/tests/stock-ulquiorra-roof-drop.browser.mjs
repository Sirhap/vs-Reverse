import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",u).href);
const r=await p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
for(const facing of [-1,1]){let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ulquiorra",{...pos,x:500+(pos.slot==="p1"?-300*facing:0),facing:pos.slot==="p2"?facing:-facing}),hp:1000,hpMax:1000,qi:300,fzqi:100,energy:100})}),started=false,roof=null,guard=false,drop=false,rows=[];
for(let i=0;i<300;i++){const a=w.p2,airDash=!started&&a.pose==="jump"&&a.y<490;if(airDash)started=true;if(started&&a.pose==="idle"&&a.y<570&&!roof)roof=a.y;
 const wantDrop=!drop&&a.active==="ulquiorra-guard"&&a.frame===819;if(wantDrop){guard=true;drop=true;}
 w=D.stepLocalDuel(w,[{},i===0?{jump:true}:airDash?{dash:true}:wantDrop?{down:true,jump:true}:roof&&!drop?{down:true}:{}],hooks);rows.push([w.p2.frame,w.p2.y,w.p2.vecY,w.p2.pose,w.p2.move?.jumpState?.jumpTimes]);if(drop&&w.p2.pose==="idle"&&w.p2.y===570)break;}
out.push({facing,roof,guard,drop,rows,final:rows.at(-1)});}entry.dispose();return out;});
for(const x of r){assert(x.roof<570&&x.guard&&x.drop);assert(x.rows.some(q=>q[0]===55&&q[2]===5&&q[4]===0));assert(x.rows.some(q=>q[0]>=60&&q[0]<=64));assert.deepEqual(x.final.slice(0,2),[1,570]);}
console.log(JSON.stringify(r.map(x=>({facing:x.facing,roof:x.roof,drop:x.drop,final:x.final}))));}finally{await b.close();}
