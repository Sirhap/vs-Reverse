// Original held-J poll: one physical gesture can admit two signed actions, never a buffered release.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j-chain");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const proofs=[];
let shot;
try{
  for(const [name,range,hold] of [["near-held","near",true],["near-release","near",false],["far-held","far",true]]){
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
    const read=()=>page.evaluate(()=>window.bvnRukiaJChainEvidence);
    const until=async(fn,label)=>{
      for(let i=0;i<700;i++){
        if(errors.length)throw new Error(errors.join("; "));
        const e=await read();
        if(e&&fn(e))return e;
        await page.clock.runFor(6);await sleep(4);
      }
      throw new Error(name+" "+label+" "+JSON.stringify((await read())?.rows?.at(-1)));
    };
    const initial=await until(e=>e.painted?.attackerFrame===1&&e.painted?.targetFrame===1&&e.painted.hp===1000,
      "missing signed standing animation");
    assert.deepEqual([initial.scope,initial.range,initial.combatRosterAdmission],["signed-rukia-base-ground-j-chain",range,false]);
    assert.equal(initial.chainManifest,"be1f834217bebcd064434aa12af7847dff917af961a4f955710e54750579622e");
    const gap=Math.abs(initial.painted.attackerX-initial.painted.targetX);
    if(range==="near")assert(Math.abs(gap-40)<1e-6);
    else assert(gap>40);
    const cdp=await context.newCDPSession(page);
    const rect=await page.locator('#attack-controls [data-key="KeyJ"]').boundingBox();
    assert(rect?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id:1,x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2),
    }]});
    const accepted=await until(e=>e.rows.some(r=>r.heldJ&&r.admitted),"physical J did not admit J1");
    const start=accepted.rows.find(r=>r.heldJ&&r.admitted).world;
    const trace=e=>e.rows.filter(r=>r.world>=start);
    if(hold){
      const chain=await until(e=>trace(e).some(r=>r.admittedJ2),"held physical J did not admit J2");
      const rows=trace(chain);
      const admission=rows.findIndex(r=>r.admittedJ2);
      const grant=rows.findIndex(r=>r.grant&&r.attackerFrame===157);
      assert(grant>=0&&grant<admission,"Original F157 grant did not precede J2 admission");
      assert(rows.slice(0,admission+1).every(r=>r.heldJ),"No continuously held physical J through admission");
      assert.equal(rows.slice(0,grant+1).some(r=>r.admittedJ2),false);
    }else{
      assert(trace(accepted).every(r=>r.attackerFrame<157&&!r.admittedJ2),
        "Early-release fixture already crossed the source grant");
    }
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    if(name==="near-held"){
      await until(e=>e.painted.attackerFrame===181&&e.painted.hp===940&&trace(e).some(r=>
        r.attackerFrame===181&&r.contact&&!r.heldByFreeze),"signed J2 F181 hit did not paint");
      if(process.env.BVN_RUKIA_J_CHAIN_SCREENSHOT)shot=await page.screenshot();
    }
    const end=await until(e=>trace(e).some(r=>r.attackerFrame===(hold?180:153)&&r.swingSoundId===72)&&
      e.painted.attackerFrame===1&&trace(e).at(-1)?.attackerFrame===1&&!trace(e).at(-1).heldJ,
    "Original swing and full recovery not seen");
    await page.clock.runFor(145);
    const settled=await read(),rows=trace(settled);
    const contacts=rows.filter(r=>r.contact&&!r.heldByFreeze);
    const admissions=rows.filter(r=>r.admittedJ2);
    const swings=rows.filter(r=>r.swingSoundId===72&&!r.heldByFreeze).map(r=>r.attackerFrame);
    assert.deepEqual(swings,hold?[153,180]:[153]);
    assert.equal(admissions.length,hold?1:0);
    assert(!contacts.some(r=>r.attackerFrame===180),"F180 swing was incorrectly a hit");
    assert(!rows.some(r=>r.admittedJ3),"Third action after release");
    if(range==="far"){
      assert.deepEqual(contacts,[]);
      assert(rows.every(r=>r.hp===1000&&!r.freeze&&!r.heldByFreeze));
    }else{
      assert.deepEqual(contacts.map(r=>[r.attackerFrame,r.hp]),hold?[[151,970],[181,940]]:[[151,970]]);
      assert(contacts.every(r=>r.activeFx?.length||r.activeFx));
    }
    assert.equal(settled.painted.attackerFrame,1);
    assert.deepEqual(flash,[]);
    assert.deepEqual(errors,[]);
    proofs.push({name,gap,contacts:contacts.map(r=>r.attackerFrame),
      swings,hp:settled.painted.hp,chainAdmissions:admissions.length,finalFrame:settled.painted.attackerFrame});
    await context.close();
  }
  if(shot)await writeFile(process.env.BVN_RUKIA_J_CHAIN_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed-rukia-base-ground-j-chain",viewport:[844,390],physicalTouch:true,proofs}));
}finally{await browser.close();}
