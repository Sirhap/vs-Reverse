// Bounded stock Level6 opening transcript, not full Flash/global-RNG AI.
// Pure authored decision tape is intentionally .95 per evaluated random call.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
for(const [k,v] of [["mode","local-duel"],["opening","original"],["cpu-opening-trial","original"]])url.searchParams.set(k,v);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await c.newCDPSession(p);
  const point=async(query,id)=>{
    const n=p.locator(query);await n.waitFor({timeout:15000});
    const r=await n.boundingBox();assert(r&&r.width>25);
    return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
  };
  const down=points=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const rows=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows);
  const until=async(predicate,label,tries=255)=>{
    for(let i=0;i<tries;i++){
      const all=await rows(),a=all.at(-1);if(predicate(a,all))return a;
      await p.clock.runFor(16);
    }
    throw new Error(label+" "+JSON.stringify((await rows()).slice(-2)));
  };
  await down([await point("[data-round-start]",1)]);await up();
  assert(await p.locator('[data-key="ArrowRight"]').isHidden());
  assert(await p.locator('[data-key="Numpad1"]').isHidden());
  await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad1");
  const intro=await until(r=>r.opening?.rootFrame===58,"Original opening gate F58");
  assert(!intro.opening.actionEnabled&&!intro.p2HumanInput);
  assert.equal(intro.cpu.phase,"opening");
  await p.keyboard.up("ArrowRight");await p.keyboard.up("Numpad1");
  await until(r=>r.opening?.actionEnabled,"Original opening gate F88");
  await down([await point('#local-duel-controls [data-key="KeyD"]',2)]);
  const controlled=await until(r=>r.p1.right&&r.p1.pose==="walk","Real P1 touch initiated walk");
  await p.clock.runFor(70);await up();
  const first=await until(r=>r.cpu.phase==="pursuit"&&r.p2.pose==="walk","CPU did not consume a source-derived direction");
  const trail=await rows(),time=trail.find(r=>r.cpu?.decision?.wall===r.tick&&r.cpu.decision.commands.left);
  assert(time&&time.opening.actionEnabled,"CPU command before original action gate");
  assert.equal(time.cpu.decision.draws.length,14);
  assert(time.cpu.decision.draws.every(d=>d.value===.95));
  assert.equal(time.cpu.decision.draws[0].threshold,9);
  assert.equal(time.cpu.decision.draws[0].passed,false);
  const moving=await until(r=>r.p2.x<first.p2.x,"CPU raw velocity did not move Naruto");
  const before=(await rows()).find(r=>r.tick===moving.tick-1);
  assert(Math.abs(moving.p2.x-before.p2.x+4)<1e-7);
  assert(moving.p2.frame>=10&&moving.p2.frame<=23);
  const walkShot=process.env.BVN_CPU_WALK_SCREENSHOT?await p.screenshot():null;
  const hit=await until(r=>r.cpu.phase==="complete","The first controlled source J did not land");
  const decision=hit.cpu.decision, contact=hit.cpu.contact;
  assert(decision.inAttackRange&&decision.commands.attack);
  assert.deepEqual([contact.attacker,contact.target,contact.sourceFrame,contact.rawDamage,hit.p1.hp,hit.p2.hp],["p2","p1",132,20,980,1000]);
  assert(contact.hitRect.width>0&&contact.hitRect.height>0&&hit.effects.p2.source===662);
  assert((await rows()).every(r=>!r.p2HumanInput));
  assert(!errors.length,errors.join("\n"));
  if(walkShot)await writeFile(process.env.BVN_CPU_WALK_SCREENSHOT,walkShot,{flag:"wx"});
  if(process.env.BVN_CPU_J_SCREENSHOT)await writeFile(process.env.BVN_CPU_J_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:"controlled Level6 stock Naruto opening only",viewport:[844,390],startGate:88,
    actualP1Touch:controlled.tick,firstDecision:time.tick,firstCpuMove:moving.tick,walkDelta:-4,
    cpuHumanInput:false,actualCpuJ:contact.sourceFrame,damage:20,contactWidth:contact.hitRect.width}));
}finally{await b.close();}
