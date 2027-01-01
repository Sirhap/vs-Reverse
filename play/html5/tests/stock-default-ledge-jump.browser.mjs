import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {join} from "node:path";

const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash,"default title URL required");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
  const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
  const p=await c.newPage(),errors=[],external=[];
  p.on("pageerror",e=>errors.push(e.message));
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
  await c.addInitScript(()=>{
    // Observation only: call native APIs without changing their arguments.
    const observed={voices:[],launch:{ichigo:0,naruto:0},air:0,land:0};
    const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args);
      if(this.buffer&&!this.loop)observed.voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
      return result;
    };
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      const result=Reflect.apply(draw,this,[image,...args]);
      if(this.canvas.id==="duel"&&args.length===8&&this.globalAlpha===1){
        const [sx,sy,sw,sh]=args;
        // Source jump manifest, ordinary #642/#737 F59 cel rectangles.
        if(image.width===72&&image.height===881&&sx===1&&[111,221].includes(sy)&&sw===70&&sh===109)observed.launch.ichigo++;
        if(image.width===47&&image.height===519&&sx===1&&[75,149].includes(sy)&&sw===45&&sh===73)observed.launch.naruto++;
        // Original effect.swf #172 air-light cells, native lighter composite.
        if(image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")observed.air++;
        if(image.width===333&&image.height===17&&sw===37&&sh===17)observed.land++;
      }
      return result;
    };
    Object.defineProperty(window,"__ledgeObserved",{get:()=>JSON.parse(JSON.stringify(observed))});
  });
  const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
    f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),
    mode:window.bvnStockTrainingFightEvidence?.mode,
    pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
    returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
  const wait=async(fn,label,stepMs=18)=>{
    for(let i=0;i<1800;i++){
      const v=await read();if(errors.length)throw Error(errors.join(";"));
      if(fn(v))return v;
      await p.clock.runFor(stepMs);await sleep(6);
    }
    const v=await read();
    throw Error(label+" "+JSON.stringify({notice:v.notice,stage:v.s?.stage,loading:v.s?.loading,admitted:v.admitted,mode:v.mode,
      row:v.f&&{world:v.f.world,tick:v.f.tick,p1:v.f.p1,p2:v.f.p2,ichigoJump:v.f.ichigoJump,narutoJump:v.f.narutoJump}}));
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
  w=await wait(v=>v.s.stage==="map"&&v.s.inputReady,"map");
  assert.deepEqual(w.s.fighters,["ichigo","naruto"]);assert.deepEqual(w.s.assists,["kon","garra"]);
  await mid(w.s.mapPaint.hitZones.right);w=await wait(v=>v.s.mapId==="xianshi","map");
  await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
  await wait(v=>v.mode===40&&v.admitted&&v.f?.actionEnabled&&v.f.overlayFrame===null&&v.f.p1.frame===1&&v.f.p2.frame===1,"admitted default Mode40");
  const observed=()=>p.evaluate(()=>window.__ledgeObserved),sameY=(a,b)=>Math.abs(a-b)<1e-6;
  const scenarioSeats=[
    {seat:"p1",fighter:"ichigo",motion:"ichigoJump",roof:493.2,edge:297.4393310546875,inside:x=>x<240,
      crossed:x=>x>297.4393310546875,outside:"a",inward:"d",jump:"k",attack:"j"},
    {seat:"p2",fighter:"naruto",motion:"narutoJump",roof:492.2,edge:712.5,inside:x=>x>770,
      crossed:x=>x<712.5,outside:"ArrowRight",inward:"ArrowLeft",jump:"Numpad2",attack:"Numpad1"},
  ];
  const filter=process.env.BVN_LEDGE_SEAT;
  if(filter)assert(scenarioSeats.some(s=>s.seat===filter),"BVN_LEDGE_SEAT must be p1 or p2");
  const chosen=scenarioSeats.filter(s=>!filter||s.seat===filter);
  function brief(r,s){const a=r[s.seat],m=r[s.motion];return {world:r.world,tick:r.tick,x:a.x,y:a.y,frame:a.frame,
    actionState:a.actionState,k:a.k,j:a.j,facing:a.facing,event:m?.event,jumpTimes:m?.jumpTimes};}
  async function prepare(s){
    const idleAt=(v,y)=>v.f?.[s.seat].frame===1&&v.f[s.seat].actionState===0&&sameY(v.f[s.seat].y,y);
    await wait(v=>idleAt(v,570),s.seat+" main floor ready");
    await p.keyboard.down(s.outside);
    await wait(v=>v.f?.worldRan&&s.inside(v.f[s.seat].x),s.seat+" walk under own roof",4);await p.keyboard.up(s.outside);
    await wait(v=>idleAt(v,570),s.seat+" under roof idle");
    await p.keyboard.down(s.jump);
    // Release after the ground launch, before air regrant; hold only until F59 ascends.
    await wait(v=>v.f?.worldRan&&v.f[s.seat].frame===59&&v.f[s.seat].y<565,s.seat+" first ground jump",4);
    await p.keyboard.up(s.jump);
    await wait(v=>idleAt(v,s.roof),s.seat+" roof landing returns idle",4);
    await p.keyboard.down(s.inward);
    const prev=(await wait(v=>v.f?.worldRan&&s.crossed(v.f[s.seat].x)&&sameY(v.f[s.seat].y,s.roof),
      s.seat+" first paid walk step across native roof edge",4)).f;
    assert(prev[s.seat].frame>=10&&prev[s.seat].frame<=26,"crossed while still showing source walk frame");
    assert(!prev[s.seat].k&&!prev[s.seat].j,"no prior airborne input");
    await p.keyboard.up(s.inward);
    return prev;
  }
  async function run(s,kind){
    const prev=await prepare(s),before=await observed();
    if(kind==="both")await p.keyboard.down(s.attack);
    if(kind!=="none")await p.keyboard.down(s.jump);
    const first=(await wait(v=>v.f?.worldRan&&v.f.world>prev.world,s.seat+" first open-air sample "+kind,4)).f;
    assert.equal(first.world,prev.world+1,"no skipped world samples");
    assert.equal(first[s.seat].k,kind!=="none");
    assert.equal(first[s.seat].j,kind==="both");
    if(kind!=="none")await p.keyboard.up(s.jump);
    if(kind==="both")await p.keyboard.up(s.attack);
    console.log(JSON.stringify({seat:s.seat,kind,previous:brief(prev,s),first:brief(first,s)}));
    let launched=null;
    if(kind==="jump"){
      assert.equal(first[s.seat].actionState,14,"fall() must grant K on the first open-air world");
      launched=first[s.motion]?.event==="air-launch"?first:
        (await wait(v=>v.f?.worldRan&&v.f[s.motion]?.event==="air-launch",s.seat+" one-poll air K launch",4)).f;
      assert(launched.world<=first.world+2,"one animation callback, no held input buffer");
      assert.equal(launched[s.seat].frame,59);
      assert.equal(launched[s.motion].jumpTimes,1);
      assert(launched[s.motion].fx.some(e=>e.key==="air"&&e.seat===Number(s.seat[1])));
      await wait(v=>v.f?.worldRan&&v.f.world>launched.world&&v.f[s.seat].frame===59&&v.f[s.seat].y<launched[s.seat].y,
        s.seat+" actual airborne ascent",4);
      if(process.env.BVN_LEDGE_SCREENSHOT_DIR)await p.screenshot({path:join(process.env.BVN_LEDGE_SCREENSHOT_DIR,s.seat+"-ledge-F59.png")});
    }else{
      assert.equal(first[s.seat].frame,69,"no K or J+K keeps ordinary fall");
      assert.equal(first[s.motion].jumpTimes,2,"blocked input spends no jump");
      assert.notEqual(first[s.motion].event,"air-launch");
    }
    const land=(await wait(v=>v.f?.worldRan&&v.f[s.motion]?.event==="land",s.seat+" native main floor landing",4)).f;
    assert(sameY(land[s.seat].y,570));
    assert([74,75].includes(land[s.seat].frame));
    assert.equal(land[s.motion].jumpTimes,2);
    assert(land[s.motion].fx.some(e=>e.key==="land"&&e.seat===Number(s.seat[1])));
    await wait(v=>v.f?.[s.seat].frame===1&&v.f[s.seat].actionState===0&&sameY(v.f[s.seat].y,570),
      s.seat+" return stand",4);
    const trace=await p.evaluate(start=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=start&&r.worldRan),first.world);
    // The actual K/J flags were sampled for exactly one world, not held until grant.
    assert.equal(trace.filter(r=>r[s.seat].k).length,kind==="none"?0:1);
    assert.equal(trace.filter(r=>r[s.seat].j).length,kind==="both"?1:0);
    assert.equal(trace.filter(r=>r[s.motion]?.event==="air-launch").length,kind==="jump"?1:0);
    const after=await observed(),voices=after.voices.slice(before.voices.length).map(a=>a.join());
    const airDraws=after.air-before.air,actorDraws=after.launch[s.fighter]-before.launch[s.fighter],landDraws=after.land-before.land;
    assert(landDraws>0,"original landing FX must actually paint");
    assert.equal(voices.filter(a=>a==="3990,22050,1").length,1,"original landing #17 once");
    if(kind==="jump"){
      assert(airDraws>0&&actorDraws>0,"signed air FX and F59 actor must paint on canvas");
      assert.equal(voices.filter(a=>a==="8064,11025,1").length,1,"original air-jump #7 once");
    }else{
      assert.equal(airDraws,0);assert.equal(actorDraws,0);
      assert.equal(voices.filter(a=>a==="8064,11025,1").length,0,"blocked K cannot play #7");
    }
    assert(trace.every(r=>r.p1.hp===1000&&r.p2.hp===1000));
    console.log(JSON.stringify({seat:s.seat,kind,launch:launched&&brief(launched,s),landing:brief(land,s),
      draws:{air:airDraws,actorF59:actorDraws,land:landDraws},voices,stand:true}));
  }
  for(const s of chosen)for(const kind of ["jump","none","both"])await run(s,kind);
  await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
  const titleRow=v=>v.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(titleRow(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
  const yesRow=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yesRow(w));
  w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
  await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
  assert(await p.locator("#local-duel-controls").isHidden());
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({mode:40,seats:chosen.map(s=>s.seat),retired:true,cases:chosen.length*3}));
}finally{await browser.close();}
