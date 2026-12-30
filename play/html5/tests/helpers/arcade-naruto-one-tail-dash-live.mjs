import assert from "node:assert/strict";
export async function trialOneTailDashLive(p,{read,run,cdp},which){
 let r=await read();const reports=[];
 assert(r.vx>r.x);await p.keyboard.down("d");for(let n=0;n<500&&r.vx-r.x>82;n++)r=await run(8);await p.keyboard.up("d");r=await run(30);assert(r.vx-r.x>=50&&r.vx-r.x<=85,JSON.stringify({x:r.x,vx:r.vx}));
 for(const dir of [1,-1]){
  const key=dir===1?"d":"a",pre=r,audio=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>({...window.wankaiDraw})),frames=new Set(),kids=new Set(),shadow=new Set(),dust=new Set();let seen=false,paid=false,motion=false,brake=false,crossed=false;const victims=new Set();let minCrossGap=Infinity,checkedPairs=0;
  await p.keyboard.down(key);await p.keyboard.down("l");for(let n=0;n<360;n++){r=await run(8);
   if(r.phase==="naruto-yw-dash"){if(r.cross){
    // The real CPU may walk even during cross. renderX is its post-physics
    // pre-pair anchor, not its previous tick: only body push may change x
    // between this anchor and the same tick's post-pair x.
    const pair=await p.evaluate(()=>{const {p1:a,p2:b}=window.bvnStockBleachFirstIntro.ground;return [a.renderX,a.x,b.renderX,b.x]});
    assert.equal(pair[1],pair[0]);assert.equal(pair[3],pair[2]);checkedPairs++;minCrossGap=Math.min(minCrossGap,Math.abs(r.x-r.vx));
   }victims.add(r.vx);crossed||=r.cross&&Math.sign(r.vx-r.x)===-dir;frames.add(r.frame);kids.add(r.formDash.child);motion||=r.frame===38&&r.vec===dir*25&&r.cross&&!r.allow;brake||=r.frame===46&&r.damping===12.5&&!r.cross&&r.allow;paid||=r.energy===pre.energy-20;
    if(!seen){seen=true;await p.keyboard.up("l");await p.keyboard.up(key);}}
   for(const e of r.formDashFx.shadow)shadow.add(e.frame);for(const e of r.formDashFx.dust)dust.add(e.frame);if(seen&&r.phase==="naruto-yw-move"&&!r.formDashFx.shadow.length&&!r.formDashFx.dust.length)break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),audio),draw=await p.evaluate(()=>({...window.wankaiDraw})),report={dir,delta:r.x-pre.x,opponentX:pre.vx,opponentAfter:r.vx,firstGap:pre.vx-pre.x,finalGap:r.vx-r.x,crossed,checkedPairs,minCrossGap,victims:[...victims],seen,paid,motion,brake,frames:[...frames],kids:[...kids],shadow:[...shadow],dust:[...dust],pcm,actors:draw.oneDash-base.oneDash,shadows:draw.oneDashShadow-base.oneDashShadow};reports.push(report);
  console.log(JSON.stringify(report));assert(seen&&paid&&motion&&brake&&crossed&&checkedPairs>5&&minCrossGap<17&&Math.abs(report.delta-dir*218.75)<1e-7&&r.vhp===pre.vhp&&kids.size===6&&frames.has(49)&&shadow.size>=2&&dust.size>10&&pcm.filter(n=>n===17952).length===1&&report.actors>12&&report.shadows>1,JSON.stringify(report));
 }
 assert(Math.abs(reports[0].delta+reports[1].delta)<1e-6);
 const need=which==="si"?300:100;await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<1200&&r.qi<need;n++)r=await run(120);await p.keyboard.up("s");await p.keyboard.up("u");for(let n=0;n<200&&r.phase!=="naruto-yw-move";n++)r=await run(12);
 const qi=r.qi,dir=r.vx>r.x?-1:1,key=dir<0?"a":"d";await p.keyboard.down(key);await p.keyboard.down("l");let dash=false;
 for(let n=0;n<70;n++){r=await run(8);if(r.phase==="naruto-yw-dash"){if(!dash){dash=true;await p.keyboard.up("l");await p.keyboard.up(key);}if(r.frame>=40)break;}}
 assert(dash&&r.cross&&!r.allow&&r.frame>=40&&r.frame<46&&qi>=need);const from=r.frame,pts=[];for(const [i,k] of (which==="si"?["KeyS","KeyI"]:which==="wi"?["KeyW","KeyI"]:["KeyI"]).entries()){
  const z=await p.locator('#local-duel-controls .p1 [data-key="'+k+'"]').boundingBox();assert(z);pts.push({id:81+i,x:z.x+z.width/2,y:z.y+z.height/2});
 }
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});let cast=false,face=false,finish=false;for(let n=0;n<1200;n++){r=await run(10);
  if(r.phase==="naruto-yw-"+which){if(!cast){cast=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert(!r.cross&&!r.dashing&&r.formDash.phase==="cancel"&&r.qi===qi-need);}face||=r.face>=2;}
  if(cast&&r.phase==="naruto-yw-move"&&r.vpose==="idle"){finish=true;break;}}
 console.log(JSON.stringify({from,cast,face,finish,which,qi,endQi:r.qi}));assert(cast&&face&&finish);
 // J4 alone grants a ground dash (the authored frame210 callback). Hold the
 // attack chain naturally, then release J before L; no intervening idle frame.
 await p.keyboard.down("j");for(let n=0;n<560&&!(r.phase==="naruto-yw-chain"&&r.frame>=210&&r.frame<220);n++)r=await run(10);
 assert(r.phase==="naruto-yw-chain"&&r.frame>=210&&r.frame<220);const chain=r.frame,energy=r.energy;
 await p.keyboard.up("j");await p.keyboard.down("l");let switched=false;for(let n=0;n<15;n++){r=await run(7);if(r.phase==="naruto-yw-dash"){switched=true;break;}assert.equal(r.phase,"naruto-yw-chain");}
 await p.keyboard.up("l");assert(switched&&r.frame<=38&&r.energy===energy-20);console.log(JSON.stringify({j4Dash:[chain,r.frame],energy:[energy,r.energy]}));

}
