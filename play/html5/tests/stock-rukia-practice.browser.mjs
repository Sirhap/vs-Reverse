// Trusted Chromium touch continuity across signed walk, K and ground J1.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-practice");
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
    ["signed-rukia-gigai-practice","rukia",499,"naruto",false]);
  const first=initial.rows.at(-1);
  assert(near(first.x,374.1)&&near(first.targetX,637.1)&&first.y===570&&first.hp===1000);
  assert(initial.manifests&&Object.values(initial.manifests).length>=3);
  await page.evaluate(()=>Object.defineProperty(window,"__rukiaPracticeProof",{value:window.bvnRukiaPracticeEvidence.manifests}));
  await down("KeyD",1);
  const short=await until(r=>r.held.right&&r.x>=first.x+9,"Physical short walk did not move");
  await up();
  const jumpOrigin=(await until((r,e)=>idle(r)&&e.painted.frame===1&&r.x>first.x,"Walk did not settle to F1")).rows.at(-1);
  assert(jumpOrigin.x>=short.rows.at(-1).x&&jumpOrigin.x<first.x+30&&jumpOrigin.y===570);
  const firstWalk=short.rows.filter(r=>r.world>first.world&&r.held.right);
  assert(near(firstWalk[0].x,first.x),"Walk did not spend old zero velocity first");
  assert(firstWalk.slice(1).every((r,i)=>near(r.x-firstWalk[i].x,3)));

  await down("KeyK",2);
  const requested=await until((r,e)=>eventRows(e,"jump-request",jumpOrigin.world).length===1,"K did not request");
  const request=eventRows(requested,"jump-request",jumpOrigin.world)[0];
  assert.equal(request.r.frame,48);
  assert(request.r.held.k);
  assert.equal(eventRows(requested,"launch",request.r.world).length,0);
  await up();
  const flown=await until(r=>r.mode==="jump"&&r.y<500,"Did not enter original jump");
  const launch=eventRows(flown,"launch",request.r.world)[0];
  assert.deepEqual([launch.event.frame,launch.r.held.k,launch.r.y],[53,false,570]);
  await down("KeyJ",3);
  const blocked=await until((r,e)=>eventRows(e,"blocked",launch.r.world).some(({r,event})=>
    r.held.j&&r.y<570&&event.reason==="jump-in-progress"),"Real airborne J was not sampled and rejected");
  const air=eventRows(blocked,"blocked",launch.r.world).find(({r})=>r.held.j).r;
  await up();
  const landed=await until((r,e)=>idle(r)&&eventRows(e,"idle",request.r.world).length===1&&e.painted.frame===1,
    "Jump did not naturally land and return to F1");
  const flight=landed.rows.filter(r=>r.world>=request.r.world);
  assert(air.world>launch.r.world&&eventRows(landed,"land",air.world).length===1);
  assert.equal(eventRows(landed,"land",air.world)[0].event.frame,68);
  assert.equal(eventRows(landed,"idle",air.world)[0].event.callbackFrame,76);
  assert.equal(Math.min(...flight.map(r=>r.y)),453.75);
  assert(flight.every(r=>near(r.x,jumpOrigin.x)&&r.hp===1000&&r.frame!==63));
  assert.deepEqual(eventRows(landed,"attack-request",request.r.world),[]);
  assert.deepEqual(eventRows(landed,"contact",request.r.world),[]);

  await down("KeyD",4);
  await until(r=>r.held.right&&r.targetX-r.x<=41,"Real right walk did not reach signed ground range");
  await up();
  const adjacent=(await until(idle,"Approach did not settle to neutral")).rows.at(-1);
  const gap=adjacent.targetX-adjacent.x;
  assert(gap>28&&gap<41.8&&adjacent.x>jumpOrigin.x&&adjacent.facing===1&&adjacent.y===570);
  assert(near(adjacent.targetX,first.targetX));
  await down("KeyJ",5);
  await until((r,e)=>eventRows(e,"attack-request",adjacent.world).some(v=>v.r.held.j),
    "Physical neutral-ground J did not request original attack");
  await up();
  const hit=await until((r,e)=>e.painted.frame===151&&e.painted.targetFrame===1033&&
    e.painted.hp===970&&eventRows(e,"contact",adjacent.world).length===1,"Expected signed F151 contact");
  const contact=eventRows(hit,"contact",adjacent.world)[0];
  assert.deepEqual([contact.r.hp,contact.r.targetFrame,contact.r.freeze,contact.event.frame],[970,1033,3,151]);
  const shot=process.env.BVN_RUKIA_PRACTICE_HIT_SCREENSHOT?await page.screenshot():null;
  const end=await until((r,e)=>idle(r)&&e.painted.frame===1&&
    eventRows(e,"attack-idle",adjacent.world).length===1,"Ground J did not recover");
  assert.equal(end.painted.hp,970);
  assert.deepEqual(eventRows(end,"contact",adjacent.world).map(({event})=>event.frame),[151]);
  assert.deepEqual(eventRows(end,"swing",adjacent.world).map(({event})=>[event.frame,event.soundId]),[[153,72]]);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>Boolean(window.__rukiaPracticeProof)),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_PRACTICE_HIT_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameDocument:true,physicalTouch:true,
    airJBlocked:true,apex:453.75,approachGap:gap,targetHP:970,contactFrame:151,combatRosterAdmission:false}));
}finally{await browser.close();}
