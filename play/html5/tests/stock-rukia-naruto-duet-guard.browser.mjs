// Two sequential native hits in one private signed practice scene, not a roster or trade claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-duet-guard");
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
  const read=()=>page.evaluate(()=>window.bvnRukiaNarutoPracticeEvidence);
  const until=async(fn,label)=>{
    for(let i=0;i<750;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const e=await read(),r=e?.rows?.at(-1);
      if(r&&fn(r,e))return e;
      await page.clock.runFor(6);await sleep(4);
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
  const gap=r=>r.p2.x-r.p1.x;
  const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.freeze&&r.p1.vecX===0&&r.p2.vecX===0&&
    !Object.values(r.held).some(Boolean);
  const initial=await until((r,e)=>idle(r)&&e.painted.rukiaFrame===1&&e.painted.narutoFrame===1,
    "Both signed idle poses missing");
  assert.deepEqual([initial.scope,initial.actors,initial.combatRosterAdmission],
    ["signed-rukia-naruto-two-seat-guard",["rukia","naruto"],false]);
  const start=initial.rows.at(-1);
  assert.deepEqual([start.p1.hp,start.p2.hp,start.p1.y,start.p2.y],[1000,1000,570,570]);
  assert(gap(start)>200);
  await page.evaluate(()=>Object.defineProperty(window,"__duetOriginalCanvas",{value:document.querySelector("#duel")}));
  const approach=async(id)=>{
    await down("KeyD",id);
    await until(r=>r.held.right&&gap(r)<=40,"P1 touch walk never reached reciprocal range");
    await up();
    return (await until(idle,"P1 approach did not settle")).rows.at(-1);
  };
  const firstReady=await approach(1);
  assert(gap(firstReady)>29&&gap(firstReady)<41.8&&firstReady.p1.x>start.p1.x);
  assert.equal(firstReady.p2.x,start.p2.x,"No stationary Naruto movement before first J");
  await down("KeyJ",2);
  await until(r=>r.held.j&&r.p1.frame>=149&&!r.held.p2J,"P1 physical touch did not admit J1");
  await up();
  const p1Hit=await until((r,e)=>e.painted.rukiaFrame===151&&e.painted.narutoFrame===1033&&
    e.painted.narutoHp===970&&e.painted.rukiaHp===1000,"P1 signed first contact did not paint");
  const p1Damage=p1Hit.rows.filter(r=>r.world>=firstReady.world&&r.p2.hp===970&&r.p1.frame===151&&r.contact);
  assert(p1Damage.length>0);
  const p1World=p1Damage[0].world;
  const both=await until(idle,"Both actors did not naturally recover to F1");
  const released=both.rows.at(-1);
  const recovered=(await until(r=>idle(r)&&r.world>released.world&&r.animation,
    "No post-recovery animation callback")).rows.at(-1);
  assert.deepEqual([recovered.p1.hp,recovered.p2.hp],[1000,970]);
  const accepted=gap(recovered)>45?await approach(3):recovered;
  assert(gap(accepted)>20&&gap(accepted)<=46);
  assert.deepEqual([accepted.p1.hp,accepted.p2.hp],[1000,970]);

  await page.keyboard.down("s");
  const armed=await until((r,e)=>r.held.s&&r.p1Mode==="guard"&&r.p1.defenseActive&&r.p1.frame===833&&
    e.painted.rukiaFrame===833,"Physical S did not paint active original F833 guard");
  const guardWorld=armed.rows.at(-1).world;
  assert.deepEqual([armed.painted.rukiaHp,armed.painted.narutoHp,armed.painted.stamina],[1000,970,100]);
  await down("Numpad1",4);
  await until(r=>r.held.p2J&&r.held.s&&!r.held.j&&r.p2.frame>1,
    "Independent physical P2 J did not enter while P1 held S");
  await up();
  const p2Block=await until((r,e)=>e.painted.narutoFrame===132&&e.painted.rukiaHp===999&&
    e.painted.narutoHp===970&&e.painted.stamina===96&&e.rows.some(v=>v.world>=guardWorld&&
      v.contact?.kind==="block"&&v.contact?.sourceFrame===132),"Expected original active guard receipt");
  const block=p2Block.rows.find(r=>r.world>=guardWorld&&r.contact?.kind==="block"&&r.contact?.sourceFrame===132);
  assert(block.world>p1World);
  assert.deepEqual([block.p1.hp,block.p1.energy,block.p2.hp,block.freeze],[999,96,970,3]);
  assert(block.held.s&&block.p1.defenseActive&&block.p1.defenseHiting&&!block.held.j);
  const fx=Array.isArray(block.fx)?block.fx:[block.fx];
  const effectIds=fx.map(f=>typeof f==="number"?f:(f?.source??f?.id??f?.symbol));
  assert(effectIds.includes(571)&&!effectIds.includes(662),"Block did not paint its original #571 exclusive spark");
  const shot=process.env.BVN_RUKIA_DUET_GUARD_SCREENSHOT?await page.screenshot():null;
  const recoil=await until(r=>r.world>block.world&&r.held.s&&!r.freeze&&!r.p1.defenseHiting,
    "Original held guard recoil never finished");
  const parked=recoil.rows.filter(r=>r.world>block.world&&r.world<=block.world+2);
  assert.equal(parked.length,2);
  assert(parked.every(r=>r.held.s&&r.p1.hp===999&&r.p2.hp===970&&r.p1.x===block.p1.x&&r.p1.frame===block.p1.frame));
  await page.keyboard.up("s");
  const end=await until((r,e)=>idle(r)&&!r.p1.defenseActive&&e.painted.rukiaFrame===1,
    "Natural guard release did not return to F1");
  assert.deepEqual([end.painted.rukiaHp,end.painted.narutoHp],[999,970]);
  const guardRows=end.rows.filter(r=>r.world>=guardWorld);
  assert(guardRows.some(r=>!r.held.s&&r.p1.frame===836));
  assert(guardRows.every(r=>r.p1.frame!==854&&r.p1.hp>=999&&r.p2.hp===970));
  const countDrops=rows=>rows.slice(1).reduce((n,r,i)=>n+
    Number(r.p1.hp<rows[i].p1.hp)+Number(r.p2.hp<rows[i].p2.hp),0);
  assert.equal(countDrops(end.rows.filter(r=>r.world>=firstReady.world)),2);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__duetOriginalCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(shot)await writeFile(process.env.BVN_RUKIA_DUET_GUARD_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,
    input:"actual simulated touch J on both seats, trusted keyboard guard S",firstHitWorld:p1World,
    blockWorld:block.world,guardEffect:571,staminaAtBlock:96,finalHp:[999,970],combatRosterAdmission:false}));
}finally{await browser.close();}
