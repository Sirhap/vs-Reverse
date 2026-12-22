// Real ordinary Mode22, no diagnostic route. Read the native world clock while
// the same signed PauseDialog used by the source FightUI is visible.
import assert from 'node:assert/strict';
import {withDefaultCpuFight} from './helpers/default-cpu-fight.mjs';
await withDefaultCpuFight(async({p,url,live,until,tap,errors})=>{
  await p.evaluate(()=>Object.defineProperty(window,'__ordinaryPauseCanvas',{value:document.querySelector('#duel')}));
  const read=()=>p.evaluate(()=>{const e=window.bvnLocalDuelEvidence,r=e.rows.at(-1);return {pause:e.pause,returned:e.returnedToTitle,
    world:{tick:r.tick,time:r.clockTime,hp:[r.p1.hp,r.p2.hp],position:[r.p1.x,r.p2.x]},title:window.bvnStockTitleEvidence?.generation};});
  async function wait(fn,label){for(let i=0;i<160;i++){const e=await read();if(fn(e))return e;await p.clock.runFor(25);}throw Error(label+': '+JSON.stringify(await read()).slice(-1000));}
  async function key(code){await p.keyboard.down(code);await p.clock.runFor(60);await p.keyboard.up(code);await p.clock.runFor(50);}
  const touchRow=async(row)=>{assert(row);const b=await p.locator("#duel").boundingBox();assert(b);
    await p.touchscreen.tap(b.x+(row.x+row.width/2)*b.width/800,b.y+(row.y+row.height/2)*b.height/600);await p.clock.runFor(110);};
  const row=(e,key)=>(e.pause.confirm??e.pause.paint)?.rows?.find(r=>r.key===key||r.action===key);
  await p.clock.runFor(1400);const before=await read();assert.equal(live.fight.time,30);assert(before.world.time<30);
  await key('Escape');const paused=await wait(e=>e.pause?.open&&e.pause.paint?.view==='pause','Ordinary PauseDialog did not open');
  const frozen=paused.world;await p.clock.runFor(5000);const still=await read();assert.deepEqual(still.world,frozen);assert(still.pause.menuTick>paused.pause.menuTick);
  await touchRow(row(still,'move-list'));await wait(e=>e.pause.paint?.focus==='move-list','move list focus');await touchRow(row(await read(),'move-list'));
  const list=await wait(e=>e.pause.moveListOpen&&e.pause.paint?.moveListReady,'original ordinary move list');
  assert(list.pause.paint.draws.some(d=>d.kind==='move-list-bitmap'&&d.symbol===2219));assert.deepEqual(list.world,frozen);
  await touchRow(row(list,'back'));await wait(e=>e.pause.paint?.view==='pause','move list back');
  await touchRow(row(await read(),'continue'));await touchRow(row(await read(),'continue'));await wait(e=>!e.pause.open,'CONTINUE did not resume');
  await p.clock.runFor(1500);assert((await read()).world.time<frozen.time);
  await key('Escape');let e=await wait(e=>e.pause?.open,'Escape reopen');const titleFrozen=e.world;
  await touchRow(row(e,'game-title'));await touchRow(row(await read(),'game-title'));
  e=await wait(e=>e.pause.titleConfirmOpen&&e.pause.confirm?.rows?.length,'title confirmation');await p.clock.runFor(250);e=await read();
  await touchRow(row(e,'no'));e=await wait(e=>e.pause.open&&!e.pause.titleConfirmOpen,'NO kept game');assert.deepEqual(e.world,titleFrozen);
  await touchRow(row(e,'game-title'));await p.clock.runFor(250);e=await read();assert(e.pause.titleConfirmOpen);
  await touchRow(row(e,'yes'));await touchRow(row(await read(),'yes'));
  const oldGen=paused.title;
  const title=await until(s=>s.menu?.titleInput,'ordinary GET TITLE returned',{step:80,limit:400});
  assert(await p.evaluate(g=>window.bvnStockTitleEvidence.generation>g,oldGen));assert.equal(p.url(),url.href);
  assert(await p.evaluate(()=>document.querySelector('#duel')===window.__ordinaryPauseCanvas));
  assert(await p.locator('#local-duel-controls').isHidden());assert(await p.locator('#offline-panel').isVisible());assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode:22,pausedTime:frozen.time,pausedTick:frozen.tick,continued:true,moveList:true,confirmedNo:true,returnedSameCanvas:true,title:title.menu.frame}));
},{beforeSelection:async({p,menuRow,tap,until})=>{
  await menuRow('option');await p.clock.runFor(220);await menuRow('option');await p.clock.runFor(1150);
  for(let i=0;i<5;i++)await p.keyboard.press('s');await p.keyboard.press('a');for(let i=0;i<4;i++)await p.keyboard.press('s');await p.keyboard.press('j');
  await until(s=>s.menu?.titleInput,'30s APPLY');await tap(390,300);await until(s=>s.menu?.menuInput,'Menu');
}});
