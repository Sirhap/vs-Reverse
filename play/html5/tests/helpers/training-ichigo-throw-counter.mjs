import assert from "node:assert/strict";

export function observeIchigoThrowCounter(){
  const marks={draws:[],audio:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const imageIds={"171/161":"throw","134/630":"catch","59/184":"ordinary-hit"};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const r=Reflect.apply(draw,this,[im,...args]),kind=imageIds[im.width+"/"+im.height];
    if(this.canvas.id==="duel"&&kind&&args.length===8)marks.draws.push(kind);
    return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&b)marks.audio.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
    return r;
  };
  Object.defineProperty(window,"__ichigoThrowCounter",{get:()=>({draws:marks.draws.slice(),audio:marks.audio.slice()})});
}

export async function verifyIchigoThrowCounter({p,waitFight}){
  const w=async(fn,label)=>(await waitFight(fn,label)).last;
  const rows=async()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const media=()=>p.evaluate(()=>__ichigoThrowCounter);
  const gap=r=>r.p2.x-r.p1.x;
  const idle=r=>r?.actionEnabled&&r.worldRan&&r.p1.frame===1&&r.p2.frame===1&&!r.p1.j&&!r.p2.j&&r.p1.hp===1000&&r.p2.hp===1000;
  await w(idle,"fresh default Ichigo/Naruto idle");
  const before=await media();
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  let near;
  try{near=await w(r=>r?.worldRan&&r.p1.right&&r.p2.left&&gap(r)<=27.5,"actual body-edge approach");}
  finally{await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");}
  // The original animation tick is even in this untouched world. Align by
  // at most one legal neutral world so Naruto J first displays F129.
  const pre=near.world%2===0?await w(r=>r.worldRan&&r.world===near.world+1,"ordinary neutral alignment"):near;
  assert(pre.world%2===1&&gap(pre)>0&&gap(pre)<=27.5&&pre.p1.y===570&&pre.p2.y===570);
  assert.deepEqual([pre.p1.facing,pre.p2.facing],[1,-1]);
  await p.keyboard.down("Numpad1");
  let opening;
  try{opening=await w(r=>r.worldRan&&r.world>pre.world&&r.p2.j&&r.p2.frame===129,"Naruto real J F129");}
  finally{await p.keyboard.up("Numpad1");}
  assert.equal(opening.world,pre.world+1);
  const phase=await w(r=>r.worldRan&&r.world===opening.world+4&&r.p2.frame===131,"exact four live worlds to Naruto F131");
  assert(!phase.p2.j&&phase.p1.frame===1&&phase.p1.hp===1000&&phase.p2.hp===1000);
  const prep=(await rows()).filter(r=>r.worldRan&&r.world>=opening.world&&r.world<=phase.world);
  assert.deepEqual(prep.map(r=>r.p2.frame),[129,129,130,130,131]);
  await p.keyboard.down("d");await p.keyboard.down("j");
  let entered;
  try{entered=await w(r=>r.worldRan&&r.world>phase.world&&r.p1.frame===405&&r.p1.j&&r.p1.right,"P1 original direction J F405");}
  finally{await p.keyboard.up("j");await p.keyboard.up("d");}
  assert.deepEqual([entered.world,entered.p2.frame,entered.p1.trainingCatch],[phase.world+1,131,"spent"]);
  const hit=await w(r=>r.worldRan&&r.world>entered.world&&r.contacts.length>0,"both signed contacts on one actual world");
  assert.equal(hit.world,entered.world+1);
  assert.deepEqual(hit.contacts.map(c=>[c.id,c.attacker,c.target,c.sourceFrame,c.victimFrame,c.hitType,c.hpBefore,c.hpAfter]),
    [["sh1","p1","p2",406,132,11,1000,1000],["k1","p2","p1",132,406,2,1000,980]]);
  assert.deepEqual(hit.contacts.map(c=>c.effect.symbolId),[397,662]);
  assert(hit.contacts.every(c=>c.hitRect?.width>0&&c.hitRect?.height>0));
  assert.deepEqual([hit.p1.frame,hit.p2.frame,hit.p1.actionState,hit.p2.actionState,hit.p1.hp,hit.p2.hp],[777,1033,21,21,980,1000]);
  // The public witness lacks generic freeze. Original freeze=3 includes the
  // contact world itself: exactly two outer callbacks don't advance world.
  const resumed=await w(r=>r.worldRan&&r.world>hit.world,"thaw after the last 50ms ordinary counter");
  assert.deepEqual([resumed.tick,resumed.world],[hit.tick+3,hit.world+1]);
  const freezeRows=(await rows()).filter(r=>r.tick>hit.tick&&r.tick<=resumed.tick);
  assert.deepEqual(freezeRows.map(r=>[r.world,r.worldRan]),[[hit.world,false],[hit.world,false],[hit.world+1,true]]);
  const end=await w(r=>r.tick>=hit.tick+70,"70 outer callbacks after interrupted capture");
  const trace=(await rows()).filter(r=>r.tick>=entered.tick&&r.tick<=end.tick);
  assert.deepEqual(trace.flatMap(r=>r.contacts).map(c=>c.id),["sh1","k1"]);
  assert(!trace.some(r=>r.p1.frame>=411&&r.p1.frame<=412),"interrupted throw advanced to signed finish");
  assert.deepEqual([end.p1.frame,end.p2.frame],[1,1]);
  const after=await media(),draws=after.draws.slice(before.draws.length),audio=after.audio.slice(before.audio.length);
  for(const k of ["throw","catch","ordinary-hit"])assert(draws.includes(k),"missing genuine source draw "+k);
  for(const fmt of ["22050/1/5344","22050/1/16128"])
    assert.deepEqual(audio.filter(a=>a.slice(0,3).join("/")===fmt).map(a=>a[3]),["running"],"source PCM "+fmt);
  assert(!audio.some(a=>["22050/1/12750","22050/2/8261","11025/1/8064"].includes(a.slice(0,3).join("/"))),"late original F410/411 release or heavy-hit audio");
  console.log(JSON.stringify({fixture:"ichigo-throw-counter",near:gap(near),opening:[opening.world,opening.p2.frame],
    trigger:[entered.world,entered.p1.frame,entered.p2.frame],contacts:hit.contacts.map(c=>[c.id,c.sourceFrame,c.victimFrame,c.hpAfter]),
    freezeCounter:resumed.tick-hit.tick,recoveredFrames:[end.p1.frame,end.p2.frame],postOuter:end.tick-hit.tick,
    draws:[...new Set(draws)],audio,lateFinish:false}));
}
