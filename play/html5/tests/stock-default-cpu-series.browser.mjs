// Real homepage and physical input, no diagnostic route, seeded decisions or injected game state.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
  const p=await context.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const now=Date.UTC(2026,0,1);
  await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const state=()=>p.evaluate(()=>{
    const t=window.bvnStockTitleEvidence,s=window.bvnCharacterSelectEvidence,b=window.bvnLocalDuelEvidence;
    const r=b?.rows.at(-1);
    return {menu:t&&{phase:t.phase,rows:t.rows,menuInput:t.menuInput,titleInput:t.titleInput,boot:t.boot,frame:t.rootFrame},
      board:s&&{stage:s.stage,phase:s.phase,focus:s.focus,mode:s.mode,ready:s.inputReady,seats:s.seats,map:s.mapId,zones:s.mapPaint?.hitZones},
      fight:r&&{mode:b.mode,round:r.round,time:r.clockTime,hp:[r.p1.hp,r.p2.hp],p1x:r.p1.x,cpu:!!r.cpu,active:r.sourceActionOpen,
        cpuHit:b.rows.some(row=>row.contacts?.some(hit=>hit.attacker==="p2"&&hit.target==="p1"&&hit.hpAfter<1000)),
        humanP2:r.p2HumanInput,card:r.result?.card?.kind,wins:[r.result?.p1Wins,r.result?.p2Wins]},
      notice:document.querySelector("#status")?.textContent};
  });
  async function until(pred,label,{step=35,limit=450}={}){
    let s;for(let i=0;i<limit;i++){
      s=await state();assert.deepEqual(errors,[]);if(pred(s))return s;
      await p.clock.runFor(step);await sleep(5);
    }
    throw Error(label+": "+JSON.stringify(s));
  }
  const tap=async(x,y)=>{
    const r=await p.locator("#duel").boundingBox();assert(r);
    await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);
  };
  const middle=async r=>{assert(r);await tap(r.x+(r.width??r.w)/2,r.y+(r.height??r.h)/2);};
  const settle=await until(s=>s.menu?.boot?.button&&Math.abs(s.menu.boot.panelY-100)<.01&&s.menu.frame===50,"UPDATE");
  await middle(settle.menu.boot.button);await until(s=>s.menu.titleInput,"Acknowledged title");
  await tap(390,300);await until(s=>s.menu.menuInput,"Main menu");
  const menuRow=async key=>middle((await state()).menu.rows.find(r=>r.key===key));
  await menuRow("single");await p.clock.runFor(230);await menuRow("cpu");await p.clock.runFor(220);await menuRow("cpu");
  const boardAt=(stage)=>until(s=>s.board?.mode===22&&s.board.stage===stage&&s.board.ready,stage);
  for(const stage of ["fighter","assist"]){
    await boardAt(stage);await tap(40,125);
    const first=await until(s=>s.board?.stage===stage&&s.board.seats[0].frame===13&&!s.board.seats[1].hidden,stage+" P1");
    assert.equal(first.board.seats[0].id,stage==="fighter"?"ichigo":"kon");
    await tap(750,125);
    const second=await until(s=>s.board?.stage===stage&&s.board.seats[1].frame===5,stage+" P2");
    assert.equal(second.board.seats[1].id,stage==="fighter"?"naruto":"garra");
  }
  const map=await boardAt("map");assert.equal(map.board.map,"xianshi");await middle(map.board.zones.center);
  const live=await until(s=>s.fight?.mode===22&&s.fight.active&&s.fight.cpu,"P2 CPU combat");
  assert.deepEqual(live.fight.hp,[1000,1000]);
  await p.keyboard.down("d");
  try{await until(s=>s.fight.p1x>live.fight.p1x,"P1 must control Ichigo");}
  finally{await p.keyboard.up("d");}
  // Send actual P2 keyboard input. P2 must remain CPU-owned, even while a key is held.
  await p.keyboard.down("ArrowRight");await p.clock.runFor(250);
  assert.equal((await state()).fight.humanP2,false);await p.keyboard.up("ArrowRight");
  await until(s=>s.fight?.hp[0]<1000&&s.fight.cpuHit&&s.fight.cpu,"CPU must cause actual damage",{step:120});
  // No state injection: both scores must come from the normal bout's clock or KO.
  const won=await until(s=>s.fight?.card==="winner"&&Math.max(...s.fight.wins)>=2,
    "Winner from two normal rounds",{step:450,limit:700});
  assert(won.fight.round>=2);
  const returned=await boardAt("fighter");
  assert.deepEqual(returned.board.seats.map(s=>[s.id,s.frame]),[[null,null],[null,null]]);
  assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({defaultEntry:true,mode:22,p1Movement:true,actualP2CpuHit:true,p2HumanInput:false,
    finalWins:won.fight.wins,completedRound:won.fight.round,returnedToFighterSelect:true}));
}finally{await browser.close();}
