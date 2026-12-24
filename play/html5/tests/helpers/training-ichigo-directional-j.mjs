import assert from "node:assert/strict";
export function observeTrainingIchigoDirectionalJ(){
  const sounds=[],painted=new Set(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const r=Reflect.apply(draw,this,[im,...args]),name={"102/291":"first","116/605":"impact","52/160":"hurt"}[im.width+"/"+im.height];
    if(this.canvas.id==="duel"&&name&&args.length===8)painted.add(name+"/"+args[1]);return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1){
      const n={"44100/8064":73,"22050/7423":27}[b.sampleRate+"/"+b.length];if(n)sounds.push(n);
    }
    return r;
  };
  Object.defineProperty(window,"__ichigoDirectionJ",{get:()=>({sounds:sounds.slice(),painted:[...painted]})});
}
export async function verifyTrainingIchigoDirectionalJ({p,cdp,waitFight,born}){
  const w=async(f,label)=>(await waitFight(f,label)).last;
  const media=()=>p.evaluate(()=>__ichigoDirectionJ);
  const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.p1.j&&!r.p2.j;
  const trace=async tick=>(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).filter(r=>r.tick>=tick);
  // The original walk already owes one 3px displacement before the input
  // poll; the far buffered catch must fail, admitting the ordinary J1.
  const before=await media();
  await p.keyboard.down("d");
  const walk=await w(r=>r.p1.x>born.p1.x+20&&r.p1.frame>=10&&r.p1.frame<=25,"Ichigo original walking");
  await p.keyboard.down("j");
  const far=await w(r=>r.p1.admitted===127&&r.p1.j&&r.p1.right,"Real far directional J fallback");
  assert.equal(far.p1.x,walk.p1.x+3);assert.equal(far.p1.trainingCatch,"failed");
  await p.keyboard.up("j");await p.keyboard.up("d");await w(idle,"Far J1 returns to idle");
  assert(!(await trace(far.tick)).some(r=>r.contacts.length));
  assert.deepEqual((await media()).sounds.slice(before.sounds.length),[73]);
  // Real two-touch direction+J in sword range outside the earlier throw.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=43,"Both approach outside catch");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await w(idle,"Both original stand poses");await p.clock.runFor(70);
  const ready=await w(idle,"Both real standing caches warmed");
  assert(ready.p2.x-ready.p1.x>25&&ready.p2.x-ready.p1.x<50);
  const point=async(code,id)=>{
    const b=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();assert(b?.height>0);
    return {id,x:b.x+b.width/2,y:b.y+b.height/2};
  };
  const nearMedia=await media();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("KeyD",18),await point("KeyJ",19)]});
  const near=await w(r=>r.p1.admitted===127&&r.p1.j&&r.p1.right,"Two native touches did not resolve directional J");
  assert.equal(near.p1.trainingCatch,"failed");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hit=await w(r=>r.p2.hp===960,"Actual source directional J1 did not hit");
  const h=hit.contacts.find(c=>c.id==="k1");assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter,h.rawDamage],[131,1000,960,40]);
  // State21 rejects catch before body evaluation. Obtain that live original
  // hurt state, rather than fabricate its geometry or substitute a throw.
  await w(r=>r.p1.frame===1&&r.p2.actionState===21,"Target still in actual ordinary hurt");
  await p.keyboard.down("d");await p.keyboard.down("j");
  const hurt=await w(r=>r.p1.admitted===127&&r.p2.actionState===21,"Recovering target did not authorize failed-catch J");
  assert.equal(hurt.p1.trainingCatch,"failed");
  await p.keyboard.up("j");await p.keyboard.up("d");
  await w(r=>idle(r)&&r.p2.hp===1000,"Actual training recovery after directional actions");
  const nearTrace=(await trace(near.tick)).flatMap(r=>r.contacts).filter(c=>c.id==="k1"&&c.attacker==="p1");
  const expected=[73,27,73,...(nearTrace.length===2?[27]:[])];
  assert.deepEqual((await media()).sounds.slice(nearMedia.sounds.length),expected);
  const drawn=(await media()).painted;
  assert(drawn.includes("first/97")&&drawn.some(k=>k.startsWith("hurt/"))&&drawn.some(k=>k.startsWith("impact/")));
  // At the real pre-push near grab overlap, preserve the unsupported branch.
  // Even if the other fighter subsequently retreats, the same held press
  // cannot be replaced with a new J1 until it has been released.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=27.5,"No true near approach before catch poll");
  const closeMedia=await media();
  await p.keyboard.down("j");
  const close=await w(r=>r.p1.trainingCatch==="eligible"&&r.p1.j&&r.p1.right,"Near valid source catch silently replaced/untested");
  assert.equal(close.p1.admitted,null);assert.equal(close.p2.hp,1000);
  await p.keyboard.up("ArrowLeft");await p.keyboard.down("ArrowRight");await p.clock.runFor(150);
  const withheld=await w(r=>r.p1.trainingCatch==="eligible"&&r.p2.x-r.p1.x>40,"Same held press must not borrow a later slash");
  assert.equal(withheld.p2.hp,1000);
  assert(!(await trace(close.tick)).some(r=>r.contacts.length||r.p1.admitted===127||r.p1.admitted===144));
  assert.deepEqual((await media()).sounds.slice(closeMedia.sounds.length),[]);
  await p.keyboard.up("j");await p.keyboard.up("d");await p.keyboard.up("ArrowRight");
  await w(r=>idle(r)&&r.p1.trainingCatch===null,"Release restores neutral control");
  console.log(JSON.stringify({ichigoDirectionalJ:true,farFrame:far.p1.frame,farPriorMove:far.p1.x-walk.p1.x,
    hit:[131,1000,960],hurtFallback:hurt.p1.frame,closeBoundary:close.p1.trainingCatch,heldWithheld:true,actualSounds:expected}));
}
