import assert from "node:assert/strict";

export function recordDownUVoices(){
  const cues=[],start=AudioBufferSourceNode.prototype.start;
  const ids={"44100/2/28800":222,"22050/1/31552":229,"22050/1/5344":25,
    "22050/1/10944":1,"11025/1/9216":6,"11025/1/8064":9};
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer,id=b&&!this.loop&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(id&&this.context.state==="running")cues.push(id);
    return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__downUCues",{get:()=>cues.slice()});
}

export async function verifyRukiaDownU({p,c,until,down,up,approach}){
  const cdp=await c.newCDPSession(p),points=[];
  for(const [i,key] of ["KeyS","KeyU"].entries()){
    const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
    assert(box?.height>0);points.push({id:i+1,x:box.x+box.width/2,y:box.y+box.height/2});
  }
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({w:r.world,f:r.p1.frame,a:r.p1,b:r.p2,
    mode:r.p1Mode,hit:r.downUContact,fx:r.downUImpactFx,shines:r.downUShines??[],freeze:r.freeze,events:r.events})));
  const audio=()=>p.evaluate(()=>window.__downUCues),idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  for(const kind of ["whiff","hit","guard","release"]){
    await until(w=>idle(w)&&w.g.r.p2.hp===1000,"restore before "+kind);
    if(kind==="hit")await approach();
    if(kind==="guard"||kind==="release"){
      const box=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox();assert(box?.height>0);
      await p.keyboard.down("ArrowDown");await until(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"P2 original active guard");
    }
    const since=(await rows()).at(-1).w,voiceIndex=(await audio()).length;
    if(kind==="whiff"){
      await p.keyboard.down("s");await p.keyboard.down("u");
    }else await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    await until(w=>w.g.r.p1Mode==="down-u","genuine S+U "+kind,{n:160});
    if(kind==="whiff"){await p.keyboard.up("s");await p.keyboard.up("u");}
    else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    if(kind==="release"){
      await until(w=>w.g.r.p1.frame===403,"last frame before the catch box",{step:4});
      await p.keyboard.up("ArrowDown");
    }
    if(kind!=="whiff"){
      await until(w=>w.g.r.p2.hp===970&&w.g.r.freeze>0,"type11 contact "+kind);
      if(kind==="guard"){
        if(process.env.BVN_RUKIA_DOWN_U_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_DOWN_U_SHOT});
        await p.keyboard.up("ArrowDown");
      }
    }
    await until(idle,"cast recovers and Naruto is released");
    const run=(await rows()).filter(r=>r.w>since),hits=run.filter(r=>r.hit),heard=(await audio()).slice(voiceIndex);
    assert(run.some(r=>r.f===416));
    const cast=run.find(r=>r.f===404);
    assert(cast);assert.deepEqual(cast.shines.map(s=>s.color),["#ffffff","#e0c8f8"]);
    if(kind==="whiff"){assert.equal(hits.length,0);assert.deepEqual(heard,[222,229]);assert(!run.some(r=>r.fx));}
    else{
      assert.equal(hits.length,1);const row=hits[0];assert([404,405].includes(row.f));
      assert.equal(row.hit.bypassedGuard,kind!=="hit");assert.equal(row.hit.hpAfter,970);
      if(kind==="release"){
        assert.deepEqual([row.f,row.hit.victimFrame],[405,1021]);
        assert(run.some(r=>r.f===404&&r.b.frame===1021&&r.b.defenseActive&&!r.hit));
      }
      assert.equal(row.freeze,24);assert.equal(row.fx?.source,397);assert.equal(row.b.frame,1033);
      const hurt=run.filter(r=>r.b.frame===1033);
      assert(hurt.length>=34);assert(hurt.every(r=>r.b.x===row.b.x&&r.b.y===row.b.y));
      assert(!run.some(r=>r.events.some(e=>e.type==="block"||e.type==="guard-break")));
      if(kind==="guard")assert.equal(row.b.energy,100);
      assert.deepEqual(heard,[222,229,25]);
    }
    console.log(JSON.stringify({downU:kind,frame:hits[0]?.f??null,hp:hits[0]?.hit.hpAfter??1000,voices:heard,returnedToIdle:true}));
  }
  // Walk around the real opponent: holding S+U on the opposite side may
  // catch the *same* still-stunned F1033 twice, not a reset standing target.
  await until(w=>idle(w)&&w.g.r.p2.hp===1000,"before mirrored two-cast");
  await down("d");await until(w=>w.g.r.p1.x-w.g.r.p2.x>=38,"move to opponent's other side",{step:4});
  await up("d");await until(w=>idle(w)&&w.g.r.p1.facing===-1,"automatic turn on the right");
  const start=(await rows()).at(-1).w,idx=(await audio()).length;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  await until(w=>w.g.r.p2.hp===940&&w.g.r.p1Mode==="down-u"&&w.g.r.freeze>0,"held skill reaches live F1033");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await until(idle,"second catch released");
  const twice=(await rows()).filter(r=>r.w>start&&r.hit).map(r=>r.hit);
  assert.deepEqual(twice.map(h=>[h.attacker.facing,h.victimFrame,h.hpBefore,h.hpAfter]),[[-1,1,1000,970],[-1,1033,970,940]]);
  assert.deepEqual((await audio()).slice(idx),[222,229,25,222,229,25]);
  console.log(JSON.stringify({downU:"mirrored held recast",before:[1,1033],after:[970,940],voices:6}));
  await down("a");await until(w=>w.g.r.p1.x<w.g.r.p2.x-65,"walk back to left");await up("a");
  await until(w=>idle(w)&&w.g.r.p1.facing===1,"face target again");
}
