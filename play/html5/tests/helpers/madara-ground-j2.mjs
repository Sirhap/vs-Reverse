import assert from "node:assert/strict";
const trace=p=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),countAudio=p=>p.evaluate(()=>rooftopObserved.formats.filter(v=>v.join()==="44100,1,8064").length);
export async function verifyMadaraJ2({p,wait,read,hold,reverse=false,third=false}){
 const first=await read(),begin=first.f.tick,audio=await countAudio(p),trustedBefore=await p.evaluate(()=>rooftopObserved.temariChainTouch??0);
 const sourceSig=await p.evaluate(async()=>{const M=await import(new URL("core/original-stock-madara.mjs",location.href)),j=await M.loadOriginalMadaraFirstJ();if(!M.isOriginalMadaraFirstJ(j))throw Error("original #113 fingerprint unavailable");const h=madaraPcmFingerprint(j.sound(116));j.dispose();return h;});const pcmBefore=await p.evaluate(()=>(rooftopObserved.madaraPcmStarts??[]).length);
 assert.equal(first.f.p2.pose,"idle");
 if(!reverse){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","Madara physical J1");await p.keyboard.up("Numpad1");}
 else {await hold("Numpad1",85);await wait(w=>w.f.p2.active==="candidate-j","Madara trusted reverse J1");}
 await wait(w=>w.f.p2.frame===121,"Madara F121 opens ordinary chained J2");
 if(!reverse){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===132&&w.f.p2.active==="candidate-j","Madara physical independent J2 root");await p.keyboard.up("Numpad1");}
 else {await hold("Numpad1",85);await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=132&&w.f.p2.frame<=149,"Madara trusted reverse J2");}
 if(third){
  await wait(w=>w.f.p2.frame===141,"Madara F141 opens original J3");
  if(!reverse){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===152&&w.f.p2.active==="candidate-j","Madara physical independent J3 root");await p.keyboard.up("Numpad1");}
  else{await hold("Numpad1",85);await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=152&&w.f.p2.frame<=169,"Madara trusted reverse J3");}
 }
 await wait(w=>w.f.p2.pose==="idle",third?"Madara J3 F170 returns original idle":"Madara J2 F150 returns original idle");
 const rows=(await trace(p)).filter(r=>r.tick>=begin);
 const at=f=>rows.find(r=>r.p2.frame===f)?.p2;
 const hits=rows.flatMap(r=>r.contacts.filter(c=>c.attacker==="p2"));
 assert.equal(at(132)?.vecX,7*first.f.p2.facing);assert.equal(at(135)?.actionState,10);if(third){assert(Math.abs(at(152)?.vecX-4.2*first.f.p2.facing)<1e-8);assert.equal(at(155)?.actionState,10);assert.equal(at(165)?.actionState,40);assert(at(169));}else{assert.equal(at(147)?.actionState,40);assert(at(149));}
 const pcmTrace=await p.evaluate(n=>(rooftopObserved.madaraPcmStarts??[]).slice(n),pcmBefore),sourceEvents=pcmTrace.filter(v=>v.sig===sourceSig),playedFrames=sourceEvents.map(v=>rows.find(r=>r.tick>v.tick)?.p2.frame);if(third)console.log(JSON.stringify({madaraPcmWitness:{sourceSig,starts:pcmTrace,playedFrames,hits:hits.map(c=>[c.hitVO.id,c.sourceFrame,c.hpBefore,c.hpAfter]),rawLengthMatches:await countAudio(p)-audio}}));
 assert.equal(sourceEvents.length,third?3:2,"same signed #113 exactly once per source strike, not other same-length buffers");assert(sourceEvents.every(v=>v.origin?.some(x=>x.includes("stock-training-fight-preview.mjs")&&x.includes("onWorldStep"))),"original PCM belongs to actual training source cue");assert.deepEqual(playedFrames,third?[116,134,154]:[116,134],"original PCM starts on its actual source frames");if(reverse&&third)assert.equal((await p.evaluate(()=>rooftopObserved.temariChainTouch??0))-trustedBefore,3,"actual three trusted touchstarts");
 if(reverse){assert.equal(hits.length,0,"real reverse whiff");}else {
  assert.equal(hits.length,third?3:2,JSON.stringify(hits));assert.deepEqual(hits.map(c=>[c.hitVO.id,c.hitVO.power,c.hitVO.hitType]),[["k1",30,2],["k2",30,2],...(third?[["k3",40,2]]:[])]);assert([117,118].includes(hits[0].sourceFrame));assert([135,136].includes(hits[1].sourceFrame));assert.deepEqual(hits.map(c=>[c.hpBefore,c.hpAfter]),[[first.f.p1.hp,first.f.p1.hp-30],[first.f.p1.hp-30,first.f.p1.hp-60],...(third?[[first.f.p1.hp-60,first.f.p1.hp-100]]:[])]);
  if(third){assert([155,156].includes(hits[2].sourceFrame));assert.equal(hits[2].hitVO.hity,-2);assert.equal(hits[2].hurtVelocity.y,-8);assert(rows.some(r=>r.p1.y<first.f.p1.y),"source ordinary upward hurt must visibly move actual victim");}
 }
 const end=(await read()).f;assert(Number.isFinite(first.f.p2.energy)&&Number.isFinite(end.p2.energy)&&Number.isFinite(first.f.p2.qi)&&Number.isFinite(end.p2.qi));assert.equal(end.p2.energy,first.f.p2.energy,"ordinary J1/J2 has no direct energy debit");assert(end.p2.qi>=first.f.p2.qi,"ordinary J1/J2 cannot consume qi");
 const art=await p.evaluate(()=>rooftopObserved.madaraJ2Paint??[]);assert(art.some(x=>Math.sign(x)===first.f.p2.facing),"actual J2 signed atlas Canvas draw mirrored");
 if(third){const art3=await p.evaluate(()=>rooftopObserved.madaraJ3Paint??[]);assert(art3.some(x=>Math.sign(x)===first.f.p2.facing),"actual J3 signed atlas Canvas draw mirrored");console.log(JSON.stringify({madaraJ3:reverse?"trusted-reverse-whiff":"keyboard-chain",facing:first.f.p2.facing,hits:hits.map(c=>[c.hitVO.id,c.sourceFrame,c.hpBefore,c.hpAfter]),qi:[first.f.p2.qi,end.p2.qi],energy:[first.f.p2.energy,end.p2.energy],source:[132,135,152,155,165,169].map(f=>[f,at(f)?.vecX,at(f)?.actionState]),minVictimY:Math.min(...rows.map(r=>r.p1.y)),audio:3,art:art3.length}));}
 else console.log(JSON.stringify({madaraJ2:reverse?"trusted-reverse-whiff":"keyboard-chain",facing:first.f.p2.facing,hits:hits.map(c=>[c.hitVO.id,c.sourceFrame,c.hpBefore,c.hpAfter]),qi:[first.f.p2.qi,end.p2.qi],energy:[first.f.p2.energy,end.p2.energy],source:[132,135,147,149].map(f=>[f,at(f)?.vecX,at(f)?.actionState]),audio:2,art:art.length}));
}
