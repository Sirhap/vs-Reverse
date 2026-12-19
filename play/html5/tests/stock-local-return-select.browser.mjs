// Two real, non-tied, 60-second mode-21 rounds, followed by native fighter select.
// Browser clock controls only callback scheduling; all combat uses physical CDP touches.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const {chromium}=createRequire(import.meta.url)("playwright");

export async function runStockLocalReturnSelect({
 previewUrl=process.env.BVN_PREVIEW_URL, screenshotPath=process.env.BVN_RETURN_SELECT_SCREENSHOT,
 defaultFighters=false,setupPage,afterFighter,
}={}) {
const url=new URL(previewUrl);
assert(/^https?:$/.test(url.protocol)&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)&&!url.username&&!url.password,
 "Run against the private loopback preview.");
url.searchParams.set("mode","local-duel");
url.searchParams.set("opening","original");
url.searchParams.set("result","original");
url.searchParams.set("select","original");

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try {
 const context=await browser.newContext({
  isMobile:true,hasTouch:true,viewport:{width:844,height:390},deviceScaleFactor:1,serviceWorkers:"block",
 });
 await context.route("**/*",route=>{
  const target=new URL(route.request().url());
  return target.origin===url.origin&&!(target.pathname.endsWith(".swf")||/ruffle/i.test(target.pathname))
   ?route.continue():route.abort();
 });
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await setupPage?.(page);
 const date=new Date("2026-12-19T03:15:00Z");
 await page.clock.install({time:date});
 await page.clock.pauseAt(new Date(+date+1000));
 await page.goto(url.href);
 await page.locator("[data-round-start]").tap({timeout:15000});

 const cdp=await context.newCDPSession(page);
 const touchPoint=async(code,id)=>{
  const v=await page.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();
  assert(v&&v.width>=36,"Real mobile fight control not available: "+code);
  return {id,x:Math.round(v.x+v.width/2),y:Math.round(v.y+v.height/2)};
 };
 const touch=(type,touchPoints=[])=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 const rows=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows);
 const last=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));
 async function until(label,tries,gap,read,predicate) {
  let value;
  for(let i=0;i<tries;i++){
   await page.clock.runFor(gap);
   value=await read();
   if(predicate(value))return value;
  }
  throw new Error(label+" (last snapshot: "+JSON.stringify(value).slice(0,2000)+")");
 }

 async function scoreRound(number){
  const opened=await until("Missing unlocked original round "+number,150,25,last,
   r=>r.round===number&&r.opening?.actionEnabled&&r.opening?.timerEnabled);
  assert.deepEqual([opened.p1.hp,opened.p2.hp,opened.clockTime],[1000,1000,60]);
  assert.deepEqual([opened.result.p1Wins,opened.result.p2Wins],[number-1,0]);
  assert( !(await page.locator("#duel").getAttribute("data-selector-phase")), "Selector opened before two wins.");

  await touch("touchStart",[await touchPoint("KeyD",1),await touchPoint("ArrowLeft",2)]);
  const walked=await until("Physical movement did not reach J1 range",45,17,last,r=>r.p2.x-r.p1.x<=50);
  assert(walked.p1.x>opened.p1.x&&walked.p2.x<opened.p2.x,"Both hands must move their own fighters.");
  await touch("touchEnd");
  await page.clock.runFor(50);
  const pre=await last();
  await touch("touchStart",[await touchPoint("KeyJ",3)]);
  await page.clock.runFor(39);
  await touch("touchEnd");
  await page.clock.runFor(600);

  const contactRows=(await rows()).filter(r=>r.tick>pre.tick&&r.contacts.length);
  assert.equal(contactRows.length,1,"Require exactly one natural P1 hit in this round.");
  const row=contactRows[0],c=row.contacts[0];
  assert.equal(row.contacts.length,1,"Trades are outside this proof.");
  assert.deepEqual([c.attacker,c.target,c.id,c.kind,c.hpBefore,c.hpAfter],
   ["p1","p2","k1","hit",1000,960]);
  assert([131,132].includes(c.sourceFrame)&&c.sourceFrame===row.p1.frame&&c.hitRect?.width>0&&c.hitRect.height>0,
   "Expected original J1 positive overlap at F131–132.");
  assert(row.clockTime>0);
  const damaged=await last();
  assert.deepEqual([damaged.p1.hp,damaged.p2.hp],[1000,960]);

  // Drive the same native callbacks without letting a full minute of wall time elapse.
  await page.clock.runFor(59000);
  const won=await until("Missing original TIME OVER/winner for round "+number,250,25,last,
   r=>r.round===number&&r.clockTime===0&&r.result?.card?.kind==="winner"&&r.result.card.frame===56);
  assert.deepEqual([won.result.p1Wins,won.result.p2Wins,won.result.card.seat,won.result.card.perfect],[number,0,1,true]);
  assert.deepEqual([won.p1.hp,won.p2.hp,won.clockTime],[1000,960,0]);
  assert((await rows()).some(r=>r.round===number&&r.result?.card?.kind==="timeOver"&&r.clockTime===0),
   "A timer-zero TIME OVER card must precede the winner pose.");
  assert.equal(won.selectPending,false);
  return {round:number,contactTick:row.tick,hitFrame:c.sourceFrame,winnerTick:won.tick};
 }

 const first=await scoreRound(1);
 const next=await until("First win did not lead to fresh round two",320,25,last,r=>r.round===2);
 assert.deepEqual([next.p1.hp,next.p2.hp,next.clockTime,next.result.p1Wins,next.result.p2Wins],[1000,1000,60,1,0]);
 assert.equal(next.selectPending,false);
 const firstTransfer=await rows();
 assert(firstTransfer.some(r=>r.transitionFrame===10)&&firstTransfer.some(r=>r.transitionFrame===26));

 const second=await scoreRound(2);
 const handoffSnapshot=()=>page.evaluate(()=>{
  const canvas=document.querySelector("#duel");
  const board=window.bvnCharacterSelectEvidence;
  const duel=window.bvnLocalDuelEvidence;
  return {domPhase:canvas?.dataset.selectorPhase,visible:!canvas?.hidden,
   controlsHidden:document.querySelector("#local-duel-controls")?.hidden,
   duelLast:duel.rows.at(-1),selectBuilt:duel.selectBuilt,oldTransition:duel.transition,transitionFrames:[...new Set(duel.rows.map(r=>r.transitionFrame))],board};
 });
 const handoff=await until("Second win did not build native fighter select",320,25,handoffSnapshot,
  r=>r.domPhase==="enter"&&r.selectBuilt===true);
 assert(handoff.visible&&handoff.controlsHidden,"Old combat controls are still active over the new selector.");
 assert.equal(handoff.oldTransition,null,"The outgoing battle overlay was not cleared by the true selector build.");
 assert.deepEqual([handoff.duelLast.round,handoff.duelLast.selectPending,handoff.duelLast.result.phase,
  handoff.duelLast.result.p1Wins,handoff.duelLast.result.p2Wins],[2,true,"character-select",2,0]);
 assert(handoff.transitionFrames.includes(10)&&handoff.transitionFrames.includes(26),"Missing outgoing completed transition.");
 assert.equal(handoff.board?.verified,true,"Missing authenticated original selector.");
 assert.equal(handoff.board?.inputReady,false,"Fighter input was admitted before its 500ms source gate.");
 await page.clock.runFor(300);
 assert.equal((await handoffSnapshot()).board?.inputReady,false,"Fighter input admitted during the first 300ms.");
 const ready=await until("Fighter page did not unlock after the original delay",40,25,handoffSnapshot,
  r=>r.domPhase==="fighter"&&r.board?.verified===true&&r.board?.inputReady===true);
 assert.equal(ready.duelLast.tick,handoff.duelLast.tick,"Old duel clock advanced after selector handoff.");
 assert.deepEqual(ready.board.focus,[0,9],"Fresh fighter selection must focus Ichigo (P1) and Naruto (P2).");
 assert.deepEqual(ready.board.roster,{slots:70,characters:48,random:3,empty:19});
 await page.clock.runFor(175);
 const screenshot=screenshotPath?await page.screenshot():null;
 const rect=await page.locator("#duel").boundingBox();
 assert(rect&&rect.width>0&&rect.height>0);
 const pick=defaultFighters?{id:"ichigo",slot:0,x:40}:{id:"rukia",slot:1,x:110};
 const target={id:4,x:Math.round(rect.x+rect.width*pick.x/800),y:Math.round(rect.y+rect.height*125/600)};
 if(!defaultFighters){
  await touch("touchStart",[target]);await touch("touchEnd");
  const focused=(await handoffSnapshot()).board;
  assert.deepEqual(focused.focus,[pick.slot,9],"First physical tap must focus Rukia for P1 only.");
  assert.equal(focused.seats[0].frame,null,"First tap must not confirm a newly focused tile.");
  assert.equal(focused.events.at(-1).soundId,223);
 }
 await touch("touchStart",[target]);await touch("touchEnd");
 const confirmed=(await handoffSnapshot()).board;
 assert.deepEqual(confirmed.seats[0],{slot:pick.slot,frame:5,id:pick.id,hidden:false});
 assert.equal(confirmed.events.at(-1).soundId,224);
 await page.clock.runFor(350);
 const settled=(await handoffSnapshot()).board;
 assert.deepEqual(settled.seats[0],{slot:pick.slot,frame:13,id:pick.id,hidden:true});
 assert.equal(settled.seats[1].hidden,false,"P1 confirm must not hide the still-independent P2 selector.");
 const extra=await afterFighter?.({page,touch,handoffSnapshot,until});
 assert.deepEqual(errors,[]);
 if(screenshot)await writeFile(screenshotPath,screenshot,{flag:"wx"});
 return {result:"pass",first,second,handoffTick:ready.duelLast.tick,
  phase:ready.domPhase,originalAssetsVerified:ready.board.verified,inputReady:ready.board.inputReady,resolution:[844,390],
  ...(extra===undefined?{}:{extension:extra})};
}finally{await browser.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
 console.log(JSON.stringify(await runStockLocalReturnSelect()));
