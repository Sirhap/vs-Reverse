// Source-signed private walk-only Rukia. Never a live Mode21 roster/combat acceptance.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-walk");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,
    hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  const flash=[];
  await context.route("**/*",r=>{
    const request=new URL(r.request().url());
    if(/\.swf$/i.test(request.pathname)){flash.push(request.pathname);return r.abort();}
    return request.origin===url.origin?r.continue():r.abort();
  });
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const cdp=await context.newCDPSession(page);
  const status=()=>page.evaluate(()=>{
    const e=window.bvnRukiaWalkEvidence;if(!e)return null;
    const {rows,...rest}=e;return {...rest,last:rows?.at(-1)};
  });
  const until=async(fn,label)=>{
    for(let i=0;i<500;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await status();if(e&&fn(e))return e;
      await page.clock.runFor(8);await sleep(5);
    }
    throw new Error(label+" "+JSON.stringify(await status()));
  };
  const point=async(key,id)=>{
    const r=await page.locator('#walk-controls [data-key="'+key+'"]').boundingBox();
    assert(r?.height>0,"No actual touch control "+key);
    return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
  };
  const down=async points=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(points)});
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const ready=await until(e=>e.painted?.rootFrame===1&&e.last?.frame===1,"Signed Rukia never painted standing F1");
  assert.deepEqual([ready.scope,ready.actor,ready.combat],["signed-base-rukia-standing-walk","rukia",false]);
  assert.equal(ready.manifest,"c91fc60faf82b2199ccd032532aa8808675a39b703e31828811fa3c325935401");
  assert(ready.symbol!=null&&ready.form!=null);
  const idle=ready.last;
  assert(idle.idleChildFrame>=1);

  await down([point("KeyA",1)]);
  const pressed=await until(e=>e.last?.left&&!e.last.right,"Real A touch not admitted");
  assert.equal(pressed.last.x,idle.x,"First pressed world did not spend old zero velocity");
  const left=await until(e=>e.last.x<idle.x&&e.last.facing===-1&&e.painted?.facing===-1,
    "Original leftward walk did not paint");
  assert.equal(left.last.x,idle.x-3);
  await up();
  const stop=await until(e=>!e.last.left&&!e.last.right&&e.last.vecX===0&&e.painted?.rootFrame===1,
    "Release did not restore authored idle");
  assert.equal(stop.last.y,idle.y);
  await down([point("KeyA",2),point("KeyD",3)]);
  const both=await until(e=>e.last?.left&&e.last.right&&e.last.vecX===0,"Both physical directions did not XOR");
  await page.clock.runFor(58);
  assert.equal((await status()).last.x,both.last.x,"Opposite held directions moved Rukia");
  await up();
  const neutral=await until(e=>!e.last.left&&!e.last.right&&e.last.vecX===0,"XOR release left residual input");

  await down([point("KeyD",4)]);
  const startRight=await until(e=>e.last?.right&&!e.last.left,"Real D touch not admitted");
  assert.equal(startRight.last.x,neutral.last.x,"First rightward world spent new instead of prior velocity");
  await until(e=>e.last.right&&e.painted?.rootFrame>=10&&e.painted.rootFrame<=24&&
    e.painted.facing===1&&e.last.x>neutral.last.x,"No painted original Rukia right walk");
  const shot=process.env.BVN_RUKIA_WALK_SCREENSHOT?await page.screenshot():null;
  const loop=await until(e=>e.last.right&&e.last.looped,"F24→F10 loop never executed");
  await up();
  const ending=await until(e=>!e.last.right&&e.last.vecX===0&&e.painted?.rootFrame===1,"Final idle paint missing");
  const trace=await page.evaluate(({start,end})=>window.bvnRukiaWalkEvidence.rows.filter(r=>r.world>=start&&r.world<=end),
    {start:startRight.last.world,end:loop.last.world});
  assert(trace.length>10,"Walk trace did not retain an authored cycle");
  assert(trace.every(r=>r.y===idle.y&&r.frame!==25));
  const frames=[...new Set(trace.map(r=>r.frame).filter(f=>f>=10))];
  // Admission may occur on the same 30 Hz callback, which paints F11
  // first. F10 then appears at the original control-frame loop boundary.
  assert([10,11].includes(frames[0]));
  assert.deepEqual(frames,Array.from({length:15},(_,i)=>10+(frames[0]-10+i)%15));
  const moving=trace.slice(1);
  assert(moving.every((r,i)=>Math.abs(r.x-trace[i].x-3)<1e-7));
  assert(moving.some(r=>r.footstepFrame>0),"No authored walking-footstep frame receipt");
  assert.equal(loop.last.frame,10);
  assert.equal(ending.last.y,idle.y);
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_WALK_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:ready.scope,actor:ready.actor,symbol:ready.symbol,combat:false,
    viewport:"844x390 Chromium simulated landscape touch",movementPerWorld:3,authoredWalkFrames:frames,
    originalIdleReturned:true,oppositeDirectionsCancelled:true}));
}finally{await browser.close();}
