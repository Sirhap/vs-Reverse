import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-ulquiorra-wankai.mjs",u).href);
const r=await p.evaluate(async()=>{const M=await import("./original-stock-ulquiorra.mjs"),C=await import("./stock-ulquiorra-wankai.mjs"),J=await import("./stock-ulquiorra-first-j.mjs");
 const [pack,opening]=await Promise.all(["wankai","guiren-opening"].map(g=>M.loadOriginalUlquiorraWanKai(g))),input={attack:true,jump:true},cases=[];
 for(const facing of [-1,1]){
 const a={id:"ulquiorra",actorSymbol:373,slot:"p2",alive:true,grounded:true,pose:"idle",actionState:0,active:"move",frame:1,x:500,y:570,facing,qi:300,vecX:0,vecY:0};
 const early=J.stepUlquiorraFirstJ(J.enterUlquiorraFirstJ(a,{attack:true},{alive:true,grounded:true}),{animation:true});
 for(const form of [a,{...a,...early,active:"candidate-j",candidateJ:early}]){let s=C.pollUlquiorraWanKai(pack,form,input).state,n=0,focus=0,shake=0,cues=[],handoff=null,resume=null;
 while(s.pose!=="idle"&&n++<300){if(s.casterOnly)focus++;if(s.shake)shake++;const check=C.stepUlquiorraWanKai(pack,opening,s,{animation:true,paused:true});if(check!==s)throw Error("pause");const z=C.stepUlquiorraWanKai(pack,opening,s,{animation:true,worldRan:!s.casterOnly});for(const c of z.cues)cues.push([z.frame,c]);if(z.actorSymbol!==s.actorSymbol)handoff=z.frame;if(s.casterOnly&&!z.casterOnly)resume=z.frame;s=z;}
 cases.push({facing,from:s.from,n,focus,shake,cues,handoff,resume,target:s.actorSymbol,frame:s.frame,qi:s.qi,x:s.x,allowed:s.canBeHit});}
 if(C.pollUlquiorraWanKai(pack,a,{...input,down:true})||C.pollUlquiorraWanKai(pack,{...a,inAir:true},input)||C.pollUlquiorraWanKai(pack,{...a,actorSymbol:814},input)||C.pollUlquiorraWanKai(pack,{...a,qi:299},input)?.state)throw Error("invalid transform admitted");
 if(C.pollUlquiorraWanKai(pack,{...a,active:"candidate-j",frame:119,candidateJ:{...early}},input))throw Error("fake early J admitted");
 }
 pack.dispose();opening.dispose();return cases;});
for(const s of r){assert.equal(s.target,814);assert.equal(s.frame,1);assert.equal(s.qi,0);assert.equal(s.handoff,992);assert.equal(s.resume,1048);assert.equal(s.focus,101);assert.equal(s.shake,53);assert(s.allowed);assert.deepEqual(s.cues,[[1100,"transform-flash"],[1108,1108],[992,"handoff"],[993,993]]);}
console.log(JSON.stringify(r));}finally{await b.close();}
