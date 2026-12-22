import assert from "node:assert/strict";
export function recordUpJVoices(){
  const voices=[],start=AudioBufferSourceNode.prototype.start;
  const ids={"44100/2/18432":152,"22050/2/8261":143,"22050/1/16128":3,"22050/1/3990":17};
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer,id=b&&!this.loop&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(id&&this.context.state==="running")voices.push(id);return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__upJVoices",{get:()=>voices.slice()});
}
export async function verifyRukiaUpJ({p,c,until,down,up,approach}){
  const cdp=await c.newCDPSession(p);
  const points=[];
  for(const [i,k] of ["KeyW","KeyJ"].entries()){
    const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();
    assert(r?.height>0);points.push({id:i+1,x:r.x+r.width/2,y:r.y+r.height/2});
  }
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({w:r.world,f:r.p1.frame,
    a:r.p1,b:r.p2,mode:r.p1Mode,freeze:r.freeze,hit:r.upJContact,fx:r.upJImpactFx,shadow:r.upJShadow,events:r.events})));
  const audio=()=>p.evaluate(()=>window.__upJVoices);
  const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  async function leftOfOpponent(){
    let row=(await rows()).at(-1);
    if(row.a.y<570){
      // Exit the actual side platform toward the map centre. Horizontal range
      // alone does not put two fighters on the same elevation.
      const towardCentre=row.a.x<500?"d":"a";
      await down(towardCentre);await until(w=>w.g.r.p1.y===570,"walk off the raised floor onto the street");
      await up(towardCentre);await until(idle,"settled on street");row=(await rows()).at(-1);
    }
    if(row.a.x>row.b.x-65){await down("a");await until(w=>w.g.r.p1.x<w.g.r.p2.x-65,"walk back to the original side");await up("a");}
    await until(w=>idle(w)&&w.g.r.p1.facing===1,"face opponent");
  }
  for(const close of [false,true]){
    if(close){
      const platform=(await rows()).at(-1);assert(platform.a.y<570,"the opening left-side whiff should have landed on a real raised floor");
      await leftOfOpponent();await approach();
      const crossing=(await rows()).filter(r=>r.w>platform.w);
      assert(crossing.some(r=>r.mode==="platform-fall"&&r.f===63),"walking off the actual platform must start a fall");
      assert(crossing.some(r=>r.mode==="platform-fall"&&r.events.some(e=>e.type==="land"&&e.frame===68)));
      assert.equal(crossing.at(-1).a.y,570);
    }
    else{await down("a");await until(w=>w.g.r.held.left&&w.g.r.p1.facing===-1,"turn away");await up("a");
      await until(w=>idle(w)&&w.g.r.p1.facing===-1,"settle facing away",{step:4});}
    const start=(await rows()).at(-1).w,vc=(await audio()).length;
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    await until(w=>w.g.r.p1Mode==="up-j","trusted W+J entered");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await until(w=>w.g.r.p1.frame>=306&&w.g.r.p1.frame<=310,"art and attack active");
    if(close&&process.env.BVN_RUKIA_UP_J_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_UP_J_SHOT});
    await until(idle,"up+J returned after falling and landing");
    const run=(await rows()).filter(r=>r.w>start),hit=run.filter(r=>r.hit);
    assert(run.some(r=>r.f===306&&r.a.facing===(close?1:-1)));
    assert(run.some(r=>r.f===317&&r.a.y<570));assert(run.some(r=>r.f===63&&r.a.y<570));assert(run.some(r=>r.events.some(e=>e.type==="land"&&e.seat===1&&e.frame===68))&&run.some(r=>r.f===70));
    const heard=(await audio()).slice(vc);assert.deepEqual(heard.filter(x=>x===152||x===143),[152,143]);
    assert(run.some(r=>r.shadow?.paintOrder?.length),"No rendered blue afterimage");
    if(close){assert(hit.length>=1&&hit.length<=2);assert.equal(hit[0].b.hp,940);
      assert(hit.every((r,i)=>r.f>=306&&r.f<=310&&r.b.hp===1000-60*(i+1)&&r.freeze===3&&r.fx?.source===690));
      if(hit.length===2)assert.deepEqual(hit.map(r=>r.f),[306,310]);
      assert.equal(heard.filter(id=>id===3).length,hit.length);}
    else{assert.equal(hit.length,0);assert(run.every(r=>r.b.hp===1000));assert(!heard.includes(3));}
    console.log(JSON.stringify({upJ:true,near:close,voice:heard,activeFrames:hit.map(r=>r.f)}));
  }
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"before J2 grant");await leftOfOpponent();await approach();
  const start=(await rows()).at(-1).w;
  await p.keyboard.down("j");await until(w=>w.g.r.p1Mode==="j2"&&w.g.r.p1.frame>=178,"normal J2 before W+J");
  await p.keyboard.down("w");await until(w=>w.g.r.p1Mode==="up-j","J2 grant of W+J");
  await p.keyboard.up("w");await p.keyboard.up("j");await until(idle,"J2 into W+J recovered");
  const run=(await rows()).filter(r=>r.w>start);assert(!run.some(r=>r.mode==="j3"));
  const grant=run.flatMap(r=>r.events).find(e=>e.type==="up-j-request");assert.equal(grant?.grantFrame,184);
  await leftOfOpponent();console.log(JSON.stringify({j2ToUpJ:184}));
}
