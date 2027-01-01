// Install the actual local asset snapshot in a fresh browser, then start with the network off.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)&&!url.search);
const faultFile=process.env.BVN_OFFLINE_FAULT_FILE;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({serviceWorkers:"allow",viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  const response=await context.request.get(new URL("offline-inventory.json",url).href);
  assert(response.ok());
  const pack=await response.json();
  const assetCount=pack.entries.filter(e=>e.path.startsWith("assets/")).length;
  assert(assetCount>0);
  for(const required of ["index.html","preview.mjs","core/local-character-select-preview.mjs","assets/character-select/grid.json","assets/xianshi/map.png","assets/liuhunjie/front.png","assets/kon-actor/actor.png","assets/stock-rukia-first-j/manifest.json"])
    assert(pack.entries.some(e=>e.path===required),required);
  assert(!pack.entries.some(e=>e.path.startsWith("original-assets/")));
  const legacy=await context.request.get(new URL("original-assets/assist-select/grid.json",url).href);
  assert.equal(legacy.status(),404);
  assert((await page.goto(url.href)).ok());
  const download=page.locator("[data-offline-download]");
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const marker=()=>page.evaluate(async()=>{
    const key=(await caches.keys()).find(k=>k.startsWith("bvn33-offline:")&&k.endsWith(":meta"));
    if(!key)return null;
    return !!(await (await caches.open(key)).match(new URL("offline-installed",location.href).href));
  });
  if(faultFile){
    for(const fault of ["missing","corrupt"]){
      await writeFile(faultFile,fault);
      const rejected=await context.request.get(new URL("offline-inventory.json",url).href);assert.equal(rejected.status(),fault==="missing"?404:200);
      if(fault==="corrupt")assert.equal((await rejected.json()).entries[0].sha256,"0".repeat(64));
      await download.click();
      await page.waitForFunction(()=>document.querySelector("[data-offline-status]")?.textContent.includes("下载未完成")&&!document.querySelector("[data-offline-download]").disabled);
      assert.equal(await page.locator("#offline-panel").getAttribute("data-ready"),"false");
      assert.equal(await marker(),false);
      assert(await download.isVisible());console.log(JSON.stringify({indexFault:fault,ready:false,marker:false,retry:true}));
    }
    await writeFile(faultFile,"ok");
  }
  await download.click();
  await page.waitForFunction(()=>document.querySelector("#offline-panel")?.dataset.ready==="true",{},{timeout:240000});
  assert(await marker());
  const cacheUrls=await page.evaluate(async version=>{
    const key=(await caches.keys()).find(k=>k.endsWith(":"+version));
    return key?(await (await caches.open(key)).keys()).map(r=>r.url):[];
  },pack.version);
  assert.deepEqual(new Set(cacheUrls),new Set(pack.entries.map(row=>new URL(row.path==="index.html"?"":row.path,url).href)));
  assert(cacheUrls.some(v=>v.includes("/assets/stock-title-menu/")&&v.includes("?sha256=")));
  await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),{},{timeout:30000});
  await context.setOffline(true);
  assert((await page.reload()).ok());
  await page.waitForFunction(()=>document.querySelector("#duel")?.dataset.renderReady==="true",{},{timeout:30000});
  assert.equal(await page.locator("#duel").getAttribute("data-original-assets"),"verified");
  assert.equal(await page.locator('meta[name="bvn-release"]').getAttribute("content"),pack.release);
  console.log(JSON.stringify({release:pack.release,cached:cacheUrls.length,assetCount,queryAssets:true,legacyUrl404:true,offlineRender:true}));
  if(faultFile){
    const read=()=>page.evaluate(()=>{
      const t=window.bvnStockTitleEvidence,s=window.bvnCharacterSelectEvidence,f=window.bvnStockTrainingFightEvidence;
      const r=f?.rows?.at(-1);
      const status=document.querySelector("#asset-status");
      return {notice:status&&!status.hidden?status.textContent:null,
       t:t&&{boot:t.boot,titleInput:t.titleInput,menuInput:t.menuInput,rows:t.rows},
       s:s&&{mode:s.mode,stage:s.stage,ready:s.inputReady,seats:s.seats,map:s.mapId,zones:s.mapPaint?.hitZones,loading:s.loading?.completed,events:s.events},
       combat:r&&{mode:f.mode,actors:f.actors,actionEnabled:r.actionEnabled,x:r.p1.x,hp:r.p1.hp,enemyHp:r.p2.hp}};
    });
    const wait=async(fn,label)=>{
      let w;for(let i=0;i<2400;i++){
        w=await read();assert.deepEqual(errors,[]);if(fn(w))return w;
        await sleep(40);
      }
      throw Error(label+" "+JSON.stringify(w).slice(-1600));
    };
    const tap=async(x,y)=>{const box=await page.locator("#duel").boundingBox();assert(box);await page.touchscreen.tap(box.x+x*box.width/800,box.y+y*box.height/600);};
    const middle=r=>tap(r.x+(r.width??r.w)/2,r.y+(r.height??r.h)/2);
    let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.01,"offline update");await middle(w.t.boot.button);
    await wait(w=>w.t?.titleInput,"offline title");await tap(390,300);
    w=await wait(w=>w.t?.menuInput,"offline menu");await middle(w.t.rows.find(r=>r.key==="training"));
    w=await wait(w=>w.t?.rows?.some(r=>r.key==="training"&&r.focused),"offline training focus");
    await page.keyboard.down("KeyJ");await sleep(140);await page.keyboard.up("KeyJ");
    // The original menu may still be preparing training when J is pressed.
    // Wait for the visible ready notice before a second real confirmation.
    const selected=w=>w.s?.mode===40&&w.s.stage==="fighter"&&w.s.ready;
    w=await wait(w=>selected(w)||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好")||
      w.notice?.startsWith("暂时无法进入练习"),"offline selector or preparation notice");
    if(!selected(w)){
      assert(w.notice.startsWith("练习素材已准备好"),w.notice);
      assert(w.t.rows.some(r=>r.key==="training"&&r.focused));
      console.log(JSON.stringify({offlineRetry:w.notice}));
      await page.keyboard.down("KeyJ");await sleep(140);await page.keyboard.up("KeyJ");
      w=await wait(selected,"offline selector after ready notice");
    }
    await tap(40,125);await wait(w=>w.s?.seats[0].frame===13,"offline Ichigo");
    await tap(750,125);await wait(w=>w.s?.stage==="assist"&&w.s.ready,"offline assist selector");
    await tap(40,125);await wait(w=>w.s?.seats[0].frame===13,"offline Kon");
    await tap(750,125);w=await wait(w=>w.s?.stage==="map"&&w.s.ready,"offline map selector");
    await middle(w.s.zones.right);w=await wait(w=>w.s?.map==="xianshi","offline city");await middle(w.s.zones.center);
    w=await wait(w=>w.combat?.mode===40&&w.combat.actionEnabled,"offline real combat");
    assert.deepEqual([w.combat.hp,w.combat.enemyHp],[1000,1000]);
    const before=w.combat.x;await page.keyboard.down("KeyA");
    await wait(w=>w.combat?.x<before-10,"offline physical movement");await page.keyboard.up("KeyA");
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({offlineBattle:true,mode:40,physicalMove:true,network:await page.evaluate(()=>navigator.onLine),fullCache:cacheUrls.length}));
  }
  await context.close();
}finally{await browser.close();}
