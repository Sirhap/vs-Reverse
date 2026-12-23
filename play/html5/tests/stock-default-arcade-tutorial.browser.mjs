import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname)&&!url.search&&!url.hash);
const sample=process.env.BVN_ARCADE_TEST_DRAW;
const combat=process.env.BVN_ARCADE_COMBAT??"live";
const natural=process.env.BVN_ARCADE_NATURAL==="1";
const bad=process.env.BVN_ARCADE_BAD??"",ninja=process.env.BVN_ARCADE_NINJA==="1",browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));if(bad)await c.route("**/assets/"+({chunk:"stock-arcade-tutorial/frames-068.json",manifest:"stock-arcade-tutorial/manifest.json",mission:"stock-arcade/mission.json",village:"muyecun/stage.json",sai:"stock-sai-speed/manifest.json"}[bad]),r=>r.abort());
 await c.addInitScript(()=>{window.arcSound=[];const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.loop)window.arcSound.push(["start",this.buffer.sampleRate,this.buffer.length]);return start.apply(this,a);};
  AudioBufferSourceNode.prototype.stop=function(...a){if(this.loop)window.arcSound.push(["stop",this.buffer.sampleRate,this.buffer.length]);return stop.apply(this,a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,notice:document.querySelector("#asset-status").textContent}));
 async function wait(f,why){for(let i=0;i<1000;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(f(w))return w;await p.clock.runFor(20);await sleep(3);}const w=await read();throw Error(why+" "+JSON.stringify({t:w.t?.phase,a:w.a,s:w.s?.phase,notice:w.notice}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);await wait(w=>w.t.titleInput,"title");await tap(396,300);
 w=await wait(w=>w.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(w=>w.t.section==="single"&&w.t.rows.some(r=>r.key==="arcade"),"single menu");
 async function arcade(){await p.clock.runFor(260);const row=(await read()).t.rows.find(r=>r.key==="arcade");await mid(row);await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();
 if(bad==="manifest"||bad==="mission"){
  w=await wait(w=>w.t.phase==="ready"&&w.notice.includes("未就绪"),"missing data rejected");assert(!w.a&&!w.s);console.log(JSON.stringify({bad,notice:w.notice}));
 }else{
  w=await wait(w=>w.a?.phase==="tutorial"||w.t.phase==="ready"&&w.notice.includes("再选一次"),"tutorial");
  if(!w.a){await arcade();w=await wait(w=>w.a?.phase==="tutorial","tutorial retry");}
  assert.equal(w.a.mode,20);assert(!w.s);await tap(741,28);assert.equal((await read()).a.skipping,false);
  await p.clock.runFor(1020);
  if(natural){
    for(let i=0;i<380;i++){const a=(await read()).a;if(a?.phase!=="tutorial"||a.frame>=350)break;await p.clock.runFor(150);await sleep(8);}
    if(process.env.BVN_ARCADE_TUTORIAL_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_TUTORIAL_SHOT});
    for(let i=0;i<1100&&(await read()).a.phase==="tutorial";i++){await p.clock.runFor(150);await sleep(6);}
  }else if(ninja){await p.keyboard.down("k");await p.clock.runFor(60);await p.keyboard.up("k");}else await tap(741,28);
  if(bad==="chunk"){
   w=await wait(w=>w.a?.phase==="unavailable","corrupted frames rejected");assert(!w.s);assert(w.a.frame<1211);assert(!w.a.mission);
  }else{
   w=await wait(w=>w.s?.mode===20&&w.s.stage==="fighter"&&w.s.inputReady,"only P1 fighter");
   assert.equal(w.a.frame,1211);assert.equal(w.a.skipping,!natural);assert(w.s.seats[1].hidden);
   const x=ninja?750:40;await tap(x,125);if(ninja)await tap(x,125);
   w=await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"only P1 assist");const id=ninja?"naruto":"ichigo";assert.deepEqual(w.s.fighterChoices,[id]);assert(w.s.seats[1].hidden);
   // Optional deterministic draw (test only, not injected into production). All other randomness is untouched.
   if(process.env.BVN_ARCADE_LIFE==="2")await p.evaluate(()=>{localStorage.setItem("bvn33-native-fighter-life","2");localStorage.setItem("bvn33-native-fight-time","30");});
   if(combat==="high")await p.evaluate(()=>localStorage.setItem("bvn33-native-com-level","3"));
   if(["cpu","player","dash"].includes(combat))await p.evaluate(c=>{
     const native=Math.random;Math.random=()=>{if(!Error().stack.includes("stock-arcade-level1-neutral"))return native();
       if(c==="dash")return 0;if(c==="player")return .9;
       const r=window.bvnLocalDuelEvidence?.rows.at(-1);return r&&Math.abs(r.p1.x-r.p2.x)<190?.04:.9;};
   },combat);
   if(sample!=null)await p.evaluate(d=>{const normal=Math.random;Math.random=()=>{if(!Error().stack.includes("initSingle"))return normal();Math.random=normal;return Number(d);};},sample);
   await tap(40,125);w=await wait(w=>w.a?.mission,"true mission");
   const mission=w.a.mission;assert.equal(mission.p1.fighter,id);assert.equal(mission.p1.assister,"kon");assert.equal(mission.index,0);
   assert.deepEqual(mission.enemyPool,ninja?["uryuu","chad","ichigo_zero"]:["naruto","sakura","sasuke"]);assert(mission.enemyPool.includes(mission.p2.fighter));assert.equal(mission.p2.assister,ninja?"orihime":"sai");assert.equal(mission.map,ninja?"jianchang":"muyecun");
   if(!ninja&&mission.p2.fighter==="naruto"){
    w=await wait(w=>["to-intro","intro","round-open-boundary","loaded-boundary","loading-failed"].includes(w.a.phase),"original six resource queue");
    const snap=w.s.loading,receipts=w.s.qualifiedLoading.receipts;
    if(bad==="village"||bad==="sai"){assert.equal(w.a.phase,"loading-failed");assert(!w.a.loaded);assert.equal(snap.phase,"failed");assert.equal(snap.completed,bad==="sai"?3:4);}
    else{
      assert.notEqual(w.a.phase,"loaded-boundary","stock first-stage intro did not prepare");assert.equal(snap.completed,6);assert.equal(snap.phase,"ready-boundary");assert.equal(snap.panelY,80);
      assert.deepEqual(receipts.map(x=>[x.id,x.seat]),[["ichigo",1],["naruto",2],["kon",1],["sai",2],["muyecun",null],[null,null]]);
      assert.deepEqual(receipts[5].tracks.map(t=>t.url),["assets/bgm/ichigo.mp3","assets/bgm/minren.mp3","assets/bgm/village.mp3"]);
      assert.deepEqual(w.a.loaded,{jobs:6,spawn:[{x:374.1,y:569.85},{x:637.1,y:569.85}],floorCount:9,hpRate:1,enemyAttackRate:1});
      assert.equal(snap.paint.panels.length,4);
      if(process.env.BVN_ARCADE_INTRO_SHOT){
        await wait(w=>w.a?.phase==="intro","first stage mounted");for(let n=0;n<160;n++){await p.clock.runFor(34);if(await p.evaluate(()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.movie?.seat===2))break;}
        await p.screenshot({path:process.env.BVN_ARCADE_INTRO_SHOT});
      }
      w=await wait(w=>["active","combat-boundary","round-open-boundary"].includes(w.a.phase),"intro + round one natural end");
      const battle=await p.evaluate(()=>{const e=window.bvnLocalDuelEvidence;return {scope:e.scope,mode:e.mode,map:e.scene,music:e.musicStarted,
        started:e.rows[0],last:e.rows.findLast(r=>r.origin),movies:[...new Set(e.rows.filter(r=>r.movie).map(r=>r.movie.id))],
        idles:e.rows.filter(r=>r.idle).map(r=>[r.idle.id,r.idle.sourceFrame]),frames:e.rows.filter(r=>r.openingPaint).length,
        active:e.playableRematch};});
      assert.deepEqual([battle.mode,battle.map,battle.music,battle.active],[20,"muyecun",true,combat!=="high"]);
      assert.deepEqual(battle.movies,["ichigo","naruto"]);assert.deepEqual(battle.idles,[["ichigo",922],["naruto",1179]]);
      assert.equal(battle.started.p1.x,374.1);assert.equal(battle.started.p2.x,637.1);
      assert.equal(battle.last.clockTime,process.env.BVN_ARCADE_LIFE==="2"?30:60);assert.equal(battle.last.p2.hp,process.env.BVN_ARCADE_LIFE==="2"?2000:1000);
      assert(battle.last.hudVisible&&battle.last.sourceActionOpen);
      if(combat!=="high"){
        const row=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));
        if(combat==="player"){
          await p.keyboard.down("Numpad1");await p.keyboard.down("d");
          for(let i=0;i<100;i++){await p.clock.runFor(16);let r=await row();if(Math.abs(r.p1.x-r.p2.x)<48)break;}
          await p.keyboard.up("d");await p.keyboard.up("Numpad1");await p.keyboard.down("j");
        }
        w=await wait(w=>w.a.phase==="combat-boundary","real first exchange / explicit action boundary");
        if(combat==="player")await p.keyboard.up("j");
        const r=await row();assert.equal(r.cpu.level,1);assert.equal(r.p2HumanInput,false);
        if(combat==="cpu"||combat==="player"){assert.equal(r.cpu.reason,"contact");assert.equal(r.contacts[0].attacker,combat==="cpu"?"p2":"p1");
          const life=battle.started.p1.hp;assert.equal(combat==="cpu"?r.p1.hp:r.p2.hp,life-(combat==="cpu"?20:40));}
        if(combat==="dash")assert.equal(r.cpu.reason,"dash");
        console.log(JSON.stringify({combat,reason:r.cpu.reason,contacts:r.contacts,hp:[r.p1.hp,r.p2.hp],position:[r.p1.x,r.p2.x]}));
      }else assert.equal(w.a.phase,"round-open-boundary");
      assert(w.notice.includes("尚未接入"));
    }
    assert(w.s.transfer.rows.some(r=>r.phase==="awaiting-loading-build"));assert(!w.s.events.some(e=>e.type==="init-map"));
   }else{
   assert(!w.s.events.some(e=>["init-map","load-game","build-game"].includes(e.type)));assert(w.notice.includes("尚未接入"));assert(!w.s.loading);assert.equal(w.s.phase,"arcade-pending");
   }
   if(process.env.BVN_ARCADE_BOUNDARY_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_BOUNDARY_SHOT});
  }
  const sounds=await p.evaluate(()=>window.arcSound);
  assert.deepEqual(sounds.slice(0,4),[["start",16000,893952],["stop",16000,893952],["start",16000,1121472],["stop",16000,1121472]]);
  if(!bad)assert.deepEqual(sounds[4],["start",16000,929088]);
  console.log(JSON.stringify({bad,arcade:w.a,stage:w.s?.stage,notice:w.notice,sound:await p.evaluate(()=>window.arcSound)}));
  await p.getByRole("button",{name:"返回标题"}).click();await wait(v=>v.t?.generation>1&&v.t.phase==="title","return title");
 }
 assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
}finally{await browser.close();}
