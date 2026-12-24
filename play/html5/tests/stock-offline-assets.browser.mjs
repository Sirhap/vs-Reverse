// Install the actual local asset snapshot in a fresh browser, then start with the network off.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)&&!url.search);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({serviceWorkers:"allow"});
  const page=await context.newPage();
  const response=await context.request.get(new URL("offline-inventory.json",url).href);
  assert(response.ok());
  const pack=await response.json();
  assert.equal(pack.entries.filter(e=>e.path.startsWith("assets/")).length,1103);
  assert(!pack.entries.some(e=>e.path.startsWith("original-assets/")));
  const legacy=await context.request.get(new URL("original-assets/assist-select/grid.json",url).href);
  assert.equal(legacy.status(),404);
  assert((await page.goto(url.href)).ok());
  await page.locator("[data-offline-download]").click();
  await page.waitForFunction(()=>document.querySelector("#offline-panel")?.dataset.ready==="true",{},{timeout:120000});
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
  console.log(JSON.stringify({release:pack.release,cached:cacheUrls.length,assetCount:1103,queryAssets:true,legacyUrl404:true,offlineRender:true}));
  await context.close();
}finally{await browser.close();}
