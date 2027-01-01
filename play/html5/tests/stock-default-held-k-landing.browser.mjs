import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {join} from "node:path";

const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash,"default title URL required");
const seats=[
  {seat:"p1",fighter:"ichigo",motion:"ichigoJump",jump:"k",attack:"j"},
  {seat:"p2",fighter:"naruto",motion:"narutoJump",jump:"Numpad2",attack:"Numpad1"},
];
const selected=process.env.BVN_HELD_K_SEAT;
if(selected)assert(seats.some(s=>s.seat===selected));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
  for(const s of seats.filter(s=>!selected||s.seat===selected)){
    const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
    try{
      const p=await c.newPage(),errors=[],external=[];
      p.on("pageerror",e=>errors.push(e.message));
      await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
      await c.addInitScript(()=>{
        // Native Canvas/audio observation only; all gameplay uses normal input.
        const m={voices:[],f59:{ichigo:0,naruto:0},air:0,land:0};
        const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
        AudioBufferSourceNode.prototype.start=function(...args){
          const r=Reflect.apply(start,this,args);
          if(this.buffer&&!this.loop)m.voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
          return r;
        };
        CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
          const r=Reflect.apply(draw,this,[image,...args]);
          if(this.canvas.id==="duel"&&args.length===8&&this.globalAlpha===1){
            const [sx,sy,sw,sh]=args;
            if(image.width===72&&image.height===881&&sx===1&&[111,221].includes(sy)&&sw===70&&sh===109)m.f59.ichigo++;
            if(image.width===47&&image.height===519&&sx===1&&[75,149].includes(sy)&&sw===45&&sh===73)m.f59.naruto++;
            if(image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")m.air++;
            if(image.width===333&&image.height===17&&sw===37&&sh===17)m.land++;
          }
          return r;
        };
        Object.defineProperty(window,"__heldKObservation",{get:()=>JSON.parse(JSON.stringify(m))});
      });
      const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
        f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),mode:window.bvnStockTrainingFightEvidence?.mode,
        pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
        returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
      const wait=async(fn,label,stepMs=18)=>{
        for(let i=0;i<1800;i++){const v=await read();if(errors.length)throw Error(errors.join(";"));if(fn(v))return v;await p.clock.runFor(stepMs);await sleep(6);}
        const v=await read();
        throw Error(label+" "+JSON.stringify({notice:v.notice,stage:v.s?.stage,loading:v.s?.loading,admitted:v.admitted,
          row:v.f&&{world:v.f.world,tick:v.f.tick,p1:v.f.p1,p2:v.f.p2,ichigoJump:v.f.ichigoJump,narutoJump:v.f.narutoJump},pause:v.pause}));
      };
      const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
      const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
      const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
      let w=await wait(v=>v.t?.boot?.button&&Math.abs(v.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
      const generation=(await wait(v=>v.t?.titleInput,"title")).t.generation;await tap(396,300);w=await wait(v=>v.t?.menuInput,"menu");
      let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);
      row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
      w=await wait(v=>v.s?.stage==="fighter"||v.t?.menuInput&&v.notice?.startsWith("练习素材已准备好"),"stock practice package");
      if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
      await wait(v=>v.s?.stage==="fighter"&&v.s.inputReady,"fighters");
      await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"P1 Ichigo");
      await tap(750,125);await wait(v=>v.s.seats[1].frame===5,"P2 Naruto");
      await wait(v=>v.s.stage==="assist"&&v.s.inputReady,"assists");
      await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"Kon");await tap(750,125);
      w=await wait(v=>v.s.stage==="map"&&v.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","naruto"]);assert.deepEqual(w.s.assists,["kon","garra"]);
      await mid(w.s.mapPaint.hitZones.right);w=await wait(v=>v.s.mapId==="xianshi","map");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
      w=await wait(v=>v.mode===40&&v.admitted&&v.f?.actionEnabled&&v.f.overlayFrame===null&&v.f.p1.frame===1&&v.f.p2.frame===1,"admitted default Mode40");
      const observed=()=>p.evaluate(()=>window.__heldKObservation);
      const brief=r=>({world:r.world,tick:r.tick,frame:r[s.seat].frame,y:r[s.seat].y,action:r[s.seat].actionState,
        k:r[s.seat].k,j:r[s.seat].j,jumpTimes:r[s.motion]?.jumpTimes,event:r[s.motion]?.event});
      const traceSince=start=>p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=n&&r.worldRan),start);
      const at=(v,event)=>v.f?.worldRan&&v.f[s.motion]?.event===event;
      const idle=v=>v.f?.worldRan&&v.f[s.seat].frame===1&&v.f[s.seat].actionState===0&&v.f[s.seat].y===570;
      const initialWorld=w.f.world,mediaBefore=await observed();
      // Exactly one real keydown; no repeated/repressed K until the fresh
      // ground jump after the first full cycle has already launched.
      await p.keyboard.down(s.jump);
      const first=(await wait(v=>at(v,"launch"),s.seat+" ground launch",4)).f;
      const second=(await wait(v=>at(v,"air-launch"),s.seat+" second launch",4)).f;
      assert.deepEqual([first[s.seat].frame,first[s.motion].jumpTimes,second[s.seat].frame,second[s.motion].jumpTimes],[59,1,59,0]);
      const landing=(await wait(v=>at(v,"land"),s.seat+" first full landing",4)).f;
      assert([74,75].includes(landing[s.seat].frame)&&landing[s.seat].y===570&&landing[s.motion].jumpTimes===2);
      const stood=(await wait(idle,s.seat+" F79 restores standing",4)).f;
      const cycle=await traceSince(first.world);
      assert(cycle.every(r=>r[s.seat].k),"the original K remained continuously held without any second keydown");
      assert.equal(cycle.filter(r=>r[s.motion]?.event==="launch").length,1);
      assert.equal(cycle.filter(r=>r[s.motion]?.event==="air-launch").length,1,"no third airborne jump");
      const repeat=(await wait(v=>v.f?.worldRan&&v.f.world>stood.world,s.seat+" next eligible world",4)).f;
      console.log(JSON.stringify({seat:s.seat,first:brief(first),second:brief(second),land:brief(landing),idle:brief(stood),repeat:brief(repeat)}));
      assert.equal(repeat.world,stood.world+1);assert(repeat[s.seat].k);
      assert.equal(repeat[s.motion].event,"admit","held classic K should start a new ground jump after F79");
      assert.equal(repeat[s.seat].frame,54);assert.equal(repeat[s.motion].jumpTimes,2);
      const newLaunch=(await wait(v=>at(v,"launch")&&v.f.world>repeat.world,s.seat+" new ground F59",4)).f;
      assert.equal(newLaunch[s.seat].frame,59);assert.equal(newLaunch[s.motion].jumpTimes,1);
      if(process.env.BVN_HELD_K_SCREENSHOT_DIR)await p.screenshot({path:join(process.env.BVN_HELD_K_SCREENSHOT_DIR,s.seat+"-classic-repeat-F59.png")});
      // Pause while K is physically still held, before the new air grant.
      // Resume without releasing K first; the old key must not leak back.
      await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,s.seat+" pause",4);await p.keyboard.up("Escape");
      const pausedWorld=w.f.world;
      await p.clock.runFor(80);
      assert.equal((await read()).f.world,pausedWorld,"paused world does not move");
      await p.keyboard.down("Escape");w=await wait(v=>!v.pause?.open,s.seat+" resume",4);await p.keyboard.up("Escape");
      const resumed=(await wait(v=>v.f?.worldRan&&v.f.world>pausedWorld,s.seat+" first resumed world",4)).f;
      assert.equal(resumed[s.seat].k,false,"pause cleared old K even before its physical keyup");
      await p.keyboard.up(s.jump);
      const land2=(await wait(v=>at(v,"land")&&v.f.world>newLaunch.world,s.seat+" second landing after release",4)).f;
      assert.equal(land2[s.motion].jumpTimes,2);assert.equal(land2[s.seat].y,570);
      const stop=(await wait(idle,s.seat+" final idle",4)).f;
      const all=await traceSince(initialWorld);
      assert.equal(all.filter(r=>r[s.motion]?.event==="launch").length,2);
      assert.equal(all.filter(r=>r[s.motion]?.event==="air-launch").length,1);
      assert.equal(all.filter(r=>r[s.motion]?.event==="land").length,2);
      assert(all.every(r=>r.p1.hp===1000&&r.p2.hp===1000));
      const after=await observed(),voices=after.voices.slice(mediaBefore.voices.length).map(a=>a.join());
      assert.equal(voices.filter(a=>a==="8064,11025,1").length,3);
      assert.equal(voices.filter(a=>a==="3990,22050,1").length,2);
      assert(after.f59[s.fighter]>mediaBefore.f59[s.fighter]&&after.air>mediaBefore.air&&after.land>mediaBefore.land);
      console.log(JSON.stringify({seat:s.seat,newLaunch:brief(newLaunch),pausedWorld,resumed:brief(resumed),land2:brief(land2),
        final:brief(stop),voices,draws:{f59:after.f59[s.fighter]-mediaBefore.f59[s.fighter],air:after.air-mediaBefore.air,land:after.land-mediaBefore.land}}));
      // J+K must never be admitted as K on a fresh eligible ground world;
      // a legitimate distinct action (e.g. an authored transformation) is
      // outside this movement test and is not asserted to be suppressed.
      await p.keyboard.down(s.attack);await p.keyboard.down(s.jump);
      const both=(await wait(v=>v.f?.worldRan&&v.f.world>stop.world,s.seat+" J+K sampled",4)).f;
      assert(both[s.seat].j&&both[s.seat].k);
      assert.notEqual(both[s.motion]?.event,"admit");
      assert.notEqual(both[s.motion]?.event,"launch");
      assert.notEqual(both[s.seat].frame,54);
      await p.keyboard.up(s.jump);await p.keyboard.up(s.attack);
      console.log(JSON.stringify({seat:s.seat,both:brief(both)}));
      await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause after J+K");await p.keyboard.up("Escape");
      const titleRow=v=>v.pause.paint.rows.find(r=>r.key==="game-title");
      await mid(titleRow(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
      const yesRow=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
      w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yesRow(w));
      w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
      await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
      assert(await p.locator("#local-duel-controls").isHidden());
      assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
      console.log(JSON.stringify({mode:40,seat:s.seat,retired:true}));
    }finally{await c.close();}
  }
}finally{await browser.close();}
