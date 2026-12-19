// Isolated signed Naruto first J against base Rukia, not a roster change.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-hurt");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const proofs=[];
let shot;
try{
  for(const range of ["near","far"]){
    url.searchParams.set("range",range);
    const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,
      deviceScaleFactor:1,serviceWorkers:"block"});
    const errors=[],flash=[];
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
    const read=()=>page.evaluate(()=>window.bvnRukiaHurtEvidence);
    const until=async(fn,label)=>{
      for(let i=0;i<550;i++){
        if(errors.length)throw new Error(errors.join("; "));
        const e=await read();if(e&&fn(e))return e;
        await page.clock.runFor(7);await sleep(5);
      }
      throw new Error(range+" "+label+" "+JSON.stringify((await read())?.rows?.at(-1)));
    };
    const initial=await until(e=>e.painted?.narutoFrame===1&&e.painted.rukiaFrame===1&&e.rows?.length,
      "signed idle pair missing");
    assert.deepEqual([initial.scope,initial.range,initial.actor,initial.symbol,initial.attacker,
      initial.attackerSymbol,initial.combatRosterAdmission],
      ["signed-naruto-first-j-rukia-hurt",range,"rukia",499,"naruto",737,false]);
    assert.equal(initial.manifest,"0af21dc4fe41bc91c10e14879e20080673e4c716955b651c61826f96beca9695");
    const gap=Math.abs(initial.painted.narutoX-initial.painted.rukiaX);
    assert(Math.abs(gap-(range==="near"?46:263))<1e-6);
    const boundary=initial.rows.at(-1).world;
    await page.keyboard.down("j");await page.clock.runFor(44);await page.keyboard.up("j");
    const ignored=await until(e=>e.rows.some(r=>r.world>boundary&&r.p1J),"P1 J negative input was not sampled");
    assert(ignored.rows.filter(r=>r.world>boundary).every(r=>!r.admitted&&!r.contact&&r.hp===1000));
    const cdp=await context.newCDPSession(page);
    const r=await page.locator('#rukia-hurt-controls [data-key="Numpad1"]').boundingBox();
    assert(r?.height>0,"Missing real P2 touch control");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id:1,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
    const admitted=await until(e=>e.rows.some(r=>r.world>boundary&&r.p2J&&r.admitted),"P2 physical J not admitted");
    const attackStart=admitted.rows.find(r=>r.world>boundary&&r.p2J&&r.admitted);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    if(range==="near"){
      await until(e=>e.painted.narutoFrame===132&&e.painted.rukiaFrame===854&&e.painted.hp===980,
        "real cold F854 hurt frame did not paint");
      if(process.env.BVN_RUKIA_HURT_SCREENSHOT)shot=await page.screenshot();
    }
    const end=await until(e=>{
      const rows=e.rows.filter(r=>r.world>=attackStart.world),last=rows.at(-1);
      return rows.some(r=>r.narutoFrame===132&&r.swingSoundId===58)&&last?.narutoFrame===1&&
        last.rukiaFrame===1&&(range==="far"||last.canBeHit)&&!last.p2J;
    },"both signed actors did not recover after J");
    const rows=end.rows.filter(r=>r.world>=attackStart.world);
    const contacts=rows.filter(r=>r.contact&&!r.heldByFreeze);
    const swings=rows.filter(r=>r.swingSoundId===58&&!r.heldByFreeze);
    assert.equal(swings.length,1);
    assert.equal(swings[0].narutoFrame,132);
    if(range==="near"){
      assert.equal(contacts.length,1);
      const hit=contacts[0],at=rows.indexOf(hit);
      assert.deepEqual([hit.narutoFrame,hit.rukiaFrame,hit.hp],[132,854,980]);
      assert.equal((rows[at-1]?.hp??1000)-hit.hp,20);
      const active=rows.slice(at+1).find(r=>!r.heldByFreeze&&r.rukiaX!==hit.rukiaX);
      assert(active,"No recovered live Rukia hurt displacement");
      assert(Math.abs(active.rukiaX-hit.rukiaX+1)<1e-6);
      const hurt=rows.slice(at).filter(r=>r.rukiaFrame!==1);
      assert.equal(Math.max(...hurt.map(r=>r.rukiaFrame)),861);
      const idleIndex=rows.findIndex((r,i)=>i>at&&r.rukiaFrame===1);
      assert(idleIndex>at,"No original hurt-to-idle callback");
      const idle=rows[idleIndex];
      assert.equal(idle.canBeHit,false);
      const hurtCallbacks=rows.slice(at+1,idleIndex+1).filter(r=>r.animation&&!r.heldByFreeze);
      assert.equal(hurtCallbacks.length,13);
      const actualAnimation=rows.slice(idleIndex+1).find(r=>r.animation&&!r.heldByFreeze);
      assert(actualAnimation?.canBeHit,"Rukia immunity did not clear at the subsequent animation callback");
      assert(rows.slice(at).every(r=>r.hp===980));
    }else{
      assert.deepEqual(contacts,[]);
      assert(rows.every(r=>r.hp===1000&&r.rukiaFrame===1&&!r.freeze&&!r.heldByFreeze&&
        Math.abs(r.rukiaX-initial.painted.rukiaX)<1e-6));
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(flash,[]);
    proofs.push({range,gap,p2Touch:true,contacts:contacts.length,damage:1000-rows.at(-1).hp,narutoSwing:58});
    await context.close();
  }
  if(shot)await writeFile(process.env.BVN_RUKIA_HURT_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed-naruto-first-j-rukia-hurt",viewport:[844,390],proofs}));
}finally{await browser.close();}
