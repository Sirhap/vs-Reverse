import assert from "node:assert/strict";
export function recordGuardVoices(){
  const ids={"44100/1/8064":72,"22050/1/13824":14,"22050/1/16128":3},heard=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer,id=!this.loop&&b&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id&&this.context.state==="running")heard.push(id);
    return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__guardVoices",{get:()=>heard.slice()});
}
export async function verifyRukiaJ1Guard({p,down,up,until,approach}){
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({world:r.world,p1:r.p1,p2:r.p2,
    mode:r.p1Mode,events:r.events,hit:r.j1GuardContact,fx:r.fx,freeze:r.freeze})));
  const voices=()=>p.evaluate(()=>window.__guardVoices);
  const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  const holdGuard=async()=>{await p.keyboard.down("ArrowDown");
    await until(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"P2 actual guard active");};
  for(const kind of ["whiff","front","startup","rear"]){
    if(kind!=="whiff")await approach();
    // Two warmed fighter bodies push each other. Turn the opponent away with
    // their real direction pad rather than teleporting P1 through an active guard.
    if(kind==="rear")await p.keyboard.down("ArrowRight");
    if(kind!=="startup")await holdGuard();
    if(kind==="rear"){
      await until(w=>w.g.r.p1.facing===1&&w.g.r.p2.facing===1&&w.g.r.p1.x<w.g.r.p2.x-5,
        "P2 deliberately turned its back");
    }
    const stamp=(await rows()).at(-1).world,idx=(await voices()).length;await down("j");
    await until(w=>w.g.r.p1Mode==="j1","guard must not silence Rukia's real first attack",{step:5,n:45});await up("j");
    if(kind==="startup"){
      await until(w=>w.g.r.p1.frame===150,"last inactive jab frame",{step:4});
      await p.keyboard.down("ArrowDown");
    }
    if(kind==="whiff")await until(w=>w.g.r.p1.frame===1,"jab completes out of reach");
    else if(kind==="front"){await until(w=>w.g.r.p2.hp===998.5,"front original chip reaches HUD");}
    else await until(w=>w.g.r.p2.hp===970,kind+" jab hits without shield");
    const run=(await rows()).filter(r=>r.world>stamp),hit=run.find(r=>r.hit);
    if(kind==="whiff"){assert(!hit);assert(run.every(r=>r.p2.hp===1000&&!r.fx));}
    else if(kind==="front"){
      assert(hit);assert.equal(hit.p2.hp,998.5);assert.equal(hit.p2.energy,94);assert.equal(hit.p2.frame,1018);
      assert.equal(hit.freeze,3);assert.equal(hit.fx?.source,571);assert(hit.events.some(e=>e.type==="block"));assert.equal(hit.hit.reason,"front");
      assert.equal(hit.p2.defenseHiting,true);assert.equal(hit.fx.rotation,0);assert.deepEqual(hit.fx.center,hit.hit.hitCenter);
      if(process.env.BVN_RUKIA_J1_GUARD_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_J1_GUARD_SHOT});
    }else{
      assert(hit);assert.equal(hit.hit.reason,kind);
      if(kind==="rear"){assert(hit.p1.x<hit.p2.x-5);assert.equal(hit.p1.facing,hit.p2.facing);}
      else assert(hit.hit.victimFrame>=1015&&hit.hit.victimFrame<1018);
      assert.equal(hit.p2.frame,1033);assert.equal(hit.p2.energy,100);assert.equal(hit.fx?.source,662);assert(hit.events.some(e=>e.type==="contact"));
    }
    await until(w=>w.g.r.p1.frame===1,"finish original F153 swing after any earlier contact");
    const heard=(await voices()).slice(idx),cue=kind==="front"?14:3;
    assert.deepEqual(heard,kind==="whiff"?[72]:hit.p1.frame<153?[cue,72]:[72,cue]);
    console.log(JSON.stringify({rukiaJ1Guard:kind,source:hit?.fx?.source??null,hp:hit?.p2.hp??1000,heard}));
    await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");await until(w=>idle(w)&&w.g.r.p2.hp===1000,"both recovered");
  }
  await down("a");await until(w=>w.g.r.p1.x<w.g.r.p2.x-65,"leave fighters on initial sides");await up("a");await until(w=>idle(w)&&w.g.r.p1.facing===1,"face target");
}
