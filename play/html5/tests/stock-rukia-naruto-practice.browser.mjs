// Two sequential native hits in one private signed practice scene, not a roster or trade claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-duet");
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
    ["signed-rukia-naruto-two-seat-practice",["rukia","naruto"],false]);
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
  const p1Shot=process.env.BVN_RUKIA_DUET_P1_SCREENSHOT?await page.screenshot():null;
  const both=await until(idle,"Both actors did not naturally recover to F1");
  const released=both.rows.at(-1);
  const recovered=(await until(r=>idle(r)&&r.world>released.world&&r.animation,
    "No post-recovery animation callback")).rows.at(-1);
  assert.deepEqual([recovered.p1.hp,recovered.p2.hp],[1000,970]);
  const accepted=gap(recovered)>45?await approach(3):recovered;
  assert(gap(accepted)>20&&gap(accepted)<=46);
  assert.deepEqual([accepted.p1.hp,accepted.p2.hp],[1000,970]);

  await down("Numpad1",4);
  await until(r=>r.held.p2J&&!r.held.j&&r.p2.frame>1,"P2 physical touch did not independently admit Naruto J1");
  await up();
  const p2Hit=await until((r,e)=>e.painted.narutoFrame===132&&e.painted.rukiaFrame===854&&
    e.painted.rukiaHp===980&&e.painted.narutoHp===970,"P2 signed counter contact did not paint");
  const p2Damage=p2Hit.rows.filter(r=>r.world>=accepted.world&&r.p1.hp===980&&r.p2.frame===132&&r.contact);
  assert(p2Damage.length>0&&p2Damage[0].world>p1World);
  const p2Shot=process.env.BVN_RUKIA_DUET_P2_SCREENSHOT?await page.screenshot():null;
  const end=await until(idle,"Second hurt sequence did not naturally recover");
  assert.deepEqual([end.painted.rukiaHp,end.painted.narutoHp],[980,970]);
  const countDrops=rows=>rows.slice(1).reduce((n,r,i)=>n+
    Number(r.p1.hp<rows[i].p1.hp)+Number(r.p2.hp<rows[i].p2.hp),0);
  assert.equal(countDrops(end.rows.filter(r=>r.world>=firstReady.world)),2);
  assert.deepEqual(end.manifests,initial.manifests);
  assert.equal(await page.evaluate(()=>window.__duetOriginalCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(flash,[]);
  if(p1Shot)await writeFile(process.env.BVN_RUKIA_DUET_P1_SCREENSHOT,p1Shot,{flag:"wx"});
  if(p2Shot)await writeFile(process.env.BVN_RUKIA_DUET_P2_SCREENSHOT,p2Shot,{flag:"wx"});
  console.log(JSON.stringify({scope:initial.scope,viewport:[844,390],sameCanvas:true,physicalTouch:true,
    orderedContacts:[{world:p1World,seat:1,sourceFrame:151,damage:30},
      {world:p2Damage[0].world,seat:2,sourceFrame:132,damage:20}],finalHp:[980,970],combatRosterAdmission:false}));
}finally{await browser.close();}
