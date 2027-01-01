import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.route("**/super-clock",r=>r.fulfill({body:"<canvas/>",contentType:"text/html"}));await p.goto(new URL("super-clock",url).href);
 const res=await p.evaluate(async()=>{
  const {loadOriginalIchigoSuperBisha}=await import("./core/original-stock-ichigo-super-bisha.mjs"),m=await import("./core/stock-ichigo-super-bisha.mjs"),j=await import("./core/stock-j-action.mjs"),j2=await import("./core/stock-j-chain-action.mjs"),u=await import("./core/stock-ichigo-down-u.mjs");
  const pack=await loadOriginalIchigoSuperBisha(),a={id:"ichigo",slot:"p1",alive:true,active:"move",pose:"idle",frame:1,actionState:0,grounded:true,inAir:false,x:400,y:570,facing:1,qi:300,vecX:0,vec2X:0};
  const go=(o,input={super:true,down:true})=>m.enterIchigoSuperBisha(pack,o,input,{enabled:true});
  const rejects=[go({...a,pose:"walk"}),go({...a,qi:299.999}),go({...a,inAir:true}),go({...a,actorSymbol:1156}),go(a,{super:true,up:true}),go(a,{super:true,down:true,attack:true,right:true})].every(x=>!x);
  const mixed=["attack","skill","jump","dash"].map(key=>go(a,{super:true,down:true,[key]:true})?.qi);
  const v={id:"naruto",slot:"p2",alive:true,hp:1000,qi:0,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,actionState:0,grounded:true,x:414,y:570,facing:-1,hitGap:0,energy:100};let link=[],down=[];
  let j1=j.enterStockJAction(a);while(j1.frame<135)j1=j.advanceStockJAction(j1,{animation:true});let two=j2.enterStockJChainAction(j1);
  while(two.frame!==1){if(go({...two,active:"attack"}))link.push(two.frame);two=j2.advanceStockJChainAction(two,{animation:true});}
  let du=u.enterIchigoDownU(a,{down:true,skill:true},{enabled:true});while(du.frame!==1){if(go(du))down.push(du.frame);du=u.advanceIchigoDownU(du,{animation:true,target:v});}
  let facts=[];for(const facing of [-1,1]){
   let s=go({...a,facing}),walls=0,focus=[],cues=[],shine=[],rows=[],src=null;
   for(let i=0;i<190&&s.frame!==1;i++){
    const old=s;s=m.stepIchigoSuperBisha(pack,s,{animation:i%2===0,worldRan:!s.casterOnly});if(old.casterOnly){walls++;if(old.x!==s.x)throw Error("private clock moved");}
    if(old.focusOne!==s.focusOne)focus.push(s.frame);if(s.sound)cues.push([s.frame,s.sound]);if(s.shines)shine.push([...s.shines]);
    if(i%2===0&&s.frame>=695&&s.frame<=716){const hit=(d,states={})=>m.probeIchigoSuperBishaHit(pack,s,{...v,...states,facing:states.facing??-facing,x:s.x+d*facing},{animation:true});
     const normal=[35,300,600,900].map(d=>!!hit(d));rows.push([s.frame,...normal]);if(s.frame===695){
      const g={active:"guard",pose:"guard",actionState:20,frame:1018,cachedBodyFrame:1018,defenseActive:true,defenseType:1};
      const h=hit(35),guard=hit(35,{...g,energy:50}),broken=hit(35,{...g,energy:49.999}),rear=hit(35,{...g,facing});
      src=[h.hpAfter,h.hurtVelocity.x,h.ownerQiDelta,h.targetQiDelta,guard?.hpAfter,guard?.energyAfter,guard?.hitGap,broken?.hpAfter,broken?.vectorX,broken?.hitGap,rear?.kind];
     }}
   }facts.push({walls,focus,cues,shine,src,intervals:[1,2,3,4].map(i=>rows.filter(r=>r[i]).map(r=>r[0])),end:s.frame});
  }pack.dispose();return {mixed,rejects,link,down,facts};
 });
 assert(res.rejects);assert.deepEqual(res.mixed,[0,0,0,0]);assert.deepEqual(res.link,Array.from({length:8},(_,i)=>152+i));assert.deepEqual(res.down,Array.from({length:13},(_,i)=>328+i));
 for(const [i,f] of res.facts.entries()){const d=i?1:-1;assert.deepEqual([f.walls,f.focus,f.cues,f.shine,f.end],[32,[674,690],[[674,4],[675,410],[695,432]],[[9697014,16777215]],1]);
  assert.deepEqual(f.src,[550,40*d,0,20,977.5,0,8,932.5,10*d,10,"hit"]);assert(f.intervals[0].includes(695));assert(f.intervals[1][0]>695&&f.intervals[2][0]>f.intervals[1][0]);assert.deepEqual(f.intervals[3],[]);
 }console.log(JSON.stringify(res));
}finally{await b.close();}
