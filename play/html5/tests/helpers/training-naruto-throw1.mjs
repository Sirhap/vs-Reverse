import assert from "node:assert/strict";
export function observeTrainingNarutoThrow1(){
  const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const imageIds={"171/161":"ichigo-throw","256/51":"naruto-throw","134/630":"catch","197/1773":"heavy"};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const result=Reflect.apply(draw,this,[im,...args]),kind=imageIds[im.width+"/"+im.height];
    if(this.canvas.id==="duel"&&kind&&args.length===8)draws.push([kind,args[0],args[1],args[2],args[3]]);
    return result;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const result=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&b)audio.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
    return result;
  };
  Object.defineProperty(window,"__narutoThrow1Proof",{get:()=>({draws:draws.slice(),audio:audio.slice()})});
}
export async function verifyTrainingNarutoThrow1({p,waitFight,mode}){
  assert(["single","dual","far"].includes(mode));
  const w=async(fn,label)=>(await waitFight(fn,label)).last,
    rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),
    media=()=>p.evaluate(()=>__narutoThrow1Proof),
    gap=r=>r.p2.x-r.p1.x;
  const idle=r=>r?.worldRan&&r.actionEnabled&&r.p1.frame===1&&r.p2.frame===1&&r.p1.hp===1000&&r.p2.hp===1000;
  let pre=await w(idle,"default first-form Ichigo/Naruto idle");
  const before=await media();
  if(mode!=="far"){
    await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
    let near;
    try{near=await w(r=>r.worldRan&&r.p1.right&&r.p2.left&&gap(r)<=27.5,"actual input establishes source catch proximity");}
    finally{await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");}
    pre=await w(r=>r.worldRan&&r.world>=near.world+4&&idle(r),"both source actors standing after actual walk");
    assert(gap(pre)>0&&gap(pre)<=27.5);
  }else assert(gap(pre)>80);
  if(pre.world%2===0)pre=await w(r=>r.worldRan&&r.world===pre.world+1,"next animation phase from legitimate neutral world");
  assert.equal(pre.world%2,1);assert.deepEqual([pre.p1.facing,pre.p2.facing],[1,-1]);
  assert.deepEqual([pre.p1.y,pre.p2.y],[570,570]);
  const keys=mode==="dual"?["d","j","ArrowLeft","Numpad1"]:["ArrowLeft","Numpad1"];
  for(const k of keys)await p.keyboard.down(k);
  let hit;
  try{hit=await w(r=>r.worldRan&&r.world===pre.world+1,"first genuine opposing input world");}
  finally{for(const k of keys.reverse())await p.keyboard.up(k);}
  assert(hit.p2.left&&hit.p2.j);
  if(mode==="far"){
    assert.equal(hit.p2.frame,129);assert.equal(hit.contacts.length,0);
    const end=await w(r=>r.worldRan&&r.world>=hit.world+30,"ordinary distant J returns");
    assert.equal(end.p2.frame,1);const trace=(await rows()).filter(r=>r.tick>=hit.tick&&r.tick<=end.tick);
    assert.equal(trace.flatMap(r=>r.contacts).length,0);assert(!trace.some(r=>r.p2.frame>=520&&r.p2.frame<540));
    assert.deepEqual([end.p1.hp,end.p2.hp],[1000,1000]);
    console.log(JSON.stringify({mode,gap:gap(pre),world:hit.world,normalFrame:hit.p2.frame,contactCount:0}));return;
  }
  const expected=mode==="dual"?[["p1","p2","sh1",406,521,11,1000],["p2","p1","sh1",521,406,11,1000]]:[["p2","p1","sh1",521,1,11,1000]];
  const tuple=c=>[c.attacker,c.target,c.id,c.sourceFrame,c.victimFrame,c.hitType,c.hpAfter];
  assert.deepEqual(hit.contacts.map(tuple),expected);
  assert(hit.contacts.every(c=>c.hitRect.width>0&&c.hitRect.height>0&&c.effect.symbolId===397));
  if(mode==="dual")assert(hit.p1.right&&hit.p1.j);
  assert.deepEqual([hit.p1.frame,hit.p2.frame,hit.p1.hp,hit.p2.hp],[777,mode==="dual"?1033:521,1000,1000]);
  assert.deepEqual(hit.ichigoThrow.effects.map(e=>e.source),mode==="dual"?[397,397]:[397]);
  if(process.env.BVN_B4_PNG)await p.locator("#duel").screenshot({path:process.env.BVN_B4_PNG,animations:"disabled",timeout:5000});
  const resumed=await w(r=>r.worldRan&&r.world>hit.world,"catch thaws after 400ms");
  assert.deepEqual([resumed.tick,resumed.world],[hit.tick+24,hit.world+1]);
  const frozen=(await rows()).filter(r=>r.tick>hit.tick&&r.tick<resumed.tick);
  assert.equal(frozen.length,23);assert(frozen.every(r=>r.world===hit.world&&!r.worldRan));
  let end,finish=null;
  if(mode==="dual"){
    const hold33=await w(r=>r.worldRan&&r.world===hit.world+66,"both genuinely held for 33 actor-animation callbacks");
    assert.deepEqual([hold33.p1.frame,hold33.p2.frame,hold33.p1.actionState,hold33.p2.actionState],[777,1033,21,21]);
    const release=await w(r=>r.worldRan&&r.world===hit.world+68,"34th animation returns both actors");
    assert.deepEqual([release.p1.frame,release.p2.frame,release.p1.actionState,release.p2.actionState],[1,1,0,0]);
    end=await w(r=>r.worldRan&&r.world===hit.world+72,"35th and subsequent actor animations");
  }else{
    finish=await w(r=>r.worldRan&&r.contacts.some(c=>c.id==="sh12"),"actual source F526 finish");
    assert.deepEqual(finish.contacts.map(c=>[c.attacker,c.id,c.sourceFrame,c.hitType,c.hpBefore,c.hpAfter,c.effect.symbolId]),[["p2","sh12",526,3,1000,950,651]]);
    assert.equal(finish.world,hit.world+10);
    end=await w(r=>r.worldRan&&r.world>=finish.world+90&&r.p1.frame===1&&r.p2.frame===1,"real source finish and victim recovery");
  }
  const trace=(await rows()).filter(r=>r.tick>=hit.tick&&r.tick<=end.tick);
  assert.deepEqual(trace.flatMap(r=>r.contacts).map(c=>[c.attacker,c.id]),mode==="dual"?[["p1","sh1"],["p2","sh1"]]:[["p2","sh1"],["p2","sh12"]]);
  if(mode==="dual"){
    assert(!trace.some(r=>r.p1.frame===410||r.p1.frame===411||r.p2.frame===525||r.p2.frame===526),"interrupted finish may not reappear");
    assert.deepEqual([end.p1.hp,end.p2.hp],[1000,1000]);
  }else assert.deepEqual([end.p1.hp,end.p2.hp],[950,1000]);
  const after=await media(),draws=after.draws.slice(before.draws.length),audio=after.audio.slice(before.audio.length);
  const formats=fmt=>audio.filter(a=>a.slice(0,3).join("/")===fmt).map(a=>a[3]);
  assert.deepEqual(formats("22050/1/5344"),mode==="dual"?["running","running"]:["running"]);
  assert(draws.some(a=>a[0]==="catch"),"source #397 actually drawn");
  if(mode==="dual"){
    for(const fmt of ["22050/1/12750","22050/2/8261","22050/2/8064","22050/1/8261","11025/1/8064"])
      assert.deepEqual(formats(fmt),[],"interrupted finish source PCM "+fmt);
  }else{
    for(const fmt of ["22050/2/8064","22050/1/8261","11025/1/8064"])assert.deepEqual(formats(fmt),["running"]);
    assert(draws.some(a=>a[0]==="naruto-throw")&&draws.some(a=>a[0]==="heavy"),"original #737 actor and #651 actually drawn");
  }
  console.log(JSON.stringify({mode,near:gap(pre),firstWorld:hit.world,contacts:trace.flatMap(r=>r.contacts).map(tuple),freeze:resumed.tick-hit.tick,
    recover:[end.p1.frame,end.p2.frame],hp:[end.p1.hp,end.p2.hp],draws:[...new Set(draws.map(a=>a[0]))],audio,afterWorld:end.world,sourceFinish:finish?.world??null}));
}
