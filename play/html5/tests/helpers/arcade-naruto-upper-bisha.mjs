import assert from "node:assert/strict";
export async function trialNarutoUpperBisha(p){
 const read=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,v=g.p2,c=g.clones.find(c=>c.symbol===518);
  return {reason:g.reason,frame:a.frame,active:a.active,pose:a.pose,qi:a.qi,dqi:v.qi,ax:a.x,x:v.x,y:v.y,hp:v.hp,target:v.pose,fly:v.flyPhase,shots:g.shots.length,cut:a.bishaState?.casterOnly,step:g.tick,face:g.bisha.face,shine:g.bisha.shine?.color,clone:c&&[c.x,c.y,c.frame,c.isAttacking],clones:g.cloneEvents,hits:g.contacts.filter(h=>h.cloneSymbol===518)};});
 const run=async n=>{await p.clock.runFor(n);const r=await read();if(r.reason)throw Error(JSON.stringify(r));return r;};
 await p.keyboard.down("s");await p.keyboard.down("u");let r=await read();
 for(let i=0;i<180&&r.qi<100;i++)r=await run(250);
 assert(r.qi>=100);await p.keyboard.up("s");await p.keyboard.up("u");for(let i=0;i<260&&(r.pose!=="idle"||r.target!=="idle"||r.shots);i++)r=await run(24);
 const initial=r;assert(initial.x-initial.ax>110);const sounds0=await p.evaluate(()=>window.bleachSound.length);
 const cdp=await p.context().newCDPSession(p),points=[];
 for(const [i,code] of ["KeyW","KeyI"].entries()){const q=await p.locator('#local-duel-controls .p1 [data-key="'+code+'"]').boundingBox();assert(q);points.push({x:q.x+q.width/2,y:q.y+q.height/2,id:i+1});}
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});let started=false,held=true,flash=false;const freeze=new Set(),frames=new Set(),cloneFrames=new Set(),anchors=new Set(),ph=new Set();
 for(let i=0;i<900;i++){
  r=await run(16);if(r.active==="naruto-upper-bisha"){started=true;frames.add(r.frame);
   if(held){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});held=false;}
   if(r.cut){freeze.add(r.step+":"+r.x);assert(r.face>=2);}if(r.shine==="#ffffff")flash=true;
  }
  if(r.clone){cloneFrames.add(r.clone[2]);anchors.add(r.clone[0]);if(r.clone[2]>=51)assert(!r.clone[3]);}
  if(r.fly)ph.add(r.fly);
  if(i===40&&!started)throw Error("W+I not consumed: "+JSON.stringify(r));
  if(started&&r.pose==="idle"&&r.target==="idle"&&r.clones.some(v=>v.kind==="remove"))break;
 }
 await cdp.detach();const pcm=await p.evaluate(n=>window.bleachSound.slice(n).filter(z=>!z[1]).map(z=>z[0]),sounds0),draws=await p.evaluate(()=>window.bleachBishaDraw);
 console.log(JSON.stringify({initial,r,frames:[...frames],freeze:[...freeze],anchors:[...anchors],ph:[...ph],draws,pcm}));
 assert(started&&flash&&freeze.size===1&&frames.has(719)&&frames.has(788)&&frames.has(791)&&frames.has(825));
 assert.deepEqual(r.hits.map(h=>[h.frame,h.hitType]),Array.from({length:11},(_,i)=>[8+4*i,i===10?1:2]));assert.deepEqual(r.clones.filter(z=>z.symbol===518).map(z=>[z.kind,z.frame]),[["spawn",1],["remove",72]]);
 assert(anchors.size===1&&cloneFrames.has(51)&&cloneFrames.has(71)&&Math.abs(r.x-[...anchors][0])>10);assert.equal(initial.hp-r.hp,330);
 assert(Math.abs(r.qi-initial.qi+100-42.9)<1e-7&&Math.abs(r.dqi-initial.dqi-26.4)<1e-7);assert(ph.has("get-up")&&ph.has("bounce")&&draws.upper>150&&draws.face>10);
 assert.equal(pcm.filter(s=>s===55872).length,1);assert(pcm.filter(s=>s===8064).length>=10&&pcm.filter(s=>s===9792).length>=10);
}
