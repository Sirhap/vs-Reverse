// Runs against the private source preview only; no battle startup is exercised.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright");
const root = new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.protocol, "http:");
assert.equal(root.hostname, "127.0.0.1");
assert.equal(root.pathname, "/html5/");
assert(!root.username && !root.password);
const moduleURL = new URL("core/original-loading-selection-panels.mjs", root).href;
const imageURL = new URL("original-assets/loading-selection-panels/assist-badge.png", root).href;
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH, headless:true, args:["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.goto(moduleURL);
  const inspect = () => page.evaluate(async url => {
    const api = await import(url);
    const pack = await api.loadOriginalLoadingSelectionPanels();
    const result = {state:pack.state, verified:api.isVerifiedOriginalLoadingSelectionPanels(pack)};
    if (pack.state !== "verified") return result;
    const {badge, manifest} = pack;
    const {layout} = manifest;
    return {...result, clone:api.isVerifiedOriginalLoadingSelectionPanels({...pack}),
      shape:[manifest.source.loadingBinaryId, manifest.badge.symbolId, manifest.badge.frame, manifest.badge.shapeId],
      size:[badge.width,badge.height], arrows:layout.orderArrow, finished:layout.finishedOnEntry,
      sltui:[layout.sltUiX,layout.sltUiY], versusInBase:layout.versusInBaseChrome,
      rows:layout.order.map(({seat,role,x,y,badge}) => [seat,role,x,y,badge ? [badge.x,badge.y] : null]),
      frozen: [pack, manifest, layout, ...layout.order, layout.order[1].badge].every(Object.isFrozen)};
  }, moduleURL);
  const original = await inspect();
  assert.deepEqual(original, {state:"verified",verified:true,clone:false,shape:[229,85,4,84],size:[77,48],
    arrows:false,finished:true,sltui:[0,0],versusInBase:true,rows:[
      [1,"fighter",70,85,null], [1,"assist",40,410,[-4.75,-6]],
      [2,"fighter",480,85,null], [2,"assist",525,410,[179.25,-6]],
    ],frozen:true});
  await page.route(imageURL, async route => {
    const response = await route.fetch();
    const body = await response.body();
    body[body.length - 1] ^= 1;
    await route.fulfill({response, body});
  });
  assert.deepEqual(await inspect(), {state:"unavailable", verified:false});
  console.log(JSON.stringify({original, tamperedBadgeRejected:true}));
} finally {
  await browser.close();
}
