// Verify signed original actor and shot clocks in isolation; the ordinary encounter has its own acceptance.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const p=await b.newPage();await p.route("**/bisha-clock",r=>r.fulfill({contentType:"text/html",body:"<canvas/>"}));await p.goto(new URL("bisha-clock",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalIchigoGroundBisha:load}=await import("./core/original-stock-ichigo-ground-bisha.mjs"),m=await import("./core/stock-ichigo-ground-bisha.mjs"),j=await import("./core/stock-j-action.mjs");
  const pack=await load(),base={id:"ichigo",slot:"p1",alive:true,grounded:true,pose:"idle",inAir:false,active:"move",facing:1,x:370,y:570,frame:1,actionState:0,qi:100,vecX:0};
  const go=(a,input={super:true},pk=pack)=>m.enterIchigoGroundBisha(pk,a,input,{enabled:true});
  const invalid=[go({...base,qi:99.999}),go({...base,inAir:true}),go({...base,slot:"p2"}),go({...base,actorSymbol:1156}),go(base,{super:true,down:true}),go(base,undefined,{...pack})].every(x=>!x);
  // A real signed pack and exactly one bar: later floor actions cannot veto I.
  const mixed=["attack","skill","jump","dash"].map(key=>go(base,{super:true,[key]:true})?.qi);
  // Horizontal J/U belongs to the earlier throw dispatcher, not this standing skill.
  const deferThrow=["left","right"].every(dir=>["attack","skill"].every(key=>!go(base,{super:true,[dir]:true,[key]:true})));
  const low=!go({...base,qi:99.999},{super:true,skill:true});
  let a=go(base),samples=[],markers=[],movement=[],states=[],frozen=true;const stage={left:-10000,right:10000,bottom:600,playerBottom:570};
  let shotChecks=[];for(let k=0;k<400&&a.frame!==1;k++){
   const prev=a;a=m.stepIchigoGroundBisha(pack,prev,{animation:k%2===0,worldRan:!prev.casterOnly});if(a.cue!==null)samples.push([a.cue,pack.cue(a.cue).length]);
   if(prev.casterOnly)frozen&&=prev.x===a.x;
   if(prev.casterOnly!==a.casterOnly||prev.actionState!==a.actionState)states.push([a.frame,a.actionState,a.casterOnly]);
   if([517,527,549].includes(a.frame)&&k%2===0)movement.push([a.vecX,a.dampingX]);
   if(a.issuedAt!==null){
    const q=m.fireIchigoGroundBishaShot(pack,a);markers.push([a.frame,q.symbol,q.x-a.x,q.y-a.y,q.hp,q.vx,a.shine]);
    let step=q,trace=[];for(let n=1;n<=38;n++){step=m.advanceIchigoGroundBishaShot(pack,step,{worldRan:true,animation:true,stage});if([1,3,34,38].includes(n))trace.push([step.frame,step.vx]);}
    const halted=m.advanceIchigoGroundBishaShot(pack,q,{worldRan:false,animation:true,stage})===q;
    let floor=m.advanceIchigoGroundBishaShot(pack,q,{worldRan:true,stage:{...stage,playerBottom:q.y-.01}}),start=floor.frame,n=0,x=floor.x;
    while(floor&&n<18){if(floor.x!==x)throw Error("hit phase drift");n++;floor=m.advanceIchigoGroundBishaShot(pack,floor,{stage,animation:true});}
    const out=m.advanceIchigoGroundBishaShot(pack,q,{stage:{...stage,right:q.x-21},animation:true});
    shotChecks.push({trace,halted,impact:[start,n],out:out===null});
   }
  }
  let c=j.enterStockJAction(base),window=[];while(c.frame<=138&&c.frame!==1){const attached=go({...c,active:"attack"});if(attached)window.push(c.frame);c=j.advanceStockJAction(c,{animation:true});if(!c||c.pose==="idle")break;}
  const down=await import("./core/stock-ichigo-down-u.mjs");let d=down.enterIchigoDownU({...base,qi:150},{down:true,skill:true},{enabled:true}),downWindow=[];
  while(d.frame!==1){
   const granted=go(d);if(granted){downWindow.push(d.frame);if(granted.from!=="down-u"||granted.qi!==d.qi-100)throw Error("wrong actual down-U bisha ownership");}
   if(d.frame>=328){if(go(JSON.parse(JSON.stringify(d)))||go({...d,qi:99.999})||go({...d,actorSymbol:1168}))throw Error("forged/wrong shape or low Qi accepted");}
   d=down.advanceIchigoDownU(d,{animation:true});
  }
  const west=go({...base,facing:-1,pose:"walk",vecX:-6});let w=west;while(w.frame!==530)w=m.stepIchigoGroundBisha(pack,w,{animation:true,worldRan:!w.casterOnly});const wq=m.fireIchigoGroundBishaShot(pack,w);
  const forged=!m.fireIchigoGroundBishaShot(pack,{...w})&&!m.advanceIchigoGroundBishaShot(pack,{...wq},{stage});pack.dispose();
  return {invalid,mixed,deferThrow,low,samples,states,markers,movement,shotChecks,frozen,window,downWindow,west:[west.x,west.qi,wq.x-w.x,wq.y-w.y,wq.vx],forged,revoked:!m.stepIchigoGroundBisha(pack,w,{animation:true})};
 });
 assert(r.invalid&&r.frozen&&r.forged&&r.revoked&&r.deferThrow&&r.low);assert.deepEqual(r.mixed,[0,0,0,0]);assert.deepEqual(r.window,[135,136,137,138]);assert.deepEqual(r.downWindow,Array.from({length:13},(_,i)=>328+i));
 assert.deepEqual(r.states,[[488,12,true],[516,12,false],[580,40,false],[1,0,false]]);
 assert.deepEqual(r.samples.map(x=>x[0]),[488,495,516,519,527,530,544,551]);assert.deepEqual(r.movement,[[3,.3],[3,.3],[3,.3]]);
 const rounded=x=>Number(x.toFixed(4));
 assert.deepEqual(r.markers.map(a=>a.map(rounded)),[[519,107,62.45,-30.95,100,10,9697014],[530,107,57.7,-44.7,100,10,9697014],[551,340,69.45,-40.7,300,20,9697014]]);
 assert.deepEqual(r.west.map(rounded),[367,0,-55.7,-44.7,-10]);for(const s of r.shotChecks)assert(s.halted&&s.out);
 assert.deepEqual(r.shotChecks.map(x=>x.impact),[[5,3],[5,3],[36,10]]);assert.deepEqual(r.shotChecks.map(x=>x.trace[0][1]),[11,11,22]);assert.deepEqual(r.shotChecks[2].trace[2],[1,30]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
