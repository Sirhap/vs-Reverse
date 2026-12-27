import assert from "node:assert/strict";
export async function playSasukeHighQi({p,initial,readFight,pulse}){
 let b=initial;const hp=b.p1.hp,qi=b.p2.qi;
 assert(b.p2.id==="sasuke"&&qi>=100&&qi<300&&hp>300);
 const upper=process.env.BVN_TEAM_HIGH_WI==="1";
 let cast=null,heldClock=null,heldXY=null,heldTick=null,heldTimeFrame=null,freezeSamples=0,flightCapture=false;const frames=new Set();
 // Real aerial movement before the neutral grant gets Lee into the original
 // W+I range, instead of inviting the much longer-range I beforehand.
 if(upper)for(let t=0;t<350&&b.phase==="active"&&b.p2.active!=="sasuke-bisha";t++){
  const dx=b.p2.x-b.p1.x;
  if(Math.abs(dx)<=45&&b.p1.y===570&&b.p1.frame===1)break;
  const go=Math.abs(dx)>35,dir=dx>0?"KeyD":"KeyA";
  if(go)await p.keyboard.down(dir);
  if(go&&b.p1.y===570&&b.p1.frame<40){await p.keyboard.down("KeyK");await p.clock.runFor(20);await p.keyboard.up("KeyK");}
  else await p.clock.runFor(20);
  if(go)await p.keyboard.up(dir);
  b=await readFight();
 }
 for(let i=0;i<350&&b.phase==="active";i++){
  if(!cast&&b.p2.active==="sasuke-bisha"){cast=b.p2.frame<611?"I":"W+I";assert.equal(b.p2.qi,qi-100);}
  if(cast&&!b.mapVisible){
   if(!heldClock){heldClock=b.clock.displayTime;heldXY=[b.p1.x,b.p1.y];heldTick=b.worldTick;heldTimeFrame=b.clock.renderTimeFrame;
    if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE.replace(/\.png$/,"-cast.png")});}
   assert.equal(b.clock.displayTime,heldClock);assert.deepEqual([b.p1.x,b.p1.y],heldXY);assert.equal(b.worldTick,heldTick);assert.equal(b.clock.renderTimeFrame,heldTimeFrame);freezeSamples++;
  }
  if(b.p1.active==="zhao3-fly"){frames.add(b.p1.frame);
   if(!flightCapture&&b.p1.frame===1000&&process.env.BVN_TEAM_HIGH_CAPTURE){flightCapture=true;await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE.replace(/\.png$/,"-fly.png")});}}
  const hits=b.rows.filter(r=>r.round===4&&r.contact.hitType===9&&r.contact.attacker==="p2");
  if(hits.length&&b.p1.active==="move"&&b.p2.active==="move"){
   const h=hits[0].contact;
   assert.equal(hits.length,1);assert.equal(h.rawDamage,cast==="I"?300:250);if(upper)assert.equal(cast,"W+I");
   assert.equal(b.p1.hp,hp-h.rawDamage);assert.equal(b.p2.qi,qi-100);
   assert([987,1000,1005,1015,1024,1033,1037].every(f=>frames.has(f)));
   const decisions=b.cpuSamples.filter(s=>["bisha","bishaUp"].includes(s.boundary));
   assert(decisions.some(s=>s.nextDecision?.super&&s.draws.some(d=>d.id===(cast==="I"?"bisha":"bishaUp")&&d.threshold===2&&d.passed)));
   const sounds=b.events.filter(e=>["team-sasuke-bisha-source","team-lee-bisha-floor","team-lee-bisha-voice"].includes(e.type));
   assert(sounds.some(e=>e.type==="team-lee-bisha-voice"&&e.samples===12744));assert.deepEqual(sounds.filter(e=>e.type==="team-lee-bisha-floor").map(e=>e.source),[543,261]);
   assert(heldClock!==null&&freezeSamples>=12);
   if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE});
   return {cast,hit:h,heldClock,heldTick,freezeSamples,frames:[...frames],sounds,painted:b.painted,p1:b.p1,p2:b.p2};
  }
  if(!cast&&b.p1.active==="move"&&Math.abs(b.p1.x-b.p2.x)>32){
   const dx=b.p2.x-b.p1.x;
   await pulse(dx>0?"KeyD":"KeyA",Math.min(70,Math.max(22,(Math.abs(dx)-28)*2)));
  }else await p.clock.runFor(16);
  b=await readFight();
  if(i%50===0)console.error("Mode12 Sasuke high qi",i,b.phase,b.p2.frame,b.p2.qi,b.p1.hp,b.clock.displayTime,cast);
 }
 throw Error("original high Qi cast and complete Lee recovery "+JSON.stringify({phase:b.phase,p1:b.p1,p2:b.p2,cast,frames:[...frames]}));
}
