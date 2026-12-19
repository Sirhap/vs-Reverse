// Private first-J evidence, not a live combat roster claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const summaries=[];
try{
  for(const range of ["near","far"]){
    url.searchParams.set("range",range);
    const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,
      hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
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
    const read=()=>page.evaluate(()=>window.bvnRukiaJ1Evidence);
    const until=async(fn,label)=>{
      for(let i=0;i<600;i++){
        if(errors.length)throw new Error(errors.join("; "));
        const e=await read();if(e&&fn(e))return e;
        await page.clock.runFor(8);await sleep(5);
      }
      throw new Error(range+" "+label);
    };
    const initial=await until(e=>e.painted?.attackerFrame===1&&e.painted.targetFrame===1&&e.painted.hp===1000,
      "signed standing actors failed to paint");
    assert.equal(initial.range,range);
    assert.deepEqual([initial.attacker,initial.victim,initial.combatRosterAdmission],["rukia","naruto",false]);
    assert(initial.scope&&initial.standsigned&&initial.symbol!=null&&initial.victimSymbol!=null);
    assert.equal(initial.attackManifest,"61a89b03731aa8deeb0ff629ecde6dfc20c14e1b1b8c75e1475c94654ea41766");
    const gap=Math.abs(initial.painted.attackerX-initial.painted.targetX);
    if(range==="near")assert.equal(gap,40);
    else assert(gap>40);
    const cdp=await context.newCDPSession(page);
    const control=await page.locator('#attack-controls [data-key="KeyJ"]').boundingBox();
    assert(control?.height>0,"No physical J control");
    const touch={id:1,x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)};
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[touch]});
    const admission=await until(e=>e.rows?.some(r=>r.heldJ&&r.admitted),"physical J was not admitted");
    const start=admission.rows.find(r=>r.heldJ&&r.admitted);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});

    let shot;
    if(range==="near"){
      await until(e=>e.painted.attackerFrame===151&&e.painted.targetFrame===1033&&e.painted.hp===970,
        "near touch J did not paint F151/F1033 and 970 HP");
      if(process.env.BVN_RUKIA_J1_HIT_SCREENSHOT)shot=await page.screenshot();
    }
    const end=await until(e=>{
      const rows=e.rows.filter(r=>r.world>=start.world);
      return rows.some(r=>r.attackerFrame===153&&r.swingSoundId===72)&&
        rows.at(-1)?.attackerFrame===1&&e.painted.attackerFrame===1&&!rows.at(-1).heldJ;
    },"first J swing and recovery not observed");
    const relevant=end.rows.filter(r=>r.world>=start.world);
    const contacts=relevant.filter(r=>r.contact&&!r.heldByFreeze);
    const swings=relevant.filter(r=>r.swingSoundId===72&&!r.heldByFreeze);
    assert.equal(swings.length,1,"Expected one published original swing");
    assert.equal(swings[0].attackerFrame,153);
    assert.deepEqual([...new Set(relevant.map(r=>r.attackerFrame).filter(f=>f>=151&&f<=153))],[151,152,153]);
    if(range==="near"){
      assert.equal(contacts.length,1,"Only one contact per authored J1");
      const hit=contacts[0],at=relevant.indexOf(hit);
      assert.deepEqual([hit.attackerFrame,hit.targetFrame,hit.hp,hit.freeze],[151,1033,970,3]);
      assert.equal((relevant[at-1]?.hp??1000)-hit.hp,30);
      const fx=Array.isArray(hit.fx)?hit.fx:[hit.fx];
      assert(fx.some(e=>e===662||e?.source===662||e?.id===662||e?.symbol===662),"Missing original #662 contact effect");
      const hold=relevant.slice(at+1,at+3);
      assert.equal(hold.length,2);
      for(const r of hold){
        assert(r.heldByFreeze);
        for(const key of ["attackerFrame","targetFrame","attackerX","attackerY","targetX","targetY","hp"])
          assert.equal(r[key],hit[key],"Hitstop altered "+key);
      }
      assert.equal(Boolean(relevant[at+3]?.heldByFreeze),false);
      assert.equal(relevant.filter(r=>r.heldByFreeze).length,2);
      assert(relevant.indexOf(swings[0])>at,"Swing #72 preceded source contact");
      assert.equal(relevant.at(-1).hp,970);
    }else{
      assert.equal(contacts.length,0);
      assert(relevant.every(r=>r.hp===1000&&!r.freeze&&!r.heldByFreeze&&
        (Array.isArray(r.fx)?r.fx.length===0:!r.fx)),"Far whiff changed combat state");
    }
    assert.deepEqual(flash,[]);
    assert.deepEqual(errors,[]);
    if(shot)await writeFile(process.env.BVN_RUKIA_J1_HIT_SCREENSHOT,shot,{flag:"wx"});
    summaries.push({range,gap,contacts:contacts.length,hp:relevant.at(-1).hp,swingFrame:153,recoveryFrame:1});
    await context.close();
  }
  console.log(JSON.stringify({scope:"signed Rukia first J only",viewport:"844x390 simulated Chromium touch",runs:summaries}));
}finally{await browser.close();}
