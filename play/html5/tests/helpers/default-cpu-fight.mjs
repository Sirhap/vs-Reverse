// Real homepage and physical input, no diagnostic route, seeded decisions or injected game state.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
export async function withDefaultCpuFight(run,{beforeSelection=null,chooseMap=null,confirmFirstFighter=null,confirmSeat=null,expectedHp=1000,expectedFirstFighter="ichigo",configurePage=null,expectLoadingFailure=null,beforeLive=null}={}){
  const url=new URL(process.env.BVN_PREVIEW_URL);
  assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&!url.search&&!url.hash);
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  try{
    const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
    const p=await context.newPage(),errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
    if(configurePage)await configurePage({p,context});
    const now=Date.UTC(2026,0,1);
    await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
    assert((await p.goto(url.href)).ok());
    const state=()=>p.evaluate(()=>{
      const t=window.bvnStockTitleEvidence,s=window.bvnCharacterSelectEvidence,b=window.bvnLocalDuelEvidence;
      const r=b?.rows.at(-1);
      return {menu:t&&{phase:t.phase,rows:t.rows,menuInput:t.menuInput,titleInput:t.titleInput,boot:t.boot,frame:t.rootFrame},
        board:s&&{stage:s.stage,phase:s.phase,focus:s.focus,mode:s.mode,ready:s.inputReady,seats:s.seats,map:s.mapId,zones:s.mapPaint?.hitZones,loading:s.loading&&{phase:s.loading.phase,completed:s.loading.completed},failed:s.events?.find(e=>e.type==="load-failed")},
        fight:r&&{mode:b.mode,round:r.round,time:r.clockTime,stage:r.stage,opening:r.origin?.opening?.rootFrame,intro:r.movie?.id,hp:[r.p1.hp,r.p2.hp],p1x:r.p1.x,cpu:!!r.cpu,active:r.sourceActionOpen,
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
    if(beforeSelection)await beforeSelection({p,state,until,tap,middle,menuRow,errors});
    await menuRow("single");await p.clock.runFor(230);await menuRow("cpu");await p.clock.runFor(220);await menuRow("cpu");
    const boardAt=(stage)=>until(s=>s.board?.mode===22&&s.board.stage===stage&&s.board.ready,stage);
    for(const stage of ["fighter","assist"]){
      await boardAt(stage);
      if(confirmSeat)await confirmSeat({p,tap,state,until,stage,seat:1});
      else if(stage==="fighter"&&confirmFirstFighter)await confirmFirstFighter({p,state,until});else await tap(40,125);
      const first=await until(s=>s.board?.stage===stage&&s.board.seats[0].frame===13&&!s.board.seats[1].hidden,stage+" P1");
      assert.equal(first.board.seats[0].id,stage==="fighter"?expectedFirstFighter:"kon");
      if(confirmSeat)await confirmSeat({p,tap,state,until,stage,seat:2});else await tap(750,125);
      const second=await until(s=>s.board?.stage===stage&&s.board.seats[1].frame===5,stage+" P2");
      assert.equal(second.board.seats[1].id,stage==="fighter"?"naruto":"garra");
    }
    const map=await boardAt("map");assert.equal(map.board.map,"random");
    if(chooseMap)await chooseMap({p,state,until,middle,map});
    else {await middle(map.board.zones.right);const city=await until(s=>s.board?.map==="xianshi","Explicit City");await middle(city.board.zones.center);}
    if(expectLoadingFailure){await expectLoadingFailure({p,state,until,errors});return;}
    if(beforeLive)await beforeLive({p,state,until,errors});
    const live=await until(s=>s.fight?.mode===22&&s.fight.active&&s.fight.cpu,"P2 CPU combat",{step:45,limit:1100});
    assert.deepEqual(live.fight.hp,[expectedHp,expectedHp]);
    await run({p,url,live,state,until,boardAt,errors});
  }finally{await browser.close();}
}
