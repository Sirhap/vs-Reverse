// Native homepage: the archived 4399 entries are visible but do not fabricate a service.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {setTimeout as sleep} from 'node:timers/promises';

const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
assert.equal(url.search,'');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const external=[], errors=[];
  await context.route('**/*',route=>{
    const target=new URL(route.request().url());
    if(target.origin===url.origin)return route.continue();
    external.push(target.href);
    return route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const cdp=await context.newCDPSession(page);
  const read=()=>page.evaluate(()=>window.bvnStockTitleEvidence);
  const until=async(predicate,label)=>{
    for(let i=0;i<500;i++){
      const title=await read();
      if(title&&predicate(title))return title;
      assert.deepEqual(errors,[]);
      await page.clock.runFor(12);await sleep(8);
    }
    throw new Error(label);
  };
  const tap=async(x,y,id)=>{
    const rect=await page.locator('#duel').boundingBox();assert(rect?.height>0);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id,x:Math.round(rect.x+x*rect.width/800),y:Math.round(rect.y+y*rect.height/600)}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const notice=await until(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01&&t.rootFrame===50,'Cold notice never settled');
  const button=notice.boot.button;
  await tap(button.x+button.width/2,button.y+button.height/2,1);
  await until(t=>t.titleInput&&t.boot.phase!==notice.boot.phase,'Cold notice did not close');
  await tap(390,300,2);
  const menu=await until(t=>t.menuInput&&t.rootFrame===75,'Title menu did not open');
  assert.deepEqual(menu.rows.map(r=>r.key),['team','single','option','training','rank','credits','more']);
  for(const key of ['rank','more']){
    const focusIndex=menu.rows.find(r=>r.key===key).index;
    for(let i=0;i<8&&((await read()).focus!==focusIndex);i++)await page.keyboard.press('KeyS');
    assert.equal((await read()).focus,focusIndex);
    await page.keyboard.press('KeyJ');
    const boundary=await until(t=>t.events.some(e=>e.type==='scope-boundary'&&e.id===key),key+' boundary not observed');
    assert.equal(boundary.phase,'ready');
    assert.equal(boundary.section,'main');
    await page.clock.runFor(1100);
    assert.equal((await read()).phase,'ready');
  }
  assert.equal(context.pages().length,1);
  assert.equal(page.url(),url.href);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>window.bvnCharacterSelectEvidence??null),null);
  console.log(JSON.stringify({menu:menu.rows.map(r=>r.key),unsupported:['rank','more'],externalRequests:external.length,extraPages:0}));
}finally{await browser.close();}
