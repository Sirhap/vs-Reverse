// Source-signed ordinary living heavy impact; no KO or roster claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","rukia-j-third");
url.searchParams.set("range","near");
url.searchParams.set("impact","original");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
let shot;
try{
  {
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
          (b.sampleRate===22050&&b.length===8261))||b&&b.numberOfChannels===1&&
          ((b.sampleRate===11025&&b.length===8064)||(b.sampleRate===22050&&b.length===10944)))starts.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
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
      ["signed-rukia-base-third-j-heavy","near",false]);
    assert.equal(idle.finishManifest,"8d619c5944911f216a3d0d398e16ae7eec4c9c74d11b8b07aef2b7d7255ca04f");
    assert.equal(idle.slashManifest,"cd3c4618344c5624427e495088e3051a0873af91741d4b37491a787b468ca3bf");
    assert.equal(idle.heavyManifest,"9a1fcd0f66e05af6fa65474ed0aaf24d14643813119afbcc114a6a2206cc6bdb");
    assert.equal(idle.heavyAudioManifest,"d979506096c85883c4363277cdefdebcfb417309af5c62f96fa7b56efc1b9c3c");
    assert.equal(idle.painted.hp,1000);
    const cdp=await context.newCDPSession(page);
    const r=await page.locator('#attack-controls [data-key="KeyJ"]').boundingBox();
    assert(r?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id:1,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),
    }]});
    const first=await until(e=>e.rows.some(r=>r.admitted&&r.heldJ),"physical first J not admitted");
    const start=first.rows.find(r=>r.admitted&&r.heldJ).world;
    const rows=e=>e.rows.filter(r=>r.world>=start);
    const admitted=await until(e=>rows(e).some(r=>r.admittedJ3),"one held physical J did not admit J3");
    const held=rows(admitted);
    assert(held.every(r=>r.heldJ));
    assert(held.some(r=>r.admittedJ2));
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    const painted=await until(e=>e.painted.attackerFrame===212&&e.painted.hp===860&&
      rows(e).some(r=>r.contact?.hitType===3&&r.heavyFx?.source===651),"signed F212 heavy impact did not paint");
    const heavy=rows(painted).find(r=>r.contact?.hitType===3);
    assert.deepEqual([heavy.attackerFrame,heavy.hp,heavy.freeze,heavy.heavyFx.frame,heavy.heavyFx.shine],
      [212,860,24,1,.20]);
    assert(heavy.heavyFx.visible&&heavy.heldJ===false);
    if(process.env.BVN_RUKIA_J3_HEAVY_SCREENSHOT)shot=await page.screenshot();
    await until(e=>rows(e).some(r=>r.attackerFrame===239)&&e.painted.attackerFrame===1,
      "third action did not recover to original idle");
    const final=await read(),trace=rows(final);
    assert.deepEqual(trace.filter(r=>r.contact&&!r.heldByFreeze).map(r=>[r.attackerFrame,r.hp,r.contact.hitType,r.freeze]),
      [[151,970,2,3],[181,940,2,3],[212,860,3,24]]);
    for(const light of trace.filter(r=>r.contact?.hitType===2&&!r.heldByFreeze)){
      const index=trace.indexOf(light);
      assert(light.fx?.source===662||light.activeFx?.some(f=>f.source===662));
      assert.deepEqual(trace.slice(index+1,index+4).map(r=>r.heldByFreeze),[true,true,false]);
    }
    assert.deepEqual(trace.filter(r=>r.swingSoundIds.length).map(r=>[r.attackerFrame,r.swingSoundIds]),[[211,[142,143]]]);
    assert(!trace.some(r=>r.attackerFrame===211&&r.contact),"F211 was audio/marker but not a hit");
    // Match by world receipt, because evidence snapshots can recreate their arrays.
    const hit=trace.findIndex(r=>r.world===heavy.world);
    const parked=trace.slice(hit+1,hit+24);
    assert.equal(parked.length,23);
    assert(parked.every(r=>r.heldByFreeze));
    for(const r of parked)
      for(const k of ["attackerFrame","targetFrame","attackerX","attackerY","targetX","targetY","hp"])
        assert.equal(r[k],heavy[k],"Hitstop changed "+k);
    assert.deepEqual([trace[hit+24].world,trace[hit+24].freeze,trace[hit+24].heldByFreeze],
      [heavy.world+24,0,false]);
    assert(parked.some(r=>r.heavyFx.frame>1),"Original effect did not animate during frozen actors");
    assert.equal(parked.find(r=>r.heavyFx.shakeY!==0)?.heavyFx.shakeY,6);
    assert(parked.every((r,i)=>r.heavyFx.shine===((20-2*(i+1))>5?(20-2*(i+1))/100:0)));
    const audio=await page.evaluate(()=>window.__rukiaJ3Audio);
    assert.deepEqual(audio,[[44100,2,13824,"running"],[22050,2,8261,"running"],
      ...(heavy.heavyFx.voicePlayed?[[22050,1,10944,"running"]]:[]),[11025,1,8064,"running"]]);
    assert.deepEqual(errors,[]);
    assert.deepEqual(flash,[]);
    if(shot)await writeFile(process.env.BVN_RUKIA_J3_HEAVY_SCREENSHOT,shot,{flag:"wx"});
    console.log(JSON.stringify({scope:idle.scope,viewport:[844,390],physicalTouch:true,contacts:[151,181,212],
      hp:860,heavyFreeze:24,heavyHeld:23,heavyEffect:651,randomVictimVoice:heavy.heavyFx.voicePlayed,
      damageClaim:"ordinary living target only"}));
    await context.close();
  }
}finally{await browser.close();}
