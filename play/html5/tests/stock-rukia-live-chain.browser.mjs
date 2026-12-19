// Physical spawn-to-range walk, one held J chain, and subsequent movement in one signed lab.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice-chain");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,
    deviceScaleFactor:1,serviceWorkers:"block"});
  const flash=[],errors=[];
  await context.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(/\.swf$/i.test(u.pathname)){flash.push(u.pathname);return r.abort();}
    return u.origin===url.origin?r.continue():r.abort();
  });
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const read=()=>page.evaluate(()=>window.bvnRukiaPracticeEvidence);
  const until=async(fn,label)=>{
    for(let i=0;i<650;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await read(),r=e?.rows?.at(-1);
      if(r&&fn(r,e))return e;
      await page.clock.runFor(5);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify((await read())?.rows?.at(-1)));
  };
  const cdp=await context.newCDPSession(page);
  const down=async(key,id)=>{
    const r=await page.locator('#rukia-practice-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No physical practice control: "+key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const idle=r=>r.mode==="walk"&&r.frame===1&&r.vecX===0&&!Object.values(r.held).some(Boolean);
  const eventRows=(e,type,min=-Infinity)=>e.rows.flatMap(r=>r.world<min?[]:
    r.events.filter(event=>event.type===type).map(event=>({r,event})));
  const initial=await until((r,e)=>idle(r)&&e.painted.frame===1,"No signed initial standing pose");
  assert.deepEqual([initial.scope,initial.actor,initial.symbol,initial.target,initial.combatRosterAdmission],
    ["signed-rukia-gigai-live-chain","rukia",499,"naruto",false]);
  const first=initial.rows.at(-1);
  assert(near(first.x,374.1)&&near(first.targetX,637.1)&&first.y===570&&first.hp===1000);
  assert.deepEqual(initial.chainManifests,{
    second:"be1f834217bebcd064434aa12af7847dff917af961a4f955710e54750579622e",
    finish:"8d619c5944911f216a3d0d398e16ae7eec4c9c74d11b8b07aef2b7d7255ca04f",
    slash:"cd3c4618344c5624427e495088e3051a0873af91741d4b37491a787b468ca3bf",
    heavy:"9a1fcd0f66e05af6fa65474ed0aaf24d14643813119afbcc114a6a2206cc6bdb",
  });
  await page.evaluate(()=>Object.defineProperty(window,"__liveRukiaCanvas",{value:document.querySelector("#duel")}));
  await down("KeyD",1);
  const stopAt=await until(r=>r.held.right&&r.targetX-r.x<=41+1e-6,"Physical walk never reached release distance");
  const observed=stopAt.rows.at(-1);
  assert(near(observed.x,596.1)&&near(observed.targetX-observed.x,41));
  const movement=stopAt.rows.filter(r=>r.world>first.world&&r.held.right);
  assert(near(movement[0].x,first.x),"First pressed world did not spend prior zero velocity");
  assert(movement.slice(1).every((r,i)=>near(r.x-movement[i].x,3)));
  await up();
  const close=(await until((r,e)=>idle(r)&&e.painted.frame===1,"Release did not settle to original F1")).rows.at(-1);
  assert(near(close.x,599.1)&&near(close.targetX,637.1)&&near(close.targetX-close.x,38)&&near(close.x-observed.x,3));
  assert.equal(close.hp,1000);
  await down("KeyJ",2);
  const granted=await until((r,e)=>eventRows(e,"attack-request",close.world).some(v=>v.event.chain==="j3"),
    "A single continuously held J did not admit the original third stage");
  const entry=eventRows(granted,"attack-request",close.world);
  assert.deepEqual(entry.map(v=>v.event.chain??"j1"),["j1","j2","j3"]);
  assert(granted.rows.filter(r=>r.world>=entry[0].r.world&&r.world<=entry[2].r.world).every(r=>r.held.j));
  await up();
  const hit=await until((r,e)=>e.painted.frame===211&&e.painted.hp===860&&e.rows.some(v=>
    v.contact?.chain==="j3"&&v.heavyFx?.source===651),"No actual live walk-in F211 heavy impact");
  const heavy=hit.rows.find(r=>r.contact?.chain==="j3");
  assert.deepEqual([heavy.frame,heavy.hp,heavy.contact.hitType,heavy.freeze,heavy.heavyFx.source],
    [211,860,3,24,651]);
  const shot=process.env.BVN_RUKIA_LIVE_CHAIN_SCREENSHOT?await page.screenshot():null;
  const recovered=await until((r,e)=>idle(r)&&e.painted.frame===1&&r.world>heavy.world&&
    eventRows(e,"attack-idle",heavy.world).some(v=>v.event.chain==="j3"),
    "F240 callback did not return the actor to original standing");
  const history=recovered.rows.filter(r=>r.world>=close.world);
  const hits=history.filter(r=>r.contact).map(r=>[r.contact.chain,r.frame,r.hp,r.contact.hitType]);
  assert.deepEqual(hits,[["j1",151,970,2],["j2",181,940,2],["j3",211,860,3]]);
  const endWalk=recovered.rows.at(-1);
  const idleReceipt=eventRows(recovered,"attack-idle",heavy.world).find(v=>v.event.chain==="j3").r;
  assert.equal(history[history.indexOf(idleReceipt)-1].frame,239);
  assert.equal(idleReceipt.frame,1);
  await down("KeyA",3);
  const again=await until(r=>r.held.left&&r.x<=endWalk.x-6+1e-6,
    "Recovered live actor did not accept original left movement");
  await up();
  const steps=again.rows.filter(r=>r.world>endWalk.world&&r.held.left);
  assert(near(steps[0].x,endWalk.x));
  assert(steps.slice(1).every((r,i)=>near(r.x-steps[i].x,-3)));
  const ending=await until(idle,"Final movement release did not recover");
  assert(ending.rows.filter(r=>r.world>=endWalk.world).every(r=>r.hp===860&&r.y===570));
  assert.deepEqual(ending.chainManifests,initial.chainManifests);
  assert.equal(await page.evaluate(()=>window.__liveRukiaCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_LIVE_CHAIN_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    spawnX:first.x,settledX:close.x,settledGap:38,hits,finalHp:860,postRecoveryWalk:true,combatRosterAdmission:false}));
}finally{await browser.close();}
