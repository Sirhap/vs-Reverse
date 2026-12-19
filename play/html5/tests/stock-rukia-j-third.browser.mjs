// Original third-J animation/sounds at a verified far whiff only.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j-third");
url.searchParams.set("range","far");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
let shot;
try{
  for(const heldToThird of [true,false]){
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
    await page.addInitScript(()=>{
      const starts=[],original=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        const b=this.buffer;
        const result=Reflect.apply(original,this,args);
        if(b&&b.numberOfChannels===2&&((b.sampleRate===44100&&b.length===13824)||
          (b.sampleRate===22050&&b.length===8261)))starts.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
        return result;
      };
      Object.defineProperty(window,"__rukiaJ3Audio",{get:()=>starts.slice()});
    });
    const now=Date.UTC(2026,0,1);
    await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
    assert((await page.goto(url.href)).ok());
    const read=()=>page.evaluate(()=>window.bvnRukiaJThirdEvidence);
    const until=async(fn,label)=>{
      for(let i=0;i<800;i++){
        if(errors.length)throw new Error(errors.join("; "));
        const e=await read();if(e&&fn(e))return e;
        await page.clock.runFor(6);await sleep(4);
      }
      throw new Error(label+" "+JSON.stringify((await read())?.rows?.at(-1)));
    };
    const idle=await until(e=>e.painted?.attackerFrame===1&&e.painted.targetFrame===1,"missing original actors");
    assert.deepEqual([idle.scope,idle.range,idle.combatRosterAdmission],
      ["signed-rukia-base-third-j-far","far",false]);
    assert.equal(idle.finishManifest,"8d619c5944911f216a3d0d398e16ae7eec4c9c74d11b8b07aef2b7d7255ca04f");
    assert.equal(idle.slashManifest,"cd3c4618344c5624427e495088e3051a0873af91741d4b37491a787b468ca3bf");
    assert(idle.painted.hp===1000&&Math.abs(idle.painted.attackerX-idle.painted.targetX)>40);
    const cdp=await context.newCDPSession(page);
    const r=await page.locator('#attack-controls [data-key="KeyJ"]').boundingBox();
    assert(r?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id:1,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
    const first=await until(e=>e.rows.some(r=>r.admitted&&r.heldJ),"physical first J not admitted");
    const start=first.rows.find(r=>r.admitted&&r.heldJ).world;
    const rows=e=>e.rows.filter(r=>r.world>=start);
    const lastAdmission=await until(e=>rows(e).some(r=>heldToThird?r.admittedJ3:r.admittedJ2),
      "held J did not admit the expected follow-up");
    const trail=rows(lastAdmission),a2=trail.findIndex(r=>r.admittedJ2),a3=trail.findIndex(r=>r.admittedJ3);
    const g2=trail.findIndex(r=>r.attackerFrame===157&&r.grant==="砍2");
    assert(g2>=0&&g2<a2);
    if(heldToThird){
      const g3=trail.findIndex(r=>r.attackerFrame===184&&r.grant==="砍3");
      assert(a2<g3&&g3<a3);
    }else assert.equal(a3,-1);
    assert(trail.every(r=>r.heldJ),"The original chain was not admitted from one continuously held J");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    if(heldToThird){
      await until(e=>e.painted.slashComposite===true&&e.painted.attackerFrame>=211&&e.painted.attackerFrame<=215,
        "No actually painted original F211–215 attached slash");
      if(process.env.BVN_RUKIA_J3_SCREENSHOT)shot=await page.screenshot();
    }
    await until(e=>rows(e).some(r=>r.attackerFrame===(heldToThird?239:180))&&e.painted.attackerFrame===1&&
      rows(e).at(-1)?.attackerFrame===1&&!rows(e).at(-1).heldJ,"Expected authored return to idle missing");
    await page.clock.runFor(150);
    const final=await read(),full=rows(final);
    assert(full.every(r=>!r.contact&&r.hp===1000&&!r.freeze&&!r.heldByFreeze&&!r.admittedJ4));
    assert.deepEqual(full.filter(r=>r.swingSoundIds.length).map(r=>[r.attackerFrame,r.swingSoundIds]),heldToThird?[[211,[142,143]]]:[]);
    assert.deepEqual([...new Set(full.filter(r=>r.attackMarker).map(r=>r.attackerFrame))],heldToThird?[211,212,213]:[]);
    assert.equal(full.filter(r=>r.admittedJ3).length,heldToThird?1:0);
    if(heldToThird){
      const recovery=full.findIndex(r=>r.attackerFrame===1&&r.world>trail[a3].world);
      assert.equal(full[recovery-1]?.attackerFrame,239,"Original F240 callback didn't return directly from F239 to F1");
      assert(full[recovery]?.animation);
    }
    const audio=await page.evaluate(()=>window.__rukiaJ3Audio);
    assert.deepEqual(audio,heldToThird?[[44100,2,13824,"running"],[22050,2,8261,"running"]]:[]);
    assert.deepEqual(errors,[]);
    assert.deepEqual(flash,[]);
    await context.close();
  }
  if(shot)await writeFile(process.env.BVN_RUKIA_J3_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"signed-rukia-base-third-j-far",viewport:[844,390],physicalTouch:true,
    matchedOrderedAudio:true,compositedSlash:true,earlyReleaseNoThird:true,hp:1000,damageClaimed:false}));
}finally{await browser.close();}
