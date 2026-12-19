// Native browser decode and callback proof for the bounded fighter jobs only.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol, "http:");
assert.equal(root.hostname, "127.0.0.1");
assert.equal(root.pathname, "/html5/");
assert(!root.username && !root.password);
const adapterURL = new URL("core/original-mode21-fighter-resources.mjs", root).href;
const executorURL = new URL("core/stock-loading-fighter-executor.mjs", root).href;
const missing = new URL("original-assets/local-2p/naruto.png", root).href;
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH, headless:true, args:["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const requests = [];
  page.on("request", r => requests.push(r.url()));
  await page.goto(adapterURL);
  const inspect = () => page.evaluate(async ({adapterURL,executorURL}) => {
    const {loadOriginalMode21FighterPacks} = await import(adapterURL);
    const exec = await import(executorURL);
    const result = {callbacks:[], boundary:[]};
    const jobs = [
      Object.freeze({kind:"fighter",id:"ichigo",seat:1}),
      Object.freeze({kind:"fighter",id:"naruto",seat:2}),
      Object.freeze({kind:"assist",id:"kon",seat:1}),
    ];
    let resolve;
    const ended = new Promise(done => { resolve = done; });
    const runtime = exec.createStockLoadingFighterExecutor({loadFighterPacks:loadOriginalMode21FighterPacks,
      onCallback(event) {
        result.callbacks.push([event.type, event.job.id, event.value ?? event.error ?? null,
          event.receipt ? exec.isVerifiedStockFighterLoadingReceipt(event.receipt) : null]);
        if (event.type === "complete") {
          const number = event.job.seat + 1;
          if(!runtime.dispatch({type:"load-job",job:jobs[number-1],number,total:5})) resolve();
        } else if (event.type === "fail") resolve();
      },
      onBoundary(event) { result.boundary.push([event.job.id,event.reason]); resolve(); },
    });
    try {
      if(!runtime.dispatch({type:"load-job",job:jobs[0],number:1,total:5})) throw new Error("first job not dispatched");
      await ended;
      result.receipts = runtime.snapshot().receipts.map(({id,seat,roles})=>[id,seat,roles]);
      return result;
    } finally { runtime.dispose(); }
  }, {adapterURL,executorURL});
  const proven = await inspect();
  assert.deepEqual(proven, {callbacks:[
    ["progress","ichigo",1,null], ["complete","ichigo",null,true],
    ["progress","naruto",1,null], ["complete","naruto",null,true],
  ],boundary:[["kon","assist-not-ported"]],receipts:[
    ["ichigo",1,["idle","walk","jump","first-j","second-j","standing-hurt"]],
    ["naruto",2,["idle","walk","jump","first-j","ground-guard","standing-hurt"]],
  ]});
  const media = requests.filter(url => url.includes("original-assets"));
  assert(media.length >= 20);
  assert(media.every(url => new URL(url).origin === root.origin && /\.(?:png|json|wav)$/.test(url)));
  const unsupportedBefore = requests.length;
  assert.deepEqual(await page.evaluate(async adapterURL => {
    const {loadOriginalMode21FighterPacks} = await import(adapterURL);
    const controller = new AbortController(); controller.abort();
    return Promise.all([
      loadOriginalMode21FighterPacks({id:"rukia",seat:1}),
      loadOriginalMode21FighterPacks({id:"sakura",seat:2}),
      loadOriginalMode21FighterPacks({id:"naruto",seat:1}),
      loadOriginalMode21FighterPacks({id:"ichigo",seat:2}),
      loadOriginalMode21FighterPacks({id:"ichigo",seat:1,signal:controller.signal}),
    ]);
  }, adapterURL), Array(5).fill(null));
  assert.equal(requests.length,unsupportedBefore,"unsupported and pre-cancelled jobs must not request media");
  const rejectMissing = route => route.fulfill({status:404, body:"absent"});
  await page.route(missing, rejectMissing);
  const rejected = await inspect();
  assert.deepEqual(rejected, {callbacks:[["fail","ichigo","fighter-packs-unverified",null]],boundary:[],receipts:[]});
  await page.unroute(missing, rejectMissing);
  let requested;
  const fetchStarted = new Promise(resolve => { requested = resolve; });
  let letFinish;
  const mayFinish = new Promise(resolve => { letFinish = resolve; });
  await page.route(missing, async route => {
    requested();
    await mayFinish;
    await route.continue().catch(() => {});
  });
  await page.evaluate(async adapterURL => {
    const {loadOriginalMode21FighterPacks} = await import(adapterURL);
    const controller = new AbortController();
    window.finishStockFighterAbortProof = () => {
      controller.abort();
      return pending;
    };
    const pending = loadOriginalMode21FighterPacks({id:"ichigo",seat:1,signal:controller.signal});
  }, adapterURL);
  await fetchStarted;
  try {
    assert.equal(await page.evaluate(() => window.finishStockFighterAbortProof()),null);
  } finally { letFinish(); }
  console.log(JSON.stringify({proven, mediaRequests:media.length, rejected, unsupportedNoRequests:true,
    pendingDecodeCancelled:true}));
} finally {
  await browser.close();
}
